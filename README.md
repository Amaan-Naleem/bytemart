<div align="center">

# ByteMart

**A computer hardware store built on Java Servlets, Hibernate and MySQL**

Laptops, desktops, monitors, components and peripherals. Every listing shows the full spec sheet, the condition grade and a live stock count.

![Java](https://img.shields.io/badge/Java-Servlets-ED8B00?logo=openjdk&logoColor=white)
![Hibernate](https://img.shields.io/badge/Hibernate-4.3-59666C?logo=hibernate&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white)
![GlassFish](https://img.shields.io/badge/Server-GlassFish-0D1324)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![NetBeans](https://img.shields.io/badge/IDE-NetBeans-1B6AC6?logo=apachenetbeanside&logoColor=white)

<br/>

<img src="docs/screenshots/banner.png" alt="ByteMart storefront on desktop and mobile" width="100%"/>

</div>

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Database](#database)
- [Getting started](#getting-started)
- [API reference](#api-reference)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Features

### Storefront

- **Catalogue with real filters.** Search by name, brand or model. Filter by category, brand, model, configuration, condition, colour and price range. Sort and page the results, all on the server.
- **Spec-first product pages.** Each product has key/value specification rows, Front, Back and Side photos, related products from the same category, and reviews with an average star rating.
- **Condition grading.** Stock is labelled Brand New, Open Box or Refurbished, and pre-owned units also get an A/B/C cosmetic grade.
- **Live stock badges.** Products show "In stock", "Only N left" or "Sold out" based on the stored quantity.
- **Guest cart.** Guests can fill a cart without an account. It's kept in the session and merged into the account cart when they sign in.
- **Wishlist.** Save products from any card with one click.
- **Checkout.** Saved delivery addresses with a default, a choice of Cash on Delivery, bank transfer or card, free delivery over Rs. 50,000, and an order confirmation page.
- **My account.** Order history with status, wishlist, saved addresses and profile details.
- **Light and dark themes.** The site follows the system setting until the user picks one, then remembers the choice.
- **Responsive.** Works from a 390 px phone up to a wide desktop.

### Accounts and security

- Email verification codes sent over Gmail SMTP, with expiry
- Passwords hashed with **PBKDF2-HMAC-SHA256** (120,000 iterations, random salt). Old plaintext passwords are upgraded to a hash on the next successful sign-in.
- Servlet filters keep signed-in users off the sign-in and sign-up pages

### Staff panel

- Dashboard: products listed, orders placed, orders waiting, customers, revenue and low-stock count
- Add products with up to three photos and any number of specification rows, saved in one transaction
- Order desk: move orders through `Pending → Processing → Shipped → Delivered` or `Cancelled`
- Customer list with order count and total spend

---

## Screenshots

### Home

<img src="docs/screenshots/home-hero.png" alt="Home page" width="100%"/>

<details>
<summary><b>View the full home page</b></summary>
<br/>
<img src="docs/screenshots/home-full.jpg" alt="Full home page" width="100%"/>
</details>

### Catalogue and product page

| Catalogue | Product details |
|:-:|:-:|
| <img src="docs/screenshots/catalogue.png" alt="Catalogue with filters"/> | <img src="docs/screenshots/product-details.png" alt="Product details"/> |

### Cart, checkout and confirmation

| Cart | Checkout |
|:-:|:-:|
| <img src="docs/screenshots/cart.png" alt="Cart"/> | <img src="docs/screenshots/checkout.png" alt="Checkout"/> |
| **Order confirmed** | **My account** |
| <img src="docs/screenshots/order-confirmation.png" alt="Order confirmation"/> | <img src="docs/screenshots/my-account.png" alt="My account"/> |

### Dark theme

| Home | Product |
|:-:|:-:|
| <img src="docs/screenshots/home-dark.png" alt="Home in dark theme"/> | <img src="docs/screenshots/product-dark.png" alt="Product in dark theme"/> |

### Mobile

<p align="center">
  <img src="docs/screenshots/mobile-home.png" alt="Mobile home" width="30%"/>
  &nbsp;
  <img src="docs/screenshots/mobile-catalogue.png" alt="Mobile catalogue" width="30%"/>
  &nbsp;
  <img src="docs/screenshots/mobile-product.png" alt="Mobile product" width="30%"/>
</p>

### Sign in and staff panel

| Customer sign in | Staff sign in |
|:-:|:-:|
| <img src="docs/screenshots/sign-in.png" alt="Sign in"/> | <img src="docs/screenshots/admin-sign-in.png" alt="Staff sign in"/> |

<img src="docs/screenshots/admin.png" alt="Staff dashboard" width="100%"/>

---

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Java EE Servlets (`@WebServlet`, `@WebFilter`) |
| ORM | Hibernate 4.3 (annotations, Criteria API) with a c3p0 connection pool |
| Database | MySQL 8 (Connector/J 8.4) |
| JSON | Gson 2.11 |
| Mail | JavaMail 1.6 over Gmail SMTP |
| Frontend | HTML5, CSS3 (custom design tokens, no framework), vanilla JavaScript using `fetch` |
| Server | GlassFish |
| Build | NetBeans / Apache Ant |

---

## Architecture

```
 Browser (HTML + CSS + vanilla JS)
        │   fetch() → JSON
        ▼
 ┌──────────────────────────────┐
 │  Servlet filters             │  SessionFilter, SignInFilter
 ├──────────────────────────────┤
 │  Controllers (servlets)      │  controller/*
 ├──────────────────────────────┤
 │  Hibernate entities          │  hibernate/*
 ├──────────────────────────────┤
 │  Helpers                     │  PasswordUtil, Mail, ProductImages, Util
 └──────────────────────────────┘
        │
        ▼
     MySQL
```

The pages are static HTML. They load all their data from servlets that return JSON, so the frontend and the backend stay separate.

---

## Project structure

```
bytemart/
├── src/java/
│   ├── controller/          # Servlets: catalogue, cart, wishlist, checkout, orders, auth, admin
│   ├── hibernate/           # Entities: Product, Specification, Review, Orders, OrderItem, Cart, ...
│   ├── model/               # PasswordUtil, Mail, VerificationMail, filters, image helpers
│   └── hibernate.cfg.xml
├── web/
│   ├── *.html               # Storefront, account, checkout, staff panel and info pages
│   ├── assets/
│   │   ├── Font End/css/    # Design system (core.css) and per-page styles
│   │   ├── Font End/js/     # Page controllers
│   │   └── Back End/        # Auth and data-loading scripts
│   ├── product-images/<id>/ # Front View.png, Back View.png, Side View.png
│   └── WEB-INF/
├── bytemart_catalogue.sql   # Seeds 36 products, 9 categories, 14 brands and 198 spec rows
├── SETUP.md                 # Detailed setup and migration notes
└── build.xml
```

---

## Database

| Table | Purpose |
|---|---|
| `product` | Name, price, stock quantity, and links to brand, model, category, colour, condition, configuration, grade and status |
| `specification` | Key/value spec rows for each product. Adding a new spec means adding a row, not changing the schema |
| `category` · `brand` · `model` · `color` | Catalogue lookups |
| `condition` · `qualty` | Brand New / Open Box / Refurbished, plus the A/B/C cosmetic grade |
| `size` | Hardware configuration, for example `16GB / 1TB`, `27 inch` or `12GB VRAM` |
| `status` | Draft, **Published**, Out of Stock, Discontinued |
| `user` · `admin` | Customer and staff accounts |
| `cart` · `wishlist` · `address` | Data each customer saves |
| `orders` · `order_item` | One order per checkout. Each line stores the price at the time of sale |
| `review` | Star ratings and comments |

> **Note:** The storefront only lists products whose `status_id` is **2** (Published). The seed script inserts the statuses in the order that makes this true.

---

## Getting started

### Prerequisites

- JDK 8 or newer
- NetBeans with GlassFish
- MySQL 8

### 1. Clone

```bash
git clone https://github.com/Amaan-Naleem/bytemart.git
cd bytemart
```

### 2. Create the database

Creates the `bytemart` database, every table and 38 products:

```bash
mysql -u root -p < deploy/bytemart_hosted.sql
```

### 3. Configure

Copy `src/java/local.properties.example` to `src/java/local.properties` and fill in your MySQL and Gmail details. The file is git-ignored. On a server, set the same names as environment variables instead.

| Setting | Purpose |
|---|---|
| `BYTEMART_DB_URL`, `BYTEMART_DB_USER`, `BYTEMART_DB_PASSWORD` | Database connection |
| `MAIL_EMAIL`, `MAIL_PASSWORD` | Gmail address and [app password](https://support.google.com/accounts/answer/185833) for verification codes |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Creates the staff account when the app starts (stored hashed) |
| `DEMO_MODE` | `true` adds shared demo accounts with a read-only staff panel |

### 4. Run

Open the project in NetBeans, then **Clean and Build** and **Run** it on GlassFish. Staff sign in at `/admin-signin.html`.

### 5. Product images

Add images to `web/product-images/<productId>/` as `Front View.png`, `Back View.png` and `Side View.png`, or upload them from the staff panel. Products without photos use illustrations.

### 6. Docker

```bash
docker build -t bytemart .
docker run -p 8080:8080 --env-file .env bytemart
```

See [`SETUP.md`](SETUP.md) for the full migration notes.

---

## API reference

All endpoints return JSON shaped like `{ "status": true|false, "message": "...", ... }`.

| Endpoint | Method | Description |
|---|---|---|
| `SignUp` · `SignIn` · `SignOut` · `verifyAccount` | POST | Customer authentication |
| `LoadNewArrivals` | GET | The 8 newest published products |
| `SearchProducts` | GET | `q`, `category`, `brand`, `model`, `size`, `color`, `condition`, `minPrice`, `maxPrice`, `sort`, `page`, `pageSize` |
| `LoadSingleProduct?id=` | GET | Product, specifications, reviews with average, related products |
| `LoadData` | GET | Lookup lists for filters and the staff form |
| `LoadCatalogueStats` | GET | Product count per category, brand list, catalogue size |
| `LoadRecentReviews` · `AddReview` | GET · POST | Reviews |
| `AddToCart` · `UpdateCartQty` · `RemoveFromCart` · `LoadCartItems` | GET | Cart (session cart for guests, database cart for signed-in users) |
| `ToggleWishlist` · `LoadWishlist` | GET | Wishlist |
| `LoadAddresses` · `AddAddress` | GET · POST | Delivery addresses |
| `PlaceOrder` · `LoadOrders` | POST · GET | Checkout and order history |
| `MyAccount` | GET | Profile |
| `ProductImage?id=&view=` | GET | Product photo (`front`, `back` or `side`) |
| `AdminSignin` | POST | Staff authentication |
| `SaveProduct` | POST | Create a product with photos and specification rows (multipart) |
| `AdminOrders` | GET · POST | `view=stats`, `view=customers`, all orders, status updates |

---

## Roadmap

- [x] Catalogue with server-side search, filters, sort and paging
- [x] Specification sheets, reviews and related products
- [x] Guest cart that merges on sign-in
- [x] Wishlist, saved addresses and checkout
- [x] Staff dashboard, product entry and order desk
- [x] PBKDF2 password hashing and email verification
- [x] Dark theme and responsive layout
- [ ] Side-by-side product comparison page
- [ ] Online card payments through a payment gateway
- [ ] Editing and deleting products in the staff panel
- [ ] Order status emails

---

## Author

**Amaan Naleem**
Software Engineering undergraduate, Birmingham City University (via Java Institute)

[![GitHub](https://img.shields.io/badge/GitHub-Amaan--Naleem-181717?logo=github)](https://github.com/Amaan-Naleem)

<div align="center">
<sub>Academic project. The prices, products and reviews shown are sample data.</sub>
</div>
