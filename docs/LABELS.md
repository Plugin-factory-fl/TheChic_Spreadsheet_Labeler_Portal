# Label design

Printed labels copy BridalLive’s default product tag (the store’s physical Avery 5160 sticker and the Word field map).

Each sticker is **2.625" wide × 1" tall**, Helvetica 8pt, no border.

## Fields on the sticker

```
Item Name                                    [barcode]
Dept Code        Vendor Code
Color
Size             $sale
                 orig:$retail
```

| Spreadsheet column | On the tag |
| --- | --- |
| Item Name | Top line |
| Dept Code | Line 2 left |
| Vendor Code | Line 2, tabbed |
| Color | Line 3 |
| Size | Line 4 left |
| Sale Price | Line 4, tabbed (`$1,199.99`) |
| Retail Price | Under the sale price as `orig:$1,499.99`, only when it differs from sale |
| Item # / Barcode | Barcode on the right (no number under the bars) |
| O/H Qty | Copies, when that option is on |

`Item Number` is used only if there is no `Item #` / `Barcode` column. `Accent Color`, `In Stock`, and cost columns are ignored.

## Avery 5160 sheet (portrait)

| Property | Value |
| --- | --- |
| Page | 8.5" × 11" (612 × 792 pt) |
| Grid | 3 columns × 10 rows |
| Label | 2.625" × 1" |
| Top / bottom margin | 0.5" |
| Left / right margin | 0.1875" (13.5 pt) |
| Horizontal pitch | 2.75" (1/8" gap) |
| Vertical pitch | 1" (labels touch) |

Printing fills left to right, top to bottom. Print at **100% scale**. Do not use Fit to page.
