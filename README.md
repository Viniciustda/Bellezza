# Bellezza

Stock and sales app for Bellezza Semi Joias, a small brand of plated and 925 silver jewelry.
The owner registers each purchase, the app gives every piece a sequential code (BZ-0001) with a QR
sticker, and each sale is registered by scanning or typing the codes.

The app is a Progressive Web App. It installs on the phone from the browser, works offline and
syncs through Firebase when the internet comes back.

## Structure

```
Bellezza/
├── .github/workflows/   GitHub Pages deploy
├── public/icons/        App icons
├── src/
│   ├── config/          Firebase configuration
│   ├── data/            Storage, stock operations and search
│   ├── services/        Formatting, photos, QR codes and navigation
│   ├── components/      Pieces of the screens
│   ├── screens/         One file per screen
│   └── styles/          Look of the app and print layout
├── firestore.rules      Database access rules
└── vite.config.js       Build and offline settings
```

### Root

| File | What it does |
|---|---|
| `index.html` | Page that loads the app |
| `vite.config.js` | Build, offline service worker and app manifest |
| `firestore.rules` | Database rules: only the owner account reads and writes |
| `package.json` | Dependencies and npm scripts |
| `package-lock.json` | Exact versions of the dependencies |
| `.gitignore` | Files kept out of git |
| `.github/workflows/deploy.yml` | Builds and publishes the app on GitHub Pages |
| `public/icons/` | App icons |

### `src/`

| File | What it does |
|---|---|
| `main.jsx` | Entry point: fonts, styles, service worker and app start |
| `app.jsx` | Access control, shared context, screen choice and overlays |
| `app-context.js` | Context shared by the screens |
| `config/firebase-config.js` | Firebase web configuration (null runs the app in test mode) |

### `src/data/`

| File | What it does |
|---|---|
| `catalog.js` | Piece types, materials, audiences, payments, removal reasons and sizes |
| `codes.js` | Formats and reads piece codes |
| `code-reservation.js` | Block of piece numbers reserved in the cloud for offline use |
| `storage.js` | Chooses the storage: Firestore or local test storage |
| `storage-firestore.js` | Google sign in and Firestore with offline cache |
| `storage-local.js` | Test storage kept in the browser |
| `inventory.js` | Suppliers, purchases, edits, removals and sales |
| `live-data.js` | Hook that keeps pieces, suppliers and today's sales up to date |
| `search.js` | Finds pieces by code or by words |
| `use-photo.js` | Hook that loads the large photo of a piece |

### `src/services/`

| File | What it does |
|---|---|
| `format.js` | Money and dates in Brazilian format |
| `photo.js` | Shrinks camera photos into a thumb and a larger image |
| `qr.js` | QR code of a piece code as an SVG path |
| `router.js` | Navigation through the address hash |

### `src/components/`

| File | What it does |
|---|---|
| `chip-group.jsx` | Row of round buttons to pick one option |
| `code-entry.jsx` | Field to type a piece code, with an OK button |
| `header.jsx` | Black top bar with the logo and the back button |
| `icon.jsx` | Line icons, including one per piece type |
| `name-sheet.jsx` | Panel that asks for a name, used for new suppliers |
| `nav-bar.jsx` | Bottom bar with Home, Pieces and the scan button |
| `photo-picker.jsx` | Button that takes or picks a photo and shows it |
| `piece-card.jsx` | Card of a piece in the pieces grid |
| `piece-label.jsx` | Sticker with logo, QR code, price, code and size |
| `piece-row.jsx` | Line of a piece in a list, such as a sale |
| `piece-thumb.jsx` | Photo of a piece, or the icon of its type |
| `qr-image.jsx` | QR code drawn as SVG |
| `reason-sheet.jsx` | Panel that asks why pieces leave the stock |
| `scanner-overlay.jsx` | Camera that reads the QR sticker, with a field to type the code |
| `side-menu.jsx` | Black side menu shown on large screens, with the code field |
| `toast.jsx` | Short message with an optional undo button |

### `src/screens/`

| File | What it does |
|---|---|
| `access-screen.jsx` | Sign in, first access, no access and no internet |
| `home.jsx` | Main actions and today's sales |
| `pieces.jsx` | Search, filters and removal of several pieces |
| `piece-view.jsx` | One piece: data, actions and history |
| `piece-edit.jsx` | Edit every field of a piece |
| `purchase.jsx` | New purchase and its pieces |
| `sale.jsx` | Sale of one or more pieces |
| `labels.jsx` | Stickers of a purchase or of chosen pieces, ready to print |

### `src/styles/`

| File | What it does |
|---|---|
| `app.css` | Black and gold look |
| `desktop.css` | Side menu and two column layout for screens 960 px wide or more |
| `labels.css` | Sticker size and A4 print layout |

## Data

Firestore collections:

| Collection | Document id | Content |
|---|---|---|
| meta/owner | fixed | uid of the owner account, written once |
| meta/counters | fixed | next free piece number |
| pieces | piece code | name, type, material, size, audience, cost, price, thumb, photoId, supplier, purchase, status (stock, sold or removed), removal reason, sale and history |
| photos | generated | larger photo of one or more pieces |
| suppliers | generated | supplier name |
| purchases | generated | supplier, codes and total cost |
| sales | generated | items with code, name, price and cost, total, payment, customer |

Photos are JPEG data URLs saved inside the documents (thumb about 5 KB, photo about 60 KB),
so the project needs no Cloud Storage and stays on the free Spark plan.

Each device reserves a block of 30 piece numbers while online and uses it offline, so codes never
repeat. With a single device the codes stay in sequence.

## Firebase setup

1. Create a project at https://console.firebase.google.com.
2. Add a web app and copy its configuration object into `src/config/firebase-config.js`.
3. In Authentication, enable the Google provider and add the GitHub Pages domain
   (for example `<user>.github.io`) to the authorized domains.
4. In Firestore Database, create the database and paste `firestore.rules` into the Rules tab.
5. Open the app and sign in with the owner account first. It asks to confirm that this account
   is the owner. Any other account then gets no access.

## How to run

Requirements: Node.js 24.12 or newer (required by the Firebase SDK).

```
npm install
npm run dev        # development server at http://localhost:5173/Bellezza/
npm run build      # production build in dist/
npm run preview    # serves dist/ at http://localhost:4173/Bellezza/
```

While `FIREBASE_CONFIG` is null the app runs in test mode: no sign in, data kept only in the browser.

Environment variables:

| Variable | Default | Meaning |
|---|---|---|
| BASE_PATH | /Bellezza/ | Path where the app is served |

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the app and publishes it on
GitHub Pages. In the repository settings, under Pages, choose "GitHub Actions" as the source.

The sticker size is set at the top of `src/styles/labels.css` (40 mm by 25 mm on an A4 sheet).
