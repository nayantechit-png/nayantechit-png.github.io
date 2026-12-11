# NayanTech

Static site for NayanTech, a Genova studio for algorithmic trading systems and product apps. The site is client-side only: `index.html`, `styles.css`, and `app.js` at the repository root. No build step and no backend.

Studio: Via Del Campo 28 r, Genova, Italy  
Phone: [3509999448](tel:+393509999448)

## Preview locally

```bash
python3 -m http.server 4173
```

Open `http://127.0.0.1:4173/`.

## Deploy

The root is the site. Any host that serves static files will work.

- **GitHub Pages:** push `main` and set Pages to deploy from the `main` branch, folder `/ (root)`. `.nojekyll` is included so Pages serves the files as-is, including `.well-known`.
- **Cloudflare Pages:** framework preset “None”, build command empty, output directory `/`. `_headers` sets the Universal Link file’s content type.
- **Vercel:** framework “Other”, output the repository root. `vercel.json` sets the same content type.

Use relative asset paths, which this site already does, so a project site served from a subpath still loads CSS and JS.

## What is interactive

All of it runs in the browser.

- **Services explorer.** Overview, Trading Services, and App Building, plus a capability filter.
- **Scope estimator.** Service type (Trading Bot, Strategy Backtest, iOS App, Web Dashboard), timeline, and complexity produce a slice, follow-on items, and phases. It is a planning aid, not a quote.
- **Demo bench.** A drawn equity-index sample with range buttons and a scrubber, plus an iOS / web mock. Labeled illustrative demo data. It is not a backtest and not a live feed.
- **Inquiry form.** Validates name, email, optional phone, interest, and message, then builds a summary you can copy, open in WhatsApp, or use while you call. Submissions are not stored.

Trading work carries market risk. Past performance does not guarantee future results. All live trading involves risk of loss.

## iOS Universal Links

`/.well-known/apple-app-site-association` is a **placeholder template**. Do not treat it as a production association until the Team ID and bundle id are real. Apple requires valid JSON with no `//` comments. The template uses Apple’s `comment` field on each component (Apple ignores that field when matching). The commented form below is documentation only.

```jsonc
{
  // TEMPLATE ONLY. Serve valid JSON, without these // comments, at:
  // https://your-domain/.well-known/apple-app-site-association
  // Content-Type: application/json
  // No redirects. HTTPS. The file must be on the domain root, not a project subpath.
  "applinks": {
    "details": [
      {
        // Replace TEAMID with the 10-character Apple Team ID.
        // Replace com.nayantech.app with the real bundle identifier.
        // The value is TeamID.BundleID, for example ABCDE12345.com.nayantech.app.
        "appIDs": ["TEAMID.com.nayantech.app"],
        "components": [
          {
            // Placeholder path. Change "/app/*" to a real route or delete it.
            "/": "/app/*",
            "comment": "TEMPLATE ONLY. In-app routes."
          },
          {
            "/": "/open/*",
            "comment": "TEMPLATE ONLY. Shared links. Delete if unused."
          },
          {
            // exclude:true keeps this URL in the browser.
            "/": "/app/preview",
            "exclude": true,
            "comment": "TEMPLATE ONLY. Example exclusion."
          }
        ]
      }
    ]
  }
}
```

On the app side, the Associated Domains entitlement needs `applinks:your-domain` with no `https://` prefix. GitHub project pages under `username.github.io/repo/` cannot host this file at the domain root. Use a custom domain on the site root (GitHub user/org Pages, Cloudflare Pages, or Vercel) when you turn Universal Links on.

A placeholder Team ID will not match a real app, so leaving the template in place does not attach someone else’s application.

## Fonts

Outfit and Syne are self-hosted in `fonts/` under the SIL Open Font License. License texts: `fonts/Outfit-OFL.txt` and `fonts/Syne-OFL.txt`.
