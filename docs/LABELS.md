# Label design

Printed labels use Avery 5160 geometry on US Letter, portrait. Each sticker is **2.625" wide × 1" tall**.

## Spreadsheet scan

The parser finds the header row by exact column names, then maps only those names:

| Spreadsheet column | Label field |
| --- | --- |
| Item # (or Barcode) | Barcode and `Item #` |
| Vendor Code | Top left |
| Dept Code | Top left |
| Description / Long Description | Available colors (top left) |
| Color | Boxed color (this item) |
| Size | Boxed size (this item) |
| Retail Price | Struck-through original, only if it differs from sale |
| Sale Price | Large price |
| O/H Qty | Copies, when that option is on |

`Item Number` is used only if there is no `Item #` / `Barcode` column. `Accent Color`, `In Stock`, and cost columns are ignored.

## Avery 5160 sheet (portrait)

| Property | Value |
| --- | --- |
| Page | 8.5" × 11" |
| Grid | 3 columns × 10 rows |
| Label | 2.625" × 1" |
| Top / bottom margin | 0.5" |
| Left / right margin | 0.1875" |
| Horizontal pitch | 2.75" (1/8" gap) |
| Vertical pitch | 1" (labels touch) |

Printing fills left to right, top to bottom. Print at **100% scale**.
