# Breistol (بريستول): store design

A clickable design prototype for the Breistol Salla store. It's Arabic (right-to-left) and English (left-to-right), with heavy animation.

- **Live preview:** https://osmanmoharram.github.io/breistol/
- Pages: `index.html` (home), `category.html`, `product.html`, `cart.html`, `wishlist.html`, `account.html`, `about.html`, `thank-you.html`
- To edit a page, change it in `src/` and rebuild with `python3 tools/build.py src .`
- The English store in `en/` is generated: the Arabic pages are the source and the English texts are in `src/en.json`. The build stops if an Arabic text has no English one. Rebuild after editing `assets/js/` too.
- To move the design into a Salla Twilight theme, follow **[PORTING.md](PORTING.md)**.

Prices, figures and reviews in the prototype are placeholders.
