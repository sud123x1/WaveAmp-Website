# Wave Amp — waveamp.com

The official landing site. Hand-built static HTML/CSS/JS — no build step, no framework,
no external images. Fonts load from Google Fonts; everything else is local.

```
website/
├─ index.html          # the whole page
├─ 404.html            # themed not-found page
├─ CNAME               # waveamp.com
├─ robots.txt
├─ sitemap.xml
├─ .nojekyll           # serve files as-is on GitHub Pages
└─ assets/
   ├─ style.css
   ├─ app.js
   ├─ og.jpg            # social preview card (1200×630)
   └─ favicon.svg
```

## Preview locally

Any static server works:

```powershell
cd D:\waveamp-tauri\website
python -m http.server 8080
# open http://localhost:8080
```

(Opening `index.html` directly also works; only the GitHub release lookup needs http(s).)

## Deploy to GitHub Pages

1. Create a **public** repo, e.g. `WaveAmp-Website`, on github.com/sud123x1.
2. Push the **contents of this folder** (not the parent) to `main`:

   ```powershell
   cd D:\waveamp-tauri\website
   git init
   git add .
   git commit -m "Wave Amp website"
   git branch -M main
   git remote add origin https://github.com/sud123x1/WaveAmp-Website.git
   git push -u origin main
   ```

3. Repo → **Settings → Pages**:
   - Source: **Deploy from a branch**
   - Branch: **main** / **/(root)** → Save
4. Wait for the first deploy, then set **Custom domain** to `waveamp.com` and Save.
   The `CNAME` file already contains the domain, so this box should fill in by itself.
5. After the certificate is issued (minutes to a few hours), tick **Enforce HTTPS**.

## DNS at your domain registrar

For the apex domain `waveamp.com`:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | sud123x1.github.io |

Remove any old A/CNAME records for `@` or `www` first. DNS can take up to 24 hours,
usually much less.

## What updates itself

- **Download button** — `assets/app.js` asks the GitHub API for the latest release in
  `sud123x1/WaveAmp-Updates` and points the button at its `*-setup.exe`, showing the real
  version and size. If the API is rate-limited or offline, it falls back to the releases page.
- **Version labels** — every `[data-version]` span is updated from the same response.
- **Year** in the footer.

Nothing else needs touching when you ship a new release.

## Editing

- Copy, sections and features live in `index.html`.
- Colours are CSS variables at the top of `assets/style.css` (`--accent` is the app's
  orange `#ff6a00`). The five theme chips swap `data-theme` on `<html>`.
- All animations respect `prefers-reduced-motion`.
- Mock-ups are CSS-only and illustrative; feature copy reflects the actual app
  (changelog through 1.0.5).

## Notes

- No analytics, no cookies, no third-party scripts besides Google Fonts.
- If you'd rather not use Google Fonts, delete the two `<link>` tags and the preconnects;
  the page falls back to Segoe UI system fonts.
