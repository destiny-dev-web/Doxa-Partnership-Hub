# Doxa Partnership Hub (front-end prototype)

A static, clickable prototype. It uses sample data only. Nothing is saved, and no real payments or emails are sent.

## Deploy on GitHub Pages
1. Create a new repository on GitHub (for example `doxa-partnership-hub`).
2. Upload everything in this folder, keeping `index.html` at the top level.
3. Go to **Settings > Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, choose **main** and **/ (root)**, then **Save**.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Edit
Source files are in `src/`. After editing, run `python3 build.py` to regenerate `index.html`.
You can also edit `index.html` directly.

## Notes
- Fonts load from Google Fonts. The site works without them but uses fallback fonts.
- This is the front end only. The database, real Paystack/Flutterwave payments, email and admin security come in the next phase.
