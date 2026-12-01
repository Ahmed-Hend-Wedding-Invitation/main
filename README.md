# Ahmed & Hend — Wedding Invitation

Live site: https://ahmed-hend-wedding-invitation.github.io/main/

Static wedding invitation site.

- **Couple:** Ahmed & Hend
- **Date:** Friday, 18 December 2026
- **Time:** 7:00 PM (Egypt local time — EET, UTC+02:00 in December)
- **Location:** https://maps.app.goo.gl/KSi6CyF7AFu9RpEh8?g_st=iw

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup, all content and social-share metadata |
| `style.css` | All styling, animations and responsive layout |
| `script.js` | Cover/open transition, music player, countdown, RSVP form |
| `assets/floral/*.svg` | Vector floral frames. Each section fills the screen with flowers in its corners and edges; SVG keeps them sharp on every phone. Section → style: cover `v1`, verse `v3`, welcome `v2`, details `v4`, countdown `v5`, RSVP `v6` (set in `index.html`, sized in the "Full-screen floral frames" block at the end of `style.css`). |
| `assets/ahmed-hend-couple.jpg` | Childhood photo in the "Our forever begins" section |
| `assets/wedding-preview.jpg` | 1200×630 social sharing preview (WhatsApp / Facebook / X) |
| `assets/wedding-song.mp3` | Background music |

## Countdown

Set in `script.js`:

```js
const weddingDate = new Date("2026-12-18T19:00:00+02:00");
```

7:00 PM Egypt time. December is EET (UTC+02:00) in Egypt.

## RSVP — receiving messages

FormSubmit could not be reached from Egyptian connections
(`ERR_CONNECTION_REFUSED`), so RSVPs go through Google instead: a small
Google Apps Script saves each RSVP in a Google Sheet and emails it to
both Hend and Ahmed.

1. Open https://sheets.new (signed in with the Google account that should
   keep the RSVP list) and name the sheet "Ahmed & Hend RSVPs".
2. **Extensions → Apps Script**. Delete what's there and paste
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs). Save.
3. **Deploy → New deployment → ⚙ → Web app**.
   Execute as: **Me** · Who has access: **Anyone** → **Deploy**.
4. Authorize: pick the account → "Google hasn't verified this app" →
   **Advanced → Go to … (unsafe)** → **Allow**. (It is your own script.)
5. Copy the **Web app URL** (ends in `/exec`) into `script.js`:

```js
const googleScriptUrl = "https://script.google.com/macros/s/…/exec";
const rsvpEmail = "";
```

A free Gmail account can send about 100 emails a day, so up to ~50 RSVPs a
day reach both of them; every RSVP is in the sheet either way.

## Social preview

Open Graph and Twitter Card tags in `index.html` point at
`https://ahmed-hend-wedding-invitation.github.io/main/assets/wedding-preview.jpg`.
If the site is published at a different URL, update `og:url`, `og:image`,
`og:image:secure_url` and `twitter:image` to match — social platforms
require absolute URLs.
