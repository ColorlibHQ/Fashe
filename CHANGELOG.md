# Changelog

## 2.2.2 — 2026-12-31

### Fixed
- Unit prices read "$12.00 per 100 ml". The spaces around the amount were missing.
- Star ratings: the filled part is worked out in an order that cannot round a whole rating down to zero.

## 2.2.1 — 2026-12-30

### Changed
- Quick add on product cards now works for products with colours and sizes. The card offers the
  sizes of the colour in its photo. Before, these products opened the product page instead.

## 2.2.0 — 2026-12-30

### Added
- Parallax switch for the slideshow, the hero and image with text: the photo moves slower than
  the page. It is plain CSS, so it adds no script, and it stays still for visitors who ask their
  device for less motion. Browsers without scroll-driven animations show an ordinary photo.

### Fixed
- Keyboard users can scroll the row of product photos on phones.

## 2.1.0 — 2026-12-30

### Read before updating
- **Customer accounts.** Shopify has deprecated legacy customer accounts, so this version no
  longer contains the old login, register, order and address pages. A store that still uses
  legacy accounts is moved to Shopify's current customer accounts when it publishes a theme
  without those pages. Customers then sign in with a code sent by email instead of a password.
- **New design.** Homepage, product page, header, footer and cards have new layouts. Add 2.1
  next to your live theme, set it up in the editor, then publish it.

### Added
- Sections: slideshow, video, questions and answers, testimonials, collection index, and
  local pickup availability.
- Size guide block for product pages, filled in from a simple table or a page. It appears only
  on products that have a size option.
- Gift cards: send to someone else, with a message and a delivery date. The gift card page now
  has a QR code, a copy button and Apple Wallet.
- Shop Pay Installments on the product page and in the cart, for stores that have it.
- Quick add for products with sizes: choose the size on the card without opening the product.
- Shopify's account menu in the header, and collection photos in mega menus.
- See-through header over a slideshow, hero or full-width video at the top of the homepage.
- A choice between an edge-to-edge product grid and a spaced one.
- Three complete styles, each with four colour schemes: Fashe, Fashe Soft and Fashe Night.
- Minimum, maximum and step quantities on product pages and in the cart, where a product has them.
- Shopify's standard storefront events, so apps and assistants can follow and update the cart.
- A page template for questions and answers.

### Changed
- New typography and colours. Every text and button colour in the three styles meets WCAG AA.
- Filters are in a drawer on every screen size, show the number of matching products, and are
  announced to screen readers.
- Changing a variant updates price, stock, instalments and pickup without reloading the page.

### Removed
- Legacy customer account templates and sections (see above).
- 134 shop texts that nothing used.

## 2.0.3 — 2026-12-30

### Fixed
- The header was squashed to the left of the page with a blank band under it. Its section
  class had the same name as a layout class.
- The sticky header did not stay on screen while scrolling.
- Mega menus opened partly off the left edge of the screen.
- The category grid used its phone column count on desktop.
- Product page controls had no space between them.
- Product pages said "Taxes included" in every store. The note now follows the store's tax
  settings.
- Asking for more than is in stock failed silently in the cart. It now shows Shopify's
  message and restores the real quantity.
- After one filter was used on a collection page, sorting and further filters did
  nothing, and the tags for removing a filter did not appear.
- The search button sat outside its field on the search page.
- The password page showed the full store header, menu and cart.

## 2.0.1 — 2026-09-09

### Fixed
- `[hidden]` was overridden by component `display` rules, so hidden form messages and the
  buy-button error box rendered permanently.
- Reveal-on-scroll could leave whole sections invisible when IntersectionObserver dropped
  entries during fast scrolling. A throttled scroll/resize sweep now backs it up.
- `.banner__content` never centred — `justify-items` places children, not the block.
- The desktop product gallery rendered as a peeking mobile carousel; it now stacks or
  grids from 990px up.
- A filter used inside a `form` tag argument in `localization-form.liquid`, which newer
  Shopify CLI versions reject as a syntax error.

## 2.0.0 — 2026-09-08

Complete rewrite. Nothing is shared with 1.x apart from the name and the general
fashion-storefront intent.

### Added
- Theme-blocks architecture (`blocks/`), matching the current Shopify theme generation.
- JSON templates for all 12 required templates plus 7 customer templates.
- Header and footer section groups.
- 4 editable colour schemes with a per-section colour scheme picker; 2 theme presets.
- Ajax cart drawer, quick add from product cards, and predictive search.
- Storefront filtering and sorting driven by Search & Discovery.
- Product page composed of rearrangeable blocks (title, price, variant picker,
  quantity, buy buttons, inventory, description, collapsible rows).
- Native swatch support from Shopify product option values.
- Product and BlogPosting JSON-LD.
- Shopify Markets country/currency and language selectors.
- Full storefront translation coverage in `locales/en.default.json` (213 strings).
- Full theme-editor translation coverage in `locales/en.default.schema.json` (386 strings)
  — every section, block, preset and setting label, info string and select option.

### Removed
- jQuery 3.2.1, Bootstrap 4, Popper, Slick, Owl Carousel, bxSlider, Animsition,
  Select2, Lightbox2, Magnific Popup, SweetAlert, Toastr, parallax100,
  daterangepicker, isotope, perfect-scrollbar, noUiSlider.
- Four icon fonts, replaced by inline SVG.
- All `.scss.liquid` and `.css.liquid` files — Shopify no longer supports Sass in themes.
- All four external CDN dependencies.
- The hard-coded multi-currency switcher, superseded by Shopify Markets.
- The Google+ social setting and the reference to the retired Product Reviews app.

### Verified
- `shopify theme check`: 0 offenses. The v1 master branch of `ColorlibHQ/Fashe` scores
  48 errors and 21 warnings on the same tool, including 5 Liquid syntax errors and 3
  missing assets.
- Every `render`/`section`/`sections` reference, every template and preset block type,
  and all 213 `| t` translation keys resolve.

### Not yet verified
- The theme has not been rendered against a live store in this build. Run
  `shopify theme dev` against a development store and check the product, collection,
  cart and search templates with real data.
