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

### Easiest: get every RSVP by email

In `script.js`, put the address that should receive RSVPs:

```js
const rsvpEmail = "HendGalalMohamed1@gmail.com";   // gets the activation email
const rsvpCc = "Ahmedsalman.medical@gmail.com";    // gets a copy of every RSVP
```

RSVPs are sent through FormSubmit (free, no account). After the site is
online, send one test RSVP yourself: FormSubmit emails that address an
"Activate Form" link — press it once. From then on each RSVP arrives as an
email with the guest's name and message. (Guests see "Thank you, … Your RSVP
has been sent"; if sending fails they see an error and can try again.)

While both `rsvpEmail` and `googleScriptUrl` are empty, the form sends
nothing and tells the guest it didn't send.

### Or: collect RSVPs in a Google Sheet

Leave `rsvpEmail` empty and set `googleScriptUrl` instead. Ahmed & Hend need
**their own** Google Sheet and Google Apps Script web app:

1. Create a new Google Sheet (e.g. "Ahmed & Hend RSVPs") with header row:
   `Timestamp | Name | Message`.
2. In that sheet: **Extensions → Apps Script**, and paste:

   ```js
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
     const data = JSON.parse(e.postData.contents);
     sheet.appendRow([new Date(), data.name, data.message]);
     return ContentService.createTextOutput("OK");
   }
   ```

3. **Deploy → New deployment → Web app**, with
   *Execute as:* **Me**, *Who has access:* **Anyone**.
4. Copy the generated `.../exec` URL and paste it into `googleScriptUrl`
   in `script.js`.

Never point this at another couple's script URL or sheet.

## Social preview

Open Graph and Twitter Card tags in `index.html` point at
`https://ahmed-hend-wedding-invitation.github.io/main/assets/wedding-preview.jpg`.
If the site is published at a different URL, update `og:url`, `og:image`,
`og:image:secure_url` and `twitter:image` to match — social platforms
require absolute URLs.
