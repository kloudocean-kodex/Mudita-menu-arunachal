# Hotel Mudita · Dirang

[Open the menu](https://hotel-mudita.pages.dev/) · [Download files](https://hotel-mudita.pages.dev/downloads) · [QR image](dist/Hotel-Mudita-QR.png) · [Day PDF](dist/Hotel-Mudita-Day.pdf) · [Night PDF](dist/Hotel-Mudita-Night.pdf)

The self-contained static website lives in `dist/`. Open `dist/index.html` locally or run `make preview` and visit http://127.0.0.1:8080/. No server-side ordering, customer accounts, analytics or API keys are needed. The day and night views offer the same menu.

## Editing the menu

Update `dist/menu.js` and regenerate both PDFs. Each row holds the display name, INR price, dietary marker, portion, source photo number and optional search terms. Use a number for a price or `null` for a charge the server must confirm. The flags are `v`, `n` and `?`. Only confirmed vegetarian entries appear with the vegetarian filter. Keep names unique. Names also identify stored selections and suggestions in `dist/table.js`. Use plain text in this trusted data file and avoid HTML or double quotes in labels. Adding groups or changing row counts requires checking the fixed four-page layout in `tools/editions.py` and updating the item-count assertions.

The source photos show 85 items. Five shakes have no displayed price. Before bulk printing, check the handwritten Veg Soup (₹100), Veg Noodles (₹170), Mixed Hakka Noodles (₹260) and the ingredients of Mixed Hakka Noodles with the restaurant. The share link is public. Search indexing is discouraged during owner review through a robots meta tag.

## Guest experience

Guests can search, switch themes, filter dishes, explore a rotatable illustrated momo steamer, see suggested pairings and show their selections to a server. Quantities and theme are saved on that device. Clear My table before handing a shared device to another guest. Prices missing from the paper menu stay outside the subtotal. The 3D view is an illustration and does not measure portions. Allergens and ingredient lists require confirmation with staff. The Share menu control always uses the public root URL and never includes a table selection.

The local WebP files contain illustrated landscapes and a nine-dish illustration sheet. Fonts and OFL notices are included in `dist/`. Source restaurant photographs and account credentials are excluded.

## Building the exports

The website and PDFs are ready to deploy. To rebuild exports, install Python 3.11+, Node.js 20+, Make, ImageMagick and Poppler utilities. From this directory, run the following commands in a Python virtual environment.

```sh
python3 -m pip install -r requirements.txt
make exports
make verify
```

This refreshes both A4 menu PDFs and the QR image under `dist/`. The A6 table card and a standalone offline HTML edition are produced under `build/`. The compact five-file guest bundle and the individual attachment files are regenerated in `dist/save/`. If sizes change significantly, refresh the size labels in `dist/downloads.html`. The offline edition embeds images, fonts, styles and scripts. Its share control still points to the public website. Use the plain PNG as supplied, including its white border. Print the card at actual size and scan a physical proof.

For an independent read of the actual QR PNG and the rasterised A6 PDF on Linux, install the ZXing-C runtime with `libZXing.so.3`, install PyMuPDF, then run `make scan`. Optional browser tests use Playwright with Chromium.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
make smoke
```

## Publishing

The production project is `hotel-mudita` on Cloudflare Pages. The initial release was published by direct upload to `main`. To publish a later version, run the checks above and deploy only the contents of `dist/` from an authenticated Cloudflare session.

```sh
npx wrangler pages deploy dist --project-name hotel-mudita --branch main
```

Keep the same project and public hostname to keep printed QR codes working. If the destination has to change, update `tools/qr.py`, `tools/scan.py`, `tools/smoke.cjs` and the Open Graph tags in `dist/index.html`. Rebuild all exports and replace printed codes or keep the old URL serving a redirect.
