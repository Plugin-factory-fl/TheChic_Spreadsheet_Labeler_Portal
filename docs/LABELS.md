# Label design

Printed labels match the **Labels** experience in BridalLive Helper: Avery 5160 geometry, a 3×10 sheet grid, PDF preview, and print at 100% scale.

Field placement follows the boutique’s BridalLive product tag plus the helper’s stock Avery layout.

## Avery 5160 sheet

| Property | Value |
| --- | --- |
| Label size | 2.625" × 1" |
| Sheet | 8.5" × 11" US Letter |
| Grid | 3 columns × 10 rows |
| Top margin | 0.5" |
| Left margin | 0.1875" (3/16") |
| Vertical pitch | 1" |
| Horizontal pitch | 2.75" |

Compatible product numbers: 5160, 8160, 5260, 8460.

## Grid: begin and end

Staff click **Begin** on the first empty label on a partially used sheet, then **End** on the last label to fill on that sheet. Labels fill left to right, top to bottom.

If more labels are selected than slots in that range, leftover labels continue on the next page starting at row 1, column 1.

## Layout on each label

```
variants (from Description)          [ size ]
vendor · dept                        [ color ]
orig retail (struck through)         barcode
sale price                           Item # 12345
```

BridalLive tag fields used:

- Vendor Code
- Department Code
- Item Name
- Sale Price
- Retail Price (`orig:`)
- Color
- Size
- Item # (barcode value)

## Source of the print flow

Ported from `BridalLiveHelper_CE SOURCE CODE/src/labels/` (`templates.ts`, `layout.ts`, `barcode.ts`, `draw-label.ts`, `pdf.ts`) and the Labels panel grid in `src/panel/views/labels.ts`.
