#!/usr/bin/env python3
"""Nightly retailer points Excel backup (SMART XEROX).

PythonAnywhere scheduled task (times are UTC there):
  Daily at 18:28 UTC  (= 11:58 PM IST)
  Command: python3 /home/srirronline/sri-rr-online/backup_retailers.py

Writes backups/retailers-points-YYYY-MM-DD-HHMM.xlsx (IST; 2358 nightly)
and backups/retailers-points-latest.xlsx next to this script.
Old backups are kept. Reads data.db read-only; no passwords exported.
Env overrides: DB_PATH, BACKUP_DIR. Args: --db PATH --out-dir DIR
"""
import argparse, os, sys

BASE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE)
from retailer_backup import write_backup, ist_now


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--db", default=os.environ.get("DB_PATH", os.path.join(BASE, "data.db")))
    ap.add_argument("--out-dir", default=os.environ.get("BACKUP_DIR", os.path.join(BASE, "backups")))
    args = ap.parse_args()
    if not os.path.isfile(args.db):
        print(f"ERROR: database not found: {args.db}")
        return 1
    path, latest, count, total = write_backup(args.db, args.out_dir)
    print(f"[{ist_now():%Y-%m-%d %H:%M IST}] Retailer points backup OK: "
          f"{count} retailers, total {total} points -> {path} (+ latest)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
