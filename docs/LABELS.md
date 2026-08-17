# Label design

Printed labels copy BridalLive’s default Avery 5160 layout (see the store’s `LABEL EXAMPLE.pdf`).

Each sticker is **2.625" wide × 1" tall**, Helvetica 8pt, 12pt line spacing, no border.

## Fields on the sticker

```
Vendor Item Name                         [barcode]
Item Name                                  item #
Dept Code        Vendor Code
Color
Size             $price
```

Price is the sale price when it is greater than zero, otherwise retail. It prints as `$998.99`. The barcode encodes the Item #, with that number centered under the bars.

## Spreadsheet scan

The parser finds the header row by exact column names, then maps only those names:

| Spreadsheet column | Label field |
| --- | --- |
| Vendor Item Name | Line 1 |
| Item Name | Line 2 |
| Dept Code | Line 3 left |
| Vendor Code | Line 3 right |
| Color | Line 4 |
| Size | Line 5 left |
| Sale Price / Retail Price | Line 5 right |
| Item # (or Barcode) | Barcode and number under bars |
| O/H Qty | Copies, when that option is on |

`Item Number` is used only if there is no `Item #` / `Barcode` column. `Accent Color`, `In Stock`, and cost columns are ignored.

## Avery 5160 sheet (portrait)

Geometry matches BridalLive’s PDF (and measured 5160 stock), not Word’s rounded 0.1875" / 2.75" figures.

| Property | Value |
| --- | --- |
| Page | 8.5" × 11" (612 × 792 pt) |
| Grid | 3 columns × 10 rows |
| Label | 2.625" × 1" |
| Top / bottom margin | 0.5" |
| Left / right margin | 0.15625" (11.25 pt) |
| Horizontal pitch | 2.78125" |
| Vertical pitch | 1" (labels touch) |

Printing fills left to right, top to bottom. Print at **100% scale**. Do not use Fit to page.
