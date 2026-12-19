# Breistol (بريستول) store design: Salla porting guide

This folder is a working, clickable prototype of the Breistol store in plain HTML, CSS and JS. It's Arabic-first and RTL, and it uses no frameworks or dependencies. It's built so you can move it into a **Salla Twilight theme** (a fork of Salla's official starter theme, [theme-raed](https://github.com/SallaApp/theme-raed)) page by page.

## 1. Preview

Open `index.html` in a browser. To make page links and the cart behave exactly like a real store, run a local server instead:

```bash
cd store-design
python3 -m http.server 8000   # then open http://localhost:8000
```

The cart and wishlist are saved in `localStorage`. On their first visit, the cart and wishlist pages fill themselves with demo items. To try the coupon, enter **BREISTOL10**.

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
| `assets/img/` | Product photos resized to 1000px, plus `logo-mark.png` (the calligraphy cut out on a transparent background) |
| `src/` + `tools/build.py` | Source pages and the shared head, header and footer. Run `python3 tools/build.py src .` to rebuild the HTML. |

## 3. Design tokens

All tokens live at the top of `breistol.css` (`:root`).

- **Maroon `#5D2121`**: sampled from the logo. Used for primary actions, the header disc and the footer.
- **Kraft `#C49A6C`** + a repeating "BRISTOL" stamp: the backdrop from your product photos, reused as section backgrounds (`.kraft`, `.kraft--drift` animates it).
- **Gold `#C9A04B`**: foil accents, the hand-drawn underline and stickers.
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

- **Prices, tiers and finish add-ons** in `data.js` are made up. Set the real ones as Salla product options.
- The **hero numbers** (1,200+ brands, 350K pieces) and the **testimonials** are sample text. Use real figures, or remove them, and use Salla's reviews.
- **Delivery time** (7–10 working days), **free-shipping threshold** (500 SAR), **gift wrap** (15 SAR) and the **coupon** are placeholders.
- The WhatsApp links (`https://wa.me/`) and social links need the store's real accounts.
- The photos show customers' brands (Noor, Khimar, Jumana and others). Make sure you're allowed to show them as portfolio pieces.
