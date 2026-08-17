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
| Item # / barcode | Barcode and `Item #` |
| Vendor Code | Small meta line |
| Dept Code | Small meta line |
| Item Name | Small meta line (if different from item #) |
| Description / Long Description | Color variants (top left) |
| Color, Size | Boxed size / color |
| Retail Price | Struck-through original price |
| Sale Price | Sale price |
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

Label drawing, Avery 5160 geometry, the 3×10 start grid, and the print-PDF flow follow the **Labels** view in `BridalLiveHelper_CE SOURCE CODE` (the Chrome helper already used in the store). Spreadsheet fields follow the boutique’s BridalLive product tag: vendor code, department code, item name, sale price, original retail, color, size, and item barcode.
