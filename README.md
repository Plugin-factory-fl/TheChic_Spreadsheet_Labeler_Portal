# The Chic Boutique Spreadsheet Labeler

A two-page web app for The Chic Boutique: upload a BridalLive inventory spreadsheet, choose where printing starts and ends on an Avery 5160 sheet, and print product labels.

Live site (GitHub Pages):
[https://plugin-factory-fl.github.io/TheChic_Spreadsheet_Labeler_Portal/](https://plugin-factory-fl.github.io/TheChic_Spreadsheet_Labeler_Portal/)

## Use the tool

1. Open the site and drop in a `.xlsx` or `.csv` export (or click to upload).
2. On the print page, click **Begin** then the first empty label on a partially used sheet. Click **End** then the last label to fill on that sheet.
3. Uncheck any rows you do not want. By default, on-hand quantity (`O/H Qty`) controls how many copies of each label print.
4. Choose **Print selected labels (PDF)**. In the print dialog, set scale to **100%** — do not use Fit to page.

A sample file is included at [`public/sample-inventory.csv`](public/sample-inventory.csv).

## Spreadsheet columns

The parser looks at the first rows, finds the header line, and maps columns by name. Extra columns are ignored. The BridalLive “WP Lookup” export works as-is; **bold** fields from the boutique’s sample sheet are the ones printed:

| Spreadsheet column | On the label |
| --- | --- |
| Item Name | Top line |
| Dept Code | Line 2 left |
| Vendor Code | Line 2, tabbed |
| Color | Line 3 |
| Size | Line 4 left |
| Sale Price | `$1,199.99` |
| Retail Price | `orig:$1,499.99` when it differs from sale |
| Item # / barcode | Barcode on the right |
| O/H Qty | Copies per row (optional) |

See [docs/LABELS.md](docs/LABELS.md) for the Avery geometry and BridalLive field layout.

## GitHub Pages

This repo is set up to publish with **GitHub Actions**, not the classic `/docs` or branch-root Jekyll source.

1. In the GitHub repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main` (or run **Actions → Deploy GitHub Pages → Run workflow**).
3. The workflow in [`.github/workflows/deploy-github-pages.yml`](.github/workflows/deploy-github-pages.yml) builds the Vite app and deploys the `dist/` artifact.

Full enablement notes, URL, and troubleshooting: [docs/GITHUB_PAGES.md](docs/GITHUB_PAGES.md).

## Local development

```bash
npm install
npm run dev
```

Production build (same command GitHub Actions runs):

```bash
npm run build
npm run preview
```

Requires Node 20+.

## Design reference

Printed labels match BridalLive’s default product tag: item name, department, vendor, color, size, sale price, `orig:` retail, and a barcode on the right. Sheet geometry is Avery 5160 on US Letter. Spreadsheet parsing uses the boutique’s BridalLive inventory export.
