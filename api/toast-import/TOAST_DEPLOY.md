# Toast import — deploy steps

Run from ~/Desktop/shiftwise (confirm with `pwd`).

1. Unzip this into the project folder (it overwrites: api/nightly.js, vercel.json, package.json, package-lock.json; adds api/pos.js, api/_lib/*, src/toastImport.js, sql/toast_import.sql, patch_app_toast.py).
2. Remove the two Square files that moved into api/_lib (keeps you at 11 of Vercel Hobby's 12 functions):
   git rm api/square-status.js api/square-disconnect.js
3. Patch App.jsx:
   python3 patch_app_toast.py
   grep -c checkToastStatus src/App.jsx      # → 2
4. npm install            # adds fflate (reads Toast .zip exports)
5. Supabase SQL Editor: run sql/toast_import.sql
6. Vercel → Settings → Environment Variables: add TOAST_SECRET_KEY (any long random string, e.g. `openssl rand -base64 32`). Encrypts saved Toast secrets — don't change it later or saved connections must reconnect.
7. git add . && git commit -m "Toast import: API-key sync + CSV/ZIP upload" && git push — then check the Vercel build log.

## Check it landed
- Settings → Data & Backup shows a "Toast" card under Sales Data.
- Square card still shows connected/last synced (its status now routes through /api/pos).
- Upload a Toast OrderDetails.csv → toast says "N days of Toast sales imported".
