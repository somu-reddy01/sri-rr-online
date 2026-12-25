# SRI RR ONLINE SERVICES — Retailer Points Server

Web version of the DL / RC / RC Side by Side / RC Single Page Type / ABHA / Voter
PDF-to-image converter, with retailer logins and points.

Also includes (added 24 Dec 2026):
- **Image to Text (OCR)** — JPG/PNG image to editable text (.txt download + on-page
  copy box), English + Telugu via Tesseract.js loaded from CDN on first use
  (internet needed for that first load). 1 point per image, charged only after
  OCR succeeds.
- **Image to PDF** — many images combined into ONE A4 PDF (one image per page,
  landscape page for landscape images, high-quality JPEG). 1 point per image;
  balance is checked up-front so a half-charged PDF never happens.
- **PDF to Document** — PDF text extracted with PDF.js into a Word-compatible
  .doc AND a .txt (both download, page breaks kept). 1 point per PDF.
  Scanned PDFs have no text layer: no charge, retailer is told to use
  Image to Text (OCR) instead.

Also includes (added 25 Dec 2026, 1 point each unless noted):
- **Passport Photo** — 1 photo to 8 copies sheet (4x6 or A4, JPG + PDF) or single.
- **Photo / Signature Resize** — presets (passport 413x531/50KB, photo 200x230/50KB,
  signature 140x60/20KB) or custom width/height/KB.
- **PDF Compress** — smaller PDF (high/medium/smallest), before/after size shown;
  no charge if the result is not smaller.
- **PDF Merge** — many PDFs into one (pdf-lib via CDN, quality preserved). 1 point/merge.
- **PDF Split** — separate PDF or JPG per page. 1 point/PDF.
- **PAN Card** — e-PAN PDF white-margin crop to 1006x638 card image(s).
- **Aadhaar PVC** — e-Aadhaar PDF (password field) front/back PVC images, optional
  mobile number printed below gender, gradient background.
- **Image Compress** — image to target KB.
- **QR Code Generator** — text/UPI ID (+name/amount) to QR PNG card.
- **Age Calculator** — DOB to years/months/days. FREE, no points.

- **Admin** creates retailers and is the **only** person who can add points.
- **Retailer** logs in, sees points balance, converts documents.
- **1 point is deducted per document** converted (server-side, cannot be bypassed
  by editing the page). At **10 points or below** a flashing low-points scrolling
  message shows. At **0 points** conversion is blocked.
- **Add Points** button shows the payment QR. Retailer pays, contacts
  Mr. Reddy Garu (77999 03222), admin adds points from the Admin Panel.
- Files are converted in the retailer's own browser — files are **not uploaded**
  to the server. Only the point deduction goes to the server.

## Run on your computer (test)

Needs Python 3.9+ only. No `pip install` needed.

```bash
cd sri-rr-server
python3 server.py
```

Open http://localhost:8000

First run creates the admin account:

- Username: `admin`
- Password: `admin123`

**Change it immediately** after first login (Change My Password at the bottom),
or set your own before first run:

```bash
ADMIN_USERNAME=reddy ADMIN_PASSWORD='your-strong-password' python3 server.py
```

## How to use

1. Login as admin → Admin Panel → create retailer (username, password, name,
   phone, opening points). Give the username/password to the retailer.
2. Retailer opens the website, logs in, chooses PDF, clicks Convert.
   Each document uses 1 point; front/back JPGs (1006×638) download.
3. When points are low, retailer clicks **Add Points**, scans QR, pays,
   and contacts you. You login as admin and add points next to their name.
4. Admin can also disable a retailer, reset their password, and see all
   transactions (top-ups and conversions).

## Put it online (hosting)

The app is one Python file + SQLite database (`data.db`, created automatically).
Any small VPS / cloud host works. Examples:

### Option A — VPS (recommended, ~₹400–600/month)
1. Copy this folder to the server.
2. Run it as a service:
   ```bash
   ADMIN_PASSWORD='your-strong-password' PORT=8000 python3 server.py
   ```
   (use `systemd`, `tmux`, or `nohup ... &` to keep it running)
3. Put Nginx or Caddy in front for HTTPS with your domain, e.g. Caddy:
   ```
   yourdomain.in {
       reverse_proxy localhost:8000
   }
   ```
   HTTPS is important so retailer passwords are safe.

### Option B — Render / Railway / similar
- Build command: *(none)*
- Start command: `python3 server.py`
- Environment variables: `ADMIN_USERNAME`, `ADMIN_PASSWORD`
- Note: on free tiers the disk may reset — attach a persistent disk/volume
  and set `DB_PATH` to a file on it, otherwise retailers/points are lost
  when the app restarts.

### Environment variables
| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `8000` | Port to listen on |
| `ADMIN_USERNAME` | `admin` | Admin username (first run only) |
| `ADMIN_PASSWORD` | `admin123` | Admin password (first run only) |
| `DB_PATH` | `./data.db` | SQLite database file |

## Backup
Copy `data.db` regularly — it holds all retailers, points and transactions.
To move to a new server, copy the whole folder including `data.db`.

## Files
- `server.py` — server (Python standard library only)
- `static/index.html`, `static/app.js` — login, admin panel, converter UI
- `static/pdf.min.js`, `static/pdf-worker-setup.js` — PDF.js (from the offline app)
- `static/qr.jpg` — payment QR shown on Add Points (replace this file to change QR)
- `data.db` — database (created on first run; do not share)
