# ByteMart — setup

A computer-hardware store built on the original Outfique codebase. The
schema and servlet stack are the same; the catalogue, design system and
page structure are not.

## 1. Database

Back up first — the reseed deletes the clothing catalogue.

    mysqldump -u root -p outfique > outfique-backup.sql

Then run the reseed. It creates the new tables, clears the old product
and lookup rows, and inserts 36 computer products with 198 specification
rows. It leaves `user` and `admin` alone, so your accounts survive.

    mysql -u root -p outfique < bytemart_catalogue.sql

Edit the `USE outfique;` line at the top if your schema has another name.

> Products are attached to the lowest-numbered row in `user`. If that
> table is empty, create an account through the sign-up page first, then
> run the file.

## 2. NetBeans

* Open the project, then check `src/java/hibernate.cfg.xml` for your own
  MySQL URL, user and password.
* Confirm the libraries resolve: Hibernate 4.3, Gson, MySQL Connector/J.
* The project still builds to `Outfique.war`. To rename it, change
  `dist.war.name` in `nbproject/project.properties` and the context root
  in `web/WEB-INF/glassfish-web.xml`.
* Clean and Build, then Run on GlassFish.

## 3. Product images

The storefront looks for, per product id:

    web/product-images/<id>/Front View.png
    web/product-images/<id>/Back View.png
    web/product-images/<id>/Side View.png

The reseeded products have no images yet — listings fall back to a neutral
placeholder until you add them, either by dropping folders in or by adding
products through the staff panel, which saves the three uploads itself.

## 4. Status ids matter

`LoadNewArrivals` and `SearchProducts` only return products whose
`status_id` is **2**. The reseed inserts statuses in the order
Draft, Published, Out of Stock, Discontinued, so Published lands on 2.
If you reseed statuses by hand, keep that order.

## What changed from Outfique

### New tables
| Table | Purpose |
|---|---|
| `specification` | key/value spec rows per product — a new spec is a row, never a schema change |
| `review` | customer ratings and comments |
| `wishlist` | saved products per customer |
| `address` | delivery addresses per customer |
| `orders` | one order per checkout, with status and payment state |
| `order_item` | line items, price captured at time of sale |

`product` also gains a `qualty_id` column, linking the existing but
previously unused `qualty` table as the cosmetic condition grade.

### Reused tables, new meaning
* `size` now holds the hardware configuration — "16GB / 1TB", "27 inch",
  "12GB VRAM". The UI labels it Configuration.
* `qualty` is now the A/B/C grade for open-box and refurbished stock.

### New servlets
`LoadCatalogueStats`, `LoadRecentReviews`, `AddReview`, `ToggleWishlist`,
`LoadWishlist`, `LoadAddresses`, `AddAddress`, `PlaceOrder`, `LoadOrders`,
`AdminOrders`.

### Rewritten servlets
* `SearchProducts` — was POST-only with no category filter, no text
  search, no sorting and no paging. Now GET with all of those.
* `LoadSingleProduct` — also returns the specification, reviews with an
  average, and related products from the same category.
* `SaveProduct` — accepts repeating `specKey`/`specValue` pairs and saves
  them in the same transaction as the product.

### New pages
`checkout.html`, `order-confirmation.html`, `compare.html`, `about.html`,
`contact.html`, `faq.html`, `shipping-returns.html`, `privacy.html`,
`terms.html`, `404.html`.

### Superseded files
Scripts and stylesheets the new pages no longer load were moved to
`web/_unused-from-outfique/` rather than deleted, so nothing is lost if
you want to refer back to them.
