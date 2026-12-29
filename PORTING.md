# Bristol (بريستول) store design: Salla porting guide

This folder is a working, clickable prototype of the Bristol store in plain HTML, CSS and JS. It's Arabic-first and RTL, and it uses no frameworks or dependencies. It's built so you can move it into a **Salla Twilight theme** (a fork of Salla's official starter theme, [theme-raed](https://github.com/SallaApp/theme-raed)) page by page.

## 1. Preview

Open `index.html` in a browser. To make page links and the cart behave exactly like a real store, run a local server instead:

```bash
cd store-design
python3 -m http.server 8000   # then open http://localhost:8000
```

The cart and wishlist are saved in `localStorage`. On their first visit, the cart and wishlist pages fill themselves with demo items. To try the coupon, enter **BRISTOL10**.

## 2. Files

| Path | What it is |
|---|---|
| `index.html` | Home page |
| `category.html` | Category and product listing (`?cat=bags|boxes|paper|print|labels`, `?q=` search) |
| `product.html` | Product page (`?id=custom-bag`, …): quantity tiers, print finish, color, logo upload with live preview |
| `cart.html` | Cart page: free-shipping bar, gift wrap, coupon |
| `wishlist.html` | Wishlist |
| `account.html` | Customer area: orders with an animated timeline, profile, saved logos |
| `about.html` | About and FAQ (a Salla "page") |
| `thank-you.html` | Order confirmation |
| `assets/css/breistol.css` | The whole design system, organized in numbered sections |
| `assets/js/breistol.js` | Shared interactions: loader, page transitions, header, drawer, reveals, tilt, fly-to-cart |
| `assets/js/data.js` | **Demo** catalog and prices (Salla provides the real data) |
| `assets/img/` | Product photos resized to 1000px, plus `logo-mark.svg` (the calligraphy as a vector, traced from `logo-mark.png`) and `pay/` (payment method logos) |
| `src/` + `tools/build.py` | Source pages and the shared head, header and footer. Run `python3 tools/build.py src .` to rebuild the HTML. |

## 3. Design tokens

All tokens live at the top of `breistol.css` (`:root`).

- **Maroon `#5D2121`**: sampled from the logo. Used for primary actions, the header disc and the footer.
- **Kraft `#F3E9D9`** + a repeating "BRISTOL" stamp: the backdrop from your product photos, reused as section backgrounds (`.kraft`, `.kraft--drift` animates it).
- **Beige `#DFCBA9`** (`--beige`): accents and the hand-drawn underline. Section backgrounds use the lighter `--kraft` `#F3E9D9`.
- Fonts: **El Messiri** (headings) and **IBM Plex Sans Arabic** (body), both from Google Fonts.
- Layout uses logical properties (`inset-inline`, `margin-inline`), so it works in RTL and in an English (LTR) version of the store.
- Every animation is turned off under `prefers-reduced-motion`.

To follow the colors the merchant sets in the Salla dashboard, map `--maroon` to Salla's variable in `master.twig`:

```twig
<style>:root{ --maroon: {{ theme.color.primary }}; }</style>
```

## 4. Page → Salla Twilight file mapping

| Prototype | Twilight file | Salla components and data to use |
|---|---|---|
| Loader, curtain, progress bar, header, cart drawer | `src/views/layouts/master.twig`, `components/header/header.twig` | `store.logo`, `<salla-search>`, `<salla-user-menu>`, cart count from `salla.cart.event.onUpdated` |
| Footer | `components/footer/footer.twig` | `<salla-social>`, `<salla-contacts>`, `store.settings.tax.number` |
| `index.html` | `pages/index.twig` + custom home components in `components/home/*.twig` registered in `twilight.json` | Each home section (hero, ribbons, categories, featured, process, showcase, gallery, features, testimonials, CTA) can become a component, so the merchant can reorder it from the theme editor. Featured grid: `<salla-products-list source="selected" …>` or `<salla-products-slider>` |
| `category.html` | `pages/product/index.twig` | `<salla-breadcrumb>`, `<salla-products-list source="categories" source-value="{{ category.id }}">`. Keep the pill and filter styling and feed it Salla's categories. |
| `product.html` | `pages/product/single.twig` (+ `pages/partials/product/options.twig`) | `<salla-product-options>` (build tiers, finish, color and **file upload** as product options in the dashboard), `<salla-quantity-input>`, `<salla-add-product-button>`, `<salla-reviews>`/`<salla-comments>`, `salla.product.event.onPriceUpdated` → run the `.roll` price animation |
| `cart.html` | `pages/cart.twig` | `cart.items`, `<salla-quantity-input cart-item-id=…>`, `cart.free_shipping_bar` → the `--w` width of `.ship-bar`, `<salla-gifting>`, the built-in coupon form, `salla.cart.submit()` for checkout |
| `wishlist.html` | `pages/customer/wishlist.twig` | `salla.wishlist.toggle(id)`, `salla.wishlist.event.onRemoved` → `.pcard.is-out` animation |
| `account.html` | `layouts/customer.twig`, `pages/customer/orders/index.twig`, `orders/single.twig`, `profile.twig` | `<salla-orders>` (restyle it), the order status → timeline `--done` value |
| `about.html` | `pages/page-single.twig` | `page.title`, `page.content` |
| `thank-you.html` | `pages/thank-you.twig` | `order.id`, `order.total`. Keep the check-ring, receipt and confetti. |

Checkout itself is hosted by Salla, so themes can't redesign it. The design stops at the cart and resumes on the thank-you page.

## 5. Moving the JS

In `breistol.js`, only the `Cart` and `Wish` objects talk to storage. Replace them with Salla's SDK and keep everything else:

```js
// add to cart (product page / quick add)
salla.cart.addItem({ id: productId, quantity, options }).then(() => flyToCart(mediaEl, img));
// wishlist heart
salla.wishlist.toggle(productId);
// badge bump + drawer refresh
salla.cart.event.onItemAdded(() => updateBadges());
salla.cart.event.onUpdated((cart) => renderDrawer(cart));
```

Reveals (`data-reveal="up|fade|zoom|tilt|unwrap|side"`), split headings (`data-split`), tilt (`data-tilt`), magnetic buttons (`data-magnetic`), parallax (`data-parallax`) and counters (`data-count`) are plain HTML attributes. They work unchanged inside Twig templates.

Put `breistol.css` in `src/assets/styles/` and import it at the end of `app.scss`. Put `breistol.js` in `src/assets/js/` and import it from `app.js`.

## 6. Before going live, replace the placeholders

The pages carry no "sample" labels, so this list is the only record of what is made up. Replace every line with the store's real data, or remove it, before customers see the store.

| Placeholder | Current value | Where |
|---|---|---|
| Home page numbers | 1,200+ brands (made up). 13 products and 5 categories are counted from `data.js`, so update them when the catalog changes | `src/index.html`, hero |
| About page numbers | All the counters | `src/about.html`, top |
| Testimonials | Four invented quotes with star ratings | `src/index.html`, testimonials. Use Salla's reviews |
| Product ratings and review counts | e.g. 4.9 and 128 | `assets/js/data.js` |
| Prices, old prices, finish add-ons | All of them | `assets/js/data.js` |
| Quantity tiers and discounts | 100 / 250 / 500 / 1000, up to 25% off | `assets/js/data.js`, and the top bar in `src/partials/header.html` |
| Minimum order | 100 pieces. Some products have a lower one | "أضف 100 حبة" button (`breistol.js`), `src/product.html`, `src/about.html` |
| Custom quote threshold | Above 5,000 pieces | `src/category.html` |
| Product badges | الأكثر طلبًا, جديد, للمخابز | `assets/js/data.js` |
| Best sellers | custom-bag, custom-box, cubcake-box, fabric-label | `src/index.html`, featured section |
| Delivery time | 7 to 10 working days | `src/product.html`, `src/about.html` |
| Paper weight and other specs | 250 to 350 g | `src/product.html` |
| Riyal symbol | Official symbol (`assets/img/riyal.svg`, the shape published by the Saudi Central Bank, taken from the Wikimedia Commons copy). It always goes to the left of the number with a space. Prices come from `money()` in `breistol.js`, which returns markup, or use the same `.sar` markup by hand | `assets/js/breistol.js`, `src/cart.html`, `src/account.html` |
| Shipping | Free from 500 SAR, otherwise 35 SAR | `src/cart.html` |
| Gift wrap | 15 SAR | `src/cart.html` |
| Coupon | BRISTOL10 | `src/cart.html` |
| Customer account | Member since 2025, orders #10482 and #10317 | `src/account.html` |
| Order confirmation | Order #10512 | `src/thank-you.html` |
| Company details | Company شركة ورقة وشريط للتجارة (Paper & Ribbon Trading Co.), its type (limited liability), city of registration (Riyadh), address (100 Packaging St, Riyadh 12345), phone +966 50 000 0000, email info@bristol.example, commercial registration 1010000000 and VAT number 300000000000003. All made up, must be the real ones before the store opens. The official registration and VAT logos beside them must not go live until the real numbers are in, and only then link to the official pages | `src/partials/footer.html`, `src/en.json` |
| WhatsApp and social links | Empty links | footer and call-to-action buttons |

The photos show customers' brands (Noor, Khimar, Jumana and others). Make sure the store is allowed to show them as portfolio pieces.
