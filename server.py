#!/usr/bin/env python3
"""SRI RR ONLINE SERVICES - retailer points server.
Python standard library only (no pip install needed). SQLite database.
Run:  python3 server.py        (PORT env var, default 8000)
Admin is created on first run from ADMIN_USERNAME / ADMIN_PASSWORD
(defaults: admin / admin123 -- change before going live, see README).
"""
import base64, binascii, hashlib, hmac, json, os, re, secrets, sqlite3, struct, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from urllib.parse import urlparse
from retailer_backup import build_xlsx, fetch_retailers, ist_now as backup_ist_now

BASE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(BASE, "static")
DB_PATH = os.environ.get("DB_PATH", os.path.join(BASE, "data.db"))
PORT = int(os.environ.get("PORT", "8000"))
SESSION_DAYS = 30
MODES = {"DL", "RCAUTO", "RC", "RC2", "RC3", "RC4", "ABHA", "VOTER", "PDF_TEXT", "IMG_PDF", "PDF_DOC",
         "PASSPORT", "RESIZE", "PDF_COMPRESS", "PDF_MERGE", "PDF_SPLIT", "PAN",
         "AADHAAR", "SENIOR", "CGHS", "EHS", "PMJAY", "CARDPHOTO", "IMG_COMPRESS", "PDF_PAGES", "PDF_CROP", "IMG_FORMAT", "OCR_EDITOR", "QR"}  # AGE is free, never charged


def db():
    con = sqlite3.connect(DB_PATH, timeout=10)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA journal_mode=WAL")
    con.execute("PRAGMA foreign_keys=ON")
    return con


def hash_pw(password, salt=None):
    salt = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode(), bytes.fromhex(salt), 200_000)
    return salt, dk.hex()


def check_pw(password, salt, expected):
    _, got = hash_pw(password, salt)
    return hmac.compare_digest(got, expected)


def init_db():
    con = db()
    con.executescript("""
    CREATE TABLE IF NOT EXISTS users(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL COLLATE NOCASE,
      name TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      salt TEXT NOT NULL, pw_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin','retailer')),
      points INTEGER NOT NULL DEFAULT 0 CHECK(points>=0),
      active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(
      token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id),
      expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS settings(
      key TEXT PRIMARY KEY, value BLOB, content_type TEXT NOT NULL DEFAULT '',
      updated_at INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS transactions(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id),
      delta INTEGER NOT NULL, balance_after INTEGER NOT NULL,
      kind TEXT NOT NULL, mode TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL);
    """)
    if not con.execute("SELECT 1 FROM users WHERE role='admin'").fetchone():
        username = os.environ.get("ADMIN_USERNAME", "admin")
        password = os.environ.get("ADMIN_PASSWORD", "admin123")
        salt, h = hash_pw(password)
        con.execute(
            "INSERT INTO users(username,name,salt,pw_hash,role,points,created_at) VALUES(?,?,?,?, 'admin',0,?)",
            (username, "Admin", salt, h, int(time.time())))
        print(f"Admin created: username={username!r} (set ADMIN_PASSWORD env before first run to choose the password)")
    con.commit(); con.close()


def public_user(r):
    return {"id": r["id"], "username": r["username"], "name": r["name"],
            "phone": r["phone"], "role": r["role"], "points": r["points"],
            "active": bool(r["active"])}



QR_MAX_BYTES = 3 * 1024 * 1024

def _image_info(data):
    """Return (content_type,width,height) for PNG/JPEG/WebP, else None. Magic bytes + header dims only."""
    if len(data) < 32: return None
    if data[:8] == b"\x89PNG\r\n\x1a\n" and data[12:16] == b"IHDR":
        w,h = struct.unpack(">II", data[16:24]); return ("image/png",w,h)
    if data[:3] == b"\xff\xd8\xff":
        i=2
        while i+9 < len(data):
            if data[i] != 0xFF: i+=1; continue
            marker=data[i+1]
            if marker in (0xD8,0x01) or 0xD0 <= marker <= 0xD7: i+=2; continue
            if i+4 > len(data): break
            seg=struct.unpack(">H", data[i+2:i+4])[0]
            if seg < 2: break
            if marker in (0xC0,0xC1,0xC2,0xC3,0xC5,0xC6,0xC7,0xC9,0xCA,0xCB,0xCD,0xCE,0xCF):
                if i+9 <= len(data):
                    h,w=struct.unpack(">HH", data[i+5:i+9]); return ("image/jpeg",w,h)
                break
            i += 2+seg
        return None
    if data[:4]==b"RIFF" and data[8:12]==b"WEBP":
        kind=data[12:16]
        try:
            if kind==b"VP8X" and len(data)>=30:
                w=1+int.from_bytes(data[24:27],"little"); h=1+int.from_bytes(data[27:30],"little")
                return ("image/webp",w,h)
            if kind==b"VP8L" and len(data)>=25:
                b=data[21:25]; w=1+(((b[1]&0x3F)<<8)|b[0]); h=1+(((b[3]&0x0F)<<10)|(b[2]<<2)|((b[1]&0xC0)>>6))
                return ("image/webp",w,h)
            if kind==b"VP8 " and len(data)>=30:
                w=struct.unpack("<H",data[26:28])[0]&0x3FFF; h=struct.unpack("<H",data[28:30])[0]&0x3FFF
                return ("image/webp",w,h)
        except Exception: return None
    return None

def validate_qr_image(data_url):
    m=re.fullmatch(r"data:(image/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=\s]+)", str(data_url or ""))
    if not m: raise ValueError("QR image JPG, PNG leda WebP matrame upload cheyyandi")
    try: data=base64.b64decode(re.sub(r"\s","",m.group(2)), validate=True)
    except (binascii.Error,ValueError): raise ValueError("QR image correct ga ledu, malli upload cheyyandi")
    if len(data) < 256: raise ValueError("QR image chala chinna ga undi")
    if len(data) > QR_MAX_BYTES: raise ValueError("QR image maximum 3 MB matrame")
    info=_image_info(data)
    if not info or info[0] != m.group(1): raise ValueError("QR image JPG, PNG leda WebP correct file upload cheyyandi")
    _,w,h=info
    if w < 100 or h < 100 or w > 4000 or h > 4000 or not (0.25 <= w/h <= 4):
        raise ValueError("QR image size correct ga ledu (minimum 100x100)")
    return data, info[0]

class Handler(BaseHTTPRequestHandler):
    server_version = "SriRR/1.0"

    def log_message(self, fmt, *args):
        print("%s - %s" % (self.address_string(), fmt % args))

    # ---- helpers ----
    def send_json(self, obj, status=200, headers=None):
        body = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def send_bytes(self, data, ctype, headers=None):
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers(); self.wfile.write(data)

    def read_json(self, limit=100_000):
        n = int(self.headers.get("Content-Length") or 0)
        if n > limit:
            raise ValueError("body too large")
        return json.loads(self.rfile.read(n) or b"{}")

    def current_user(self, con):
        cookie = SimpleCookie(self.headers.get("Cookie") or "")
        if "session" not in cookie:
            return None
        th = hashlib.sha256(cookie["session"].value.encode()).hexdigest()
        row = con.execute(
            "SELECT u.* FROM sessions s JOIN users u ON u.id=s.user_id "
            "WHERE s.token_hash=? AND s.expires_at>? AND u.active=1",
            (th, int(time.time()))).fetchone()
        return row

    def require(self, con, role=None):
        user = self.current_user(con)
        if not user:
            self.send_json({"error": "Please login"}, 401); return None
        if role and user["role"] != role:
            self.send_json({"error": "Admin only"}, 403); return None
        return user

    # ---- GET ----
    def do_GET(self):
        path = urlparse(self.path).path
        if path in ("/", "/index.html"):
            return self.serve_file(os.path.join(STATIC, "index.html"), "text/html; charset=utf-8")
        if path.startswith("/static/"):
            name = os.path.basename(path)
            types = {".js": "text/javascript", ".css": "text/css",
                     ".jpg": "image/jpeg", ".png": "image/png", ".html": "text/html",
                     ".svg": "image/svg+xml"}
            ext = os.path.splitext(name)[1]
            if ext in types:
                return self.serve_file(os.path.join(STATIC, name), types[ext])
            return self.send_json({"error": "not found"}, 404)
        if path == "/api/payment-qr":
            con = db(); user = self.require(con)
            if user:
                row = con.execute("SELECT value,content_type FROM settings WHERE key='payment_qr'").fetchone()
                if row and row["value"]:
                    self.send_bytes(bytes(row["value"]), row["content_type"] or "image/jpeg")
                else:
                    fallback = os.path.join(STATIC, "qr.jpg")
                    if os.path.isfile(fallback):
                        self.send_bytes(open(fallback,"rb").read(), "image/jpeg")
                    else:
                        self.send_json({"error": "QR not set"}, 404)
            con.close(); return
        if path == "/api/me":
            con = db(); user = self.require(con)
            if user: self.send_json({"user": public_user(user)})
            con.close(); return
        if path == "/api/my/transactions":
            con = db(); user = self.require(con)
            if user:
                rows = con.execute(
                    "SELECT * FROM transactions WHERE user_id=? ORDER BY id DESC LIMIT 200",
                    (user["id"],)).fetchall()
                day_start = int(time.time()) - (int(time.time()) % 86400)
                # local day approx (IST = UTC+5:30)
                ist_now = int(time.time()) + 19800
                ist_day_start = ist_now - (ist_now % 86400) - 19800
                today = con.execute(
                    "SELECT COUNT(*) c FROM transactions WHERE user_id=? AND kind='conversion' AND created_at>=?",
                    (user["id"], ist_day_start)).fetchone()["c"]
                total = con.execute(
                    "SELECT COUNT(*) c FROM transactions WHERE user_id=? AND kind='conversion'",
                    (user["id"],)).fetchone()["c"]
                self.send_json({"transactions": [dict(r) for r in rows],
                                "today_conversions": today, "total_conversions": total,
                                "points": user["points"]})
            con.close(); return
        if path == "/api/admin/retailers":
            con = db(); user = self.require(con, "admin")
            if user:
                rows = con.execute("SELECT * FROM users WHERE role='retailer' ORDER BY id").fetchall()
                self.send_json({"retailers": [public_user(r) for r in rows]})
            con.close(); return
        if path == "/api/admin/retailers-backup.xlsx":
            con = db(); user = self.require(con, "admin")
            if user:
                now = backup_ist_now()
                data = build_xlsx(fetch_retailers(DB_PATH), now)
                fname = now.strftime("retailers-points-%Y-%m-%d-%H%M.xlsx")
                self.send_bytes(data,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    {"Content-Disposition": f'attachment; filename="{fname}"'})
            con.close(); return
        if path == "/api/admin/transactions":
            con = db(); user = self.require(con, "admin")
            if user:
                rows = con.execute(
                    "SELECT t.*, u.username FROM transactions t JOIN users u ON u.id=t.user_id "
                    "ORDER BY t.id DESC LIMIT 200").fetchall()
                self.send_json({"transactions": [dict(r) for r in rows]})
            con.close(); return
        if path == "/health":
            return self.send_json({"ok": True})
        self.send_json({"error": "not found"}, 404)

    def serve_file(self, filepath, ctype):
        if not os.path.isfile(filepath):
            return self.send_json({"error": "not found"}, 404)
        data = open(filepath, "rb").read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    # ---- POST ----
    def do_POST(self):
        path = urlparse(self.path).path
        try:
            body = self.read_json(4_500_000 if path == "/api/admin/payment-qr" else 100_000)
        except Exception:
            return self.send_json({"error": "bad request"}, 400)
        con = db()
        try:
            if path == "/api/login":
                return self.login(con, body)
            if path == "/api/logout":
                cookie = SimpleCookie(self.headers.get("Cookie") or "")
                if "session" in cookie:
                    th = hashlib.sha256(cookie["session"].value.encode()).hexdigest()
                    con.execute("DELETE FROM sessions WHERE token_hash=?", (th,)); con.commit()
                return self.send_json({"ok": True}, headers={
                    "Set-Cookie": "session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax"})
            if path == "/api/change-password":
                user = self.require(con)
                if not user: return
                if not check_pw(str(body.get("old_password", "")), user["salt"], user["pw_hash"]):
                    return self.send_json({"error": "Old password is wrong"}, 400)
                new = str(body.get("new_password", ""))
                if len(new) < 6:
                    return self.send_json({"error": "New password minimum 6 characters"}, 400)
                salt, h = hash_pw(new)
                con.execute("UPDATE users SET salt=?,pw_hash=? WHERE id=?", (salt, h, user["id"]))
                con.commit()
                return self.send_json({"ok": True})
            if path == "/api/convert/charge":
                return self.charge(con, body)
            if path == "/api/admin/payment-qr":
                return self.set_payment_qr(con, body)
            if path == "/api/admin/payment-qr/reset":
                if not self.require(con, "admin"): return
                con.execute("DELETE FROM settings WHERE key='payment_qr'"); con.commit()
                return self.send_json({"ok": True, "reset": True})
            if path == "/api/admin/retailers":
                return self.create_retailer(con, body)
            parts = path.strip("/").split("/")
            # /api/admin/retailers/<id>/points|active|password
            if len(parts) == 5 and parts[:3] == ["api", "admin", "retailers"]:
                return self.retailer_action(con, int(parts[3]), parts[4], body)
            self.send_json({"error": "not found"}, 404)
        except Exception as e:
            print("ERROR", e)
            self.send_json({"error": "server error"}, 500)
        finally:
            con.close()

    def login(self, con, body):
        username = str(body.get("username", "")).strip()
        password = str(body.get("password", ""))
        row = con.execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
        if not row or not row["active"] or not check_pw(password, row["salt"], row["pw_hash"]):
            return self.send_json({"error": "Wrong username or password"}, 401)
        token = secrets.token_urlsafe(32)
        th = hashlib.sha256(token.encode()).hexdigest()
        con.execute("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",
                    (th, row["id"], int(time.time()) + SESSION_DAYS * 86400))
        con.commit()
        secure = "; Secure" if self.headers.get("X-Forwarded-Proto") == "https" else ""
        self.send_json({"user": public_user(row)}, headers={
            "Set-Cookie": f"session={token}; Path=/; Max-Age={SESSION_DAYS*86400}; HttpOnly; SameSite=Lax{secure}"})

    def charge(self, con, body):
        """Deduct exactly 1 point for one document conversion (atomic)."""
        user = self.require(con)
        if not user: return
        mode = str(body.get("mode", "")).upper()
        if mode not in MODES:
            return self.send_json({"error": "unknown converter"}, 400)
        if user["role"] == "admin":
            return self.send_json({"ok": True, "points": user["points"], "admin": True})
        con.execute("BEGIN IMMEDIATE")
        cur = con.execute(
            "UPDATE users SET points=points-1 WHERE id=? AND points>=1 AND active=1", (user["id"],))
        if cur.rowcount == 0:
            con.rollback()
            fresh = con.execute("SELECT points FROM users WHERE id=?", (user["id"],)).fetchone()
            return self.send_json(
                {"error": "Low points. Please add points by contacting Mr. Reddy Garu (77999 03222)",
                 "points": fresh["points"] if fresh else 0}, 402)
        balance = con.execute("SELECT points FROM users WHERE id=?", (user["id"],)).fetchone()["points"]
        con.execute(
            "INSERT INTO transactions(user_id,delta,balance_after,kind,mode,created_at) VALUES(?,-1,?,'conversion',?,?)",
            (user["id"], balance, mode, int(time.time())))
        con.commit()
        self.send_json({"ok": True, "points": balance})

    def set_payment_qr(self, con, body):
        if not self.require(con, "admin"): return
        try:
            data, ctype = validate_qr_image(body.get("image_data_url"))
        except ValueError as e:
            return self.send_json({"error": str(e)}, 400)
        con.execute(
            "INSERT INTO settings(key,value,content_type,updated_at) VALUES('payment_qr',?,?,?) "
            "ON CONFLICT(key) DO UPDATE SET value=excluded.value,content_type=excluded.content_type,updated_at=excluded.updated_at",
            (data, ctype, int(time.time())))
        con.commit()
        self.send_json({"ok": True, "live": True, "content_type": ctype, "bytes": len(data)})

    def create_retailer(self, con, body):
        if not self.require(con, "admin"): return
        username = str(body.get("username", "")).strip()
        password = str(body.get("password", ""))
        name = str(body.get("name", "")).strip()
        phone = str(body.get("phone", "")).strip()
        points = body.get("points", 0)
        if len(username) < 3 or len(password) < 6:
            return self.send_json({"error": "Username minimum 3, password minimum 6 characters"}, 400)
        if not isinstance(points, int) or points < 0 or points > 1_000_000:
            return self.send_json({"error": "Points must be a whole number"}, 400)
        salt, h = hash_pw(password)
        try:
            cur = con.execute(
                "INSERT INTO users(username,name,phone,salt,pw_hash,role,points,created_at) "
                "VALUES(?,?,?,?,?,'retailer',?,?)",
                (username, name, phone, salt, h, points, int(time.time())))
        except sqlite3.IntegrityError:
            return self.send_json({"error": "Username already exists"}, 409)
        if points:
            con.execute(
                "INSERT INTO transactions(user_id,delta,balance_after,kind,note,created_at) VALUES(?,?,?,'add_points','opening points',?)",
                (cur.lastrowid, points, points, int(time.time())))
        con.commit()
        row = con.execute("SELECT * FROM users WHERE id=?", (cur.lastrowid,)).fetchone()
        self.send_json({"retailer": public_user(row)}, 201)

    def retailer_action(self, con, rid, action, body):
        if not self.require(con, "admin"): return
        row = con.execute("SELECT * FROM users WHERE id=? AND role='retailer'", (rid,)).fetchone()
        if not row:
            return self.send_json({"error": "retailer not found"}, 404)
        if action == "points":
            delta = body.get("points")
            if not isinstance(delta, int) or delta == 0 or abs(delta) > 1_000_000:
                return self.send_json({"error": "Enter points (whole number)"}, 400)
            con.execute("BEGIN IMMEDIATE")
            cur = con.execute(
                "UPDATE users SET points=points+? WHERE id=? AND points+?>=0", (delta, rid, delta))
            if cur.rowcount == 0:
                con.rollback()
                return self.send_json({"error": "Points cannot go below 0"}, 400)
            balance = con.execute("SELECT points FROM users WHERE id=?", (rid,)).fetchone()["points"]
            con.execute(
                "INSERT INTO transactions(user_id,delta,balance_after,kind,note,created_at) VALUES(?,?,?,'add_points',?,?)",
                (rid, delta, balance, str(body.get("note", ""))[:200], int(time.time())))
            con.commit()
        elif action == "active":
            active = 1 if body.get("active") else 0
            con.execute("UPDATE users SET active=? WHERE id=?", (active, rid))
            if not active:
                con.execute("DELETE FROM sessions WHERE user_id=?", (rid,))
            con.commit()
        elif action == "password":
            new = str(body.get("password", ""))
            if len(new) < 6:
                return self.send_json({"error": "Password minimum 6 characters"}, 400)
            salt, h = hash_pw(new)
            con.execute("UPDATE users SET salt=?,pw_hash=? WHERE id=?", (salt, h, rid))
            con.execute("DELETE FROM sessions WHERE user_id=?", (rid,))
            con.commit()
        else:
            return self.send_json({"error": "not found"}, 404)
        row = con.execute("SELECT * FROM users WHERE id=?", (rid,)).fetchone()
        self.send_json({"retailer": public_user(row)})


# ---- WSGI entry point (PythonAnywhere / any WSGI host) ----
# PythonAnywhere does not run `python3 server.py`; its WSGI file must import
# `application` from this module. The adapter below feeds each WSGI request
# into the same Handler logic used by the standalone server, so routes,
# points deduction and cookies behave identically in both modes.
import io as _io
from email.message import Message as _Message
from http import HTTPStatus as _HTTPStatus

_wsgi_ready = False


def application(environ, start_response):
    global _wsgi_ready
    if not _wsgi_ready:
        init_db()
        _wsgi_ready = True
    try:
        length = int(environ.get("CONTENT_LENGTH") or 0)
    except ValueError:
        length = 0
    body = environ["wsgi.input"].read(length) if length > 0 else b""

    headers = _Message()
    for key, value in environ.items():
        if key.startswith("HTTP_"):
            headers[key[5:].replace("_", "-").title()] = value
    if environ.get("CONTENT_TYPE"):
        headers["Content-Type"] = environ["CONTENT_TYPE"]
    if length:
        headers["Content-Length"] = str(length)
    if environ.get("wsgi.url_scheme") == "https" and not headers.get("X-Forwarded-Proto"):
        headers["X-Forwarded-Proto"] = "https"

    handler = Handler.__new__(Handler)
    path = environ.get("PATH_INFO") or "/"
    query = environ.get("QUERY_STRING") or ""
    handler.path = path + ("?" + query if query else "")
    handler.headers = headers
    handler.rfile = _io.BytesIO(body)
    handler.wfile = _io.BytesIO()

    captured = {"status": 200, "headers": []}

    def _send_response(status, message=None):
        captured["status"] = status

    def _send_header(key, value):
        captured["headers"].append((key, value))

    def _end_headers():
        pass

    handler.send_response = _send_response
    handler.send_header = _send_header
    handler.end_headers = _end_headers

    method = (environ.get("REQUEST_METHOD") or "GET").upper()
    if method == "GET":
        handler.do_GET()
    elif method == "POST":
        handler.do_POST()
    else:
        handler.send_json({"error": "method not allowed"}, 405)

    status = captured["status"]
    try:
        phrase = _HTTPStatus(status).phrase
    except ValueError:
        phrase = "OK"
    start_response(f"{status} {phrase}", captured["headers"])
    return [handler.wfile.getvalue()]


if __name__ == "__main__":
    init_db()
    print(f"SRI RR ONLINE SERVICES server running on http://0.0.0.0:{PORT}")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
