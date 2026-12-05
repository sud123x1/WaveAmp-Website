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

The site lives in **github.com/sud123x1/WaveAmp-Website** (public) and Pages already
builds from `main` / repository root.

To publish changes:

```powershell
cd D:\waveamp-tauri\website
git add .
git commit -m "Update site"
git push
```

To recreate the setup from scratch: create a public repo, push this folder's contents
to `main`, then open **Settings → Pages** and choose **Deploy from a branch → main → / (root)**.
The `CNAME` file sets the custom domain automatically.

## DNS at your domain registrar

`waveamp.com` is registered at **Domeneshop** (nameservers `ns1/ns2/ns3.hyp.net`).
Right now it points at a parking page (`185.134.245.113`). Log in to Domeneshop → DNS
and replace the old records for `@` and `www` with these:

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

Delete any old A/AAAA/CNAME records for `@` or `www` first (especially the parking
A record). DNS usually updates within an hour, but can take up to 24 hours.

Check propagation from PowerShell:

```powershell
Resolve-DnsName waveamp.com -Type A
Resolve-DnsName www.waveamp.com -Type CNAME
```

Once DNS resolves to GitHub, the Pages certificate is issued automatically (minutes to
a few hours). Then tick **Enforce HTTPS** in Settings → Pages.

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
