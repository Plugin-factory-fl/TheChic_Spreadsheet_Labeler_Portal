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
| Vendor Item Name | Line 1 |
| Item Name | Line 2 |
| Dept Code | Line 3 left |
| Vendor Code | Line 3 right |
| Color | Line 4 |
| Size | Line 5 left |
| Sale Price (else Retail Price) | Line 5 right, as `$998.99` |
| Item # / barcode | Barcode and number under the bars |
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

Printed labels match BridalLive’s default Avery 5160 PDF (Helvetica 8pt, five text lines, barcode on the right, no border). Sheet geometry follows that PDF: 0.5" top, 0.15625" left, 2.78125" horizontal pitch. Spreadsheet parsing still uses the boutique’s BridalLive inventory export.
