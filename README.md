# Dev log

## Deploy
Upload these files to the root of `yourname.github.io`, then set Settings → Pages to `main` and `/ (root)`.

## Admin panel
1. On GitHub: Settings → Developer settings → Fine-grained personal access tokens → Generate.
2. Give it access to **only this repository**, with **Contents: Read and write**, and an expiry date.
3. Open `https://yourname.github.io/admin.html` and connect.

The token is not saved by the page, so you paste it each visit. Never commit it to the repo.
Switching posts discards unsaved changes.
