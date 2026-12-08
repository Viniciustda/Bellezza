# Bellezza

Stock and sales app for Bellezza Semi Joias, a small brand of plated and 925 silver jewelry.
The owner registers each purchase, the app gives every piece a sequential code (BZ-0001) with a QR
sticker, and each sale is registered by scanning or typing the codes.

The owner also lends pieces to resellers in a box. Each reseller joins through an invite link,
sees only her own box in her app and marks the pieces she sells. In the settlement the owner checks
the pieces that came back, and the app works out the sales, the 10% commission and what is left to
receive.

The owner and each reseller can share a catalog link. A customer opens it without an account, sees
the available pieces with photos and price, picks the ones she wants and sends the list on WhatsApp.
The message carries a link that opens the sale screen of the seller with those pieces.

The app is a Progressive Web App. It installs on the phone from the browser, works offline and
syncs through Firebase when the internet comes back.

## Structure

```
Bellezza/
├── .github/workflows/   GitHub Pages deploy
├── public/icons/        App icons
├── src/
│   ├── config/          Firebase configuration and legal data
│   ├── data/            Storage, stock, reseller operations and reports
│   ├── services/        Formatting, photos, QR codes and navigation
│   ├── components/      Pieces of the screens
│   ├── screens/         One file per screen, reseller screens in screens/reseller/
│   └── styles/          Look of the app and print layout
├── firestore.rules      Database access rules
├── LICENSE              Copyright notice
└── vite.config.js       Build and offline settings
```

### Root

| File | What it does |
|---|---|
| `index.html` | Page that loads the app |
| `vite.config.js` | Build, offline service worker and app manifest |
| `firestore.rules` | Database rules: the owner reads and writes everything, each reseller reads her box and marks sales |
| `LICENSE` | Copyright notice: all rights reserved |
| `package.json` | Dependencies and npm scripts |
| `package-lock.json` | Exact versions of the dependencies |
| `.gitignore` | Files kept out of git |
| `.github/workflows/deploy.yml` | Builds and publishes the app on GitHub Pages |
| `public/icons/` | App icons |

### `src/`

| File | What it does |
|---|---|
| `main.jsx` | Entry point: fonts, styles, service worker and app start |
| `app.jsx` | Opens the storage, checks the access and chooses the owner app, the reseller app, the public catalog or a legal page |
| `owner-app.jsx` | Owner app: shared context, screen choice, menus and overlays |
| `reseller-app.jsx` | Reseller app: her box and her balance |
| `app-context.js` | Context shared by the screens |
| `config/firebase-config.js` | Firebase web configuration (null runs the app in test mode) |
| `config/legal-config.js` | Data controller, contact e-mail and dates of the legal texts |

### `src/data/`

| File | What it does |
|---|---|
| `catalog.js` | Piece types, materials, audiences, payments, removal reasons, sizes, the commission and text limits |
| `codes.js` | Formats and reads piece codes |
| `code-reservation.js` | Block of piece numbers reserved in the cloud for offline use |
| `storage.js` | Chooses the storage: Firestore or local test storage |
| `storage-firestore.js` | Google sign in, access levels, invites, account deletion and Firestore with offline cache |
| `storage-local.js` | Test storage kept in the browser, which can also open the reseller app |
| `inventory.js` | Suppliers, purchases, edits, removals and sales |
| `piece-history.js` | Entries of the history kept in each piece |
| `resellers.js` | Owner operations on resellers: registration, invite link, closing and reopening, box pieces and settlement |
| `settlement.js` | States of each piece in a settlement, its totals and its writes |
| `box-math.js` | Money of a box: sold, commission, sent and missing, and whether the reseller can be closed |
| `reseller-sales.js` | Reseller operations: mark sales and report money sent |
| `live-data.js` | Hook with the owner data: pieces, suppliers, today's sales, resellers and boxes |
| `reseller-data.js` | Hook with the box of the signed in reseller |
| `profile.js` | Hook with the personal data of the signed in account and its save function |
| `reports.js` | Numbers of the reports screen |
| `legal-texts.js` | Privacy policy (LGPD), terms of use and copyright notice, in Portuguese |
| `piece-order.js` | Orders the pieces list by purchase date, or by type and material |
| `search.js` | Finds pieces by code or by words |
| `use-photo.js` | Photo ids of a piece and the hook that loads its large photos |
| `public-catalog.js` | Catalog links, the hook that keeps the published pieces equal to the available ones, and closing a catalog |

### `src/services/`

| File | What it does |
|---|---|
| `format.js` | Money, dates, months, names and piece counts in Brazilian format |
| `photo.js` | Shrinks camera photos into a thumb and a larger image, and makes the thumb of a saved photo |
| `qr.js` | QR code of a piece code as an SVG path |
| `router.js` | Navigation through the address hash |
| `share.js` | WhatsApp links, invite links and copy to the clipboard |
| `use-message.js` | Hook for the short message at the bottom of the screen |

### `src/components/`

| File | What it does |
|---|---|
| `box-money.jsx` | Card with the money of a box |
| `catalog-share-sheet.jsx` | Panel that asks for the WhatsApp and sends or copies the catalog link |
| `chip-group.jsx` | Row of round buttons to pick one option |
| `code-entry.jsx` | Field to type a piece code, with an OK button |
| `copyright.jsx` | Copyright notice with the author name linked to his personal site |
| `delete-account-sheet.jsx` | Panel that explains what deleting the account erases and asks to confirm |
| `header.jsx` | Black top bar with the logo and the back button |
| `icon.jsx` | Line icons, including one per piece type |
| `legal-links.jsx` | Footer of the access screens with the privacy and terms links and the copyright notice |
| `name-sheet.jsx` | Panel that asks for a name, used for new suppliers |
| `nav-bar.jsx` | Owner bottom bar with Home, Pieces, the scan button, Resellers and Reports |
| `notice-bell.jsx` | Bell with the sales marked by the resellers |
| `personal-data-form.jsx` | Form of the profile with the name and, for a reseller, the city and WhatsApp |
| `photo-picker.jsx` | Button that takes or picks a photo and shows it |
| `photos-field.jsx` | Up to four photos of a piece in a form, the cover first |
| `photo-gallery.jsx` | Large photo of a piece with the small photos to switch between them |
| `piece-card.jsx` | Card of a piece in the pieces grid |
| `piece-label.jsx` | Sticker with logo, QR code, price, code and size |
| `piece-row.jsx` | Line of a piece in a list, with optional actions |
| `piece-thumb.jsx` | Photo of a piece, or the icon of its type |
| `profile-button.jsx` | Button with the account initials that opens the profile, in the top bar and in the side menu |
| `qr-image.jsx` | QR code drawn as SVG |
| `reason-sheet.jsx` | Panel that asks why pieces leave the stock and asks to confirm |
| `reseller-nav.jsx` | Reseller bottom bar with her box, her balance and her profile |
| `reseller-sale-sheet.jsx` | Panel where the reseller reviews and confirms a sale |
| `scanner-overlay.jsx` | Camera that reads the QR sticker, with a field to type the code |
| `side-menu.jsx` | Black side menu shown on large screens, with the code field and the profile |
| `toast.jsx` | Short message with an optional undo button |

### `src/screens/`

| File | What it does |
|---|---|
| `access-screen.jsx` | Sign in, first access, invite, no access and no internet |
| `catalog-page.jsx` | Public catalog, open without sign in, where the customer picks pieces and sends the list |
| `home.jsx` | Main actions and today's sales |
| `pieces.jsx` | Search, filters, order, labels or removal of several pieces, and the catalog button |
| `piece-view.jsx` | One piece: photos, data, actions and history |
| `piece-edit.jsx` | Edit every field of a piece |
| `purchase.jsx` | New purchase and its pieces |
| `sale.jsx` | Sale of one or more pieces, which may start with the list a customer sent |
| `labels.jsx` | Stickers of a purchase or of chosen pieces, ready to print |
| `resellers.jsx` | Active resellers with their boxes and what is left to receive, and the closed ones on request |
| `reseller-edit.jsx` | New reseller or change of her data |
| `reseller-view.jsx` | One reseller: money, actions, app access, box pieces, and closing or reopening |
| `box-add.jsx` | Put stock pieces in a box |
| `settlement.jsx` | Settlement: check the returned pieces and receive |
| `reports.jsx` | Sales and profit of a month, where the pieces are and what is left to receive |
| `legal-page.jsx` | Privacy policy or terms of use, open without sign in |
| `profile.jsx` | Profile of the owner or of a reseller: personal data, legal pages, sign out and account deletion |
| `reseller/my-box.jsx` | Reseller box, where she marks the pieces she sold and shares her catalog |
| `reseller/my-balance.jsx` | Reseller balance and the button to report a Pix |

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
| meta/owner | fixed | uid of the owner account, written once and erased only when the owner deletes her account |
| meta/counters | fixed | next free piece number |
| pieces | piece code | name, type, material, size, audience, cost, price, thumb, photoId (cover), extraPhotoIds (up to three more), supplier, purchase, status (stock, reseller, sold or removed), reseller, removal reason, sale, sold price, channel, commission and history |
| photos | generated | larger photo of one or more pieces, readable by id without sign in |
| suppliers | generated | supplier name |
| purchases | generated | supplier, codes and total cost |
| sales | generated | items with code, name, price and cost, total, payment, customer. A settlement also keeps the reseller, commission, money sent before, money received and the returned and lost codes |
| resellers | generated | name, city, WhatsApp, current invite token and the closing date of a closed reseller |
| boxes | reseller id | money the reseller says she sent since the last settlement, and the commission rate |
| boxItems | piece code | what the reseller sees of a piece (no cost or supplier), its photo ids and her sale mark |
| invites | token | reseller of the invite and the account that used it |
| members | account uid | reseller linked to a Google account |
| profiles | account uid | name the owner chose for herself |
| catalogKeys | "owner" or reseller id | token of the catalog of that seller |
| catalogs | token | seller first name, WhatsApp, reseller id (null for the owner) and whether it is closed |
| catalogs/{token}/items | piece code | code, name, type, material, size, price, thumb and photo ids of an available piece |

Access rules:

| Account | Can do |
|---|---|
| Owner | Read and write every collection |
| Reseller | Read her box and its items, mark and unmark sales, update the money she sent, correct her own name, city and WhatsApp, and remove her own link to the box |
| Reseller | Keep her own catalog, whose pieces must copy her unsold box items field by field |
| Any signed in account | Read meta/owner, open an unused invite and link itself to its reseller once, and keep its own profile |
| Anyone | Read a catalog and its pieces by token, and a photo by id. Catalogs cannot be listed |

Each piece has up to four photos, the cover first, each one in its own photos document.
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
   is the owner. Any other account then gets no access, unless it opens a reseller invite link.
6. Each new version of `firestore.rules` must be pasted again into the Rules tab and published.

## How to run

Requirements: Node.js 24.12 or newer (required by the Firebase SDK).

```
npm install
npm run dev        # development server at http://localhost:5173/Bellezza/
npm run build      # production build in dist/
npm run preview    # serves dist/ at http://localhost:4173/Bellezza/
```

While `FIREBASE_CONFIG` is null the app runs in test mode: no sign in, data kept only in the browser.
In test mode the reseller screen has a button that opens the app as that reseller.

Environment variables:

| Variable | Default | Meaning |
|---|---|---|
| BASE_PATH | /Bellezza/ | Path where the app is served |

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the app and publishes it on
GitHub Pages. In the repository settings, under Pages, choose "GitHub Actions" as the source.

The sticker size is set at the top of `src/styles/labels.css` (40 mm by 25 mm on an A4 sheet).

## Legal

The privacy policy and the terms of use are in `src/data/legal-texts.js`, with the names and the
contact e-mail in `src/config/legal-config.js`. The app shows them at `#/privacidade` and
`#/termos`, linked from the sign in screen and from the profile screen.

## Account deletion

The profile screen deletes the signed in account after Google confirms it. For the owner it
erases every document of the store and the owner document, so the next account to sign in can
become the owner. For a reseller it removes only her link to the box, and her box, sales and
settlements stay with the owner. In test mode it erases the test data of the device.

## License

Copyright (c) 2026 Vinicius Trindade. All rights reserved. See `LICENSE`.
