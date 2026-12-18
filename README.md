# Wedding Invitation — မောင်စောထက်အောင် နှင့် မမေသက်အောင် (S & M)

A mobile-first, classic luxury **ivory & gold** wedding invitation website built with plain HTML, CSS, and Vanilla JavaScript for **GitHub Pages**.

## Project Structure

```text
├── index.html                  # Main page (envelope entry + smooth scroll sections)
├── css/
│   └── styles.css              # Ivory & gold theme, typography, animations, mobile-first layout
├── js/
│   └── app.js                  # Envelope open animation, audio playback, shimmer particles, countdown, lightbox, copy-to-clipboard
├── assets/
│   ├── fonts/                  # Drop your 2 Burmese .ttf font files here
│   │   ├── couple-calligraphy.ttf  (add your file)
│   │   └── title-burmese.ttf       (add your file)
│   ├── audio/                  # Drop your background music file here
│   │   └── music.mp3               (add your file)
│   └── images/                 # Replace SVG placeholders with your real photos & QR code
│       ├── hero-portrait.svg
│       ├── gallery-1.svg ... gallery-6.svg
│       └── gift-qr.svg
└── .nojekyll                   # Ensures GitHub Pages serves all assets cleanly
```

## How to Customize

### 1. Add Your Custom Burmese `.ttf` Fonts
Place your two `.ttf` font files inside `assets/fonts/` using these filenames (or update the `@font-face` URLs at the top of `css/styles.css`):
- `assets/fonts/couple-calligraphy.ttf` — Used for the couple names (`မောင်စောထက်အောင် နှင့် မမေသက်အောင်`).
- `assets/fonts/title-burmese.ttf` — Used for Burmese section titles and headings.
- Body text automatically uses the visitor's device Myanmar Unicode font (`Pyidaungsu`, `Noto Sans Myanmar`, `Padauk`, `Myanmar Text`).

### 2. Add Background Music
Place your chosen `.mp3` file at:
- `assets/audio/music.mp3`

It will start automatically and loop continuously when a visitor taps the wax seal to open the envelope. A floating Play/Pause button stays available in the corner.

### 3. Add Pre-Wedding Photos (4–10 Photos)
1. Put your photos (`.jpg`, `.webp`, or `.png`) in `assets/images/` (e.g., `photo-1.jpg` through `photo-8.jpg`).
2. Update the `<img src="...">` paths inside the `#gallery-list` section in `index.html` (add or remove `<figure class="gallery-item">` blocks for 4–10 photos).

### 4. Update Text, Venue Map & Gift QR Code
Open `index.html` and search for `<!-- EDIT:` comments to update:
- Parents' names & formal Burmese invitation wording
- Event schedule times and descriptions
- Venue name, address, and Google Maps link
- Gift QR code image (`assets/images/gift-qr.svg` → e.g. `assets/images/gift-qr.png`) and mobile banking / KBZPay / WavePay details

## Deploy to GitHub Pages

1. Push all files to a GitHub repository (e.g. `main` branch).
2. In GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **Deploy from a branch**, choose **`main`** and **`/ (root)`**, and click **Save**.
4. Your invitation will be live at `https://<your-username>.github.io/<repo-name>/`.
