<h1 align="center">Fashe — free Shopify theme for fashion and apparel</h1>

<p align="center">
  An open-source Shopify theme for clothing, accessories and boutique stores, rebuilt in 2026
  on Online Store 2.0 theme blocks.<br>
  No jQuery, no CSS framework, no third-party assets — one stylesheet and one ES module.
</p>

<p align="center">
  <a href="https://preview.colorlib.com/theme/fashe-shopify/"><strong>Live preview</strong></a> ·
  <a href="https://downloads.colorlib.com/theme/fashe-shopify-theme.zip"><strong>Download the theme</strong></a> ·
  <a href="https://colorlib.com/wp/themes/fashe-free-shopify-ecommerce-theme/"><strong>Theme page &amp; FAQ</strong></a>
</p>

<p align="center">
  <img alt="Shopify theme check: 0 offenses" src="https://img.shields.io/badge/theme%20check-0%20offenses-success">
  <img alt="Online Store 2.0" src="https://img.shields.io/badge/Online%20Store-2.0%20theme%20blocks-5A31F4">
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-success">
  <img alt="Theme size 110 KB" src="https://img.shields.io/badge/size-110%20KB-informational">
</p>

<p align="center">
  <img src=".github/screenshots/hero.jpg" alt="Fashe free Shopify theme — homepage with a full-width fashion hero and featured products">
</p>

## Preview

**[preview.colorlib.com/theme/fashe-shopify](https://preview.colorlib.com/theme/fashe-shopify/)**

The demo runs this repository's own Liquid, CSS and JavaScript in your browser, with a sample
shop standing in for Shopify. The cart, filters, sorting, search, gift cards and all three
styles work. Checkout, payments and customer accounts belong to Shopify, so the demo stops there.

| | |
|---|---|
| <img src=".github/screenshots/collection-page.jpg" width="420" alt="Collection page with category, colour, size and price filters"> | <img src=".github/screenshots/product-page.jpg" width="420" alt="Product page with colour swatches, size picker and collapsible rows"> |
| **Collection page** — filter by category, colour, price and size | **Product page** — built from movable theme blocks |
| <img src=".github/screenshots/cart-drawer.jpg" width="420" alt="Ajax cart drawer sliding in over the storefront"> | <img src=".github/screenshots/blog-page.jpg" width="420" alt="Blog article with a wide photo under the title"> |
| **Cart drawer** — ajax, no page reload | **Blog** — articles with a wide header photo |
| <img src=".github/screenshots/style-soft.jpg" width="420" alt="Collection page in the Fashe Soft style, with rounded cards on lilac"> | <img src=".github/screenshots/style-night.jpg" width="420" alt="Product page in the Fashe Night style, near-black with lime prices"> |
| **Fashe Soft** — rounded corners, lilac and plum | **Fashe Night** — near-black and lime |

<p align="center">
  <img src=".github/screenshots/mobile-view.jpg" width="270" alt="Fashe Shopify theme on a mobile phone: full-screen photo with the menu, search and cart above it">
  <br><b>Mobile</b> — drawer navigation, scroll-snap carousels, thumb-sized tap targets
</p>

<details>
<summary>The whole homepage</summary>
<br>
<img src=".github/screenshots/homepage-full.jpg" width="720" alt="Full-length screenshot of the Fashe Shopify theme homepage">
</details>

Photos in the demo and screenshots come from [Unsplash](https://unsplash.com/) and are
[credited here](https://preview.colorlib.com/theme/fashe-shopify/pages/credits). They are not part of the theme.

## What you get

- **A homepage built around photos** — full-screen slideshow with a see-through header,
  edge-to-edge product grid, a large category index and full-width stories.
- **Parallax without a script** — a switch in the slideshow, the hero and image with text makes
  the photo move slower than the page. It stays still for visitors who prefer less motion.
- **Three complete styles** — Fashe (white and vermilion), Fashe Soft (lilac, rounded) and
  Fashe Night (near-black and lime). Each has four colour schemes you can apply per section.
- **Filterable catalogue** — category, colour, price and size, with sorting, through
  Shopify's free Search & Discovery app.
- **Product pages built from blocks** — title, price, variant picker, size guide, quantity,
  buy buttons, stock status, description and collapsible rows, each movable in the editor.
- **Quick add with sizes** — pick a size on the product card and it goes to the cart drawer. If the product has
  colours, the card offers the sizes of the colour in its photo.
- **Gift cards** — recipient, message and delivery date, with a QR code on the card itself.
- **Local pickup and Shop Pay Installments**, shown when your store has them switched on.
- **Predictive search** — products, collections, articles and pages as you type.
- **Colour and image swatches** driven by your own Shopify product options.
- **Slideshow, video, questions and answers, testimonials** and 15 other sections to add.
- **Multi-currency and multi-language** through Shopify Markets.

## What it is, technically

Fashe 2.2 is a **theme-blocks theme** — the newest Shopify theme architecture, the same
generation as Shopify's Horizon themes. Merchants can add, remove, reorder and nest blocks
inside sections directly in the theme editor, including on the product page.

| | Fashe 1.x (2018) | Fashe 2.2 |
|---|---|---|
| `shopify theme check` | 48 errors, 21 warnings | **0** |
| Architecture | Vintage (pre Online Store 2.0) | Theme blocks + JSON templates + section groups |
| Editable in the theme editor | Homepage only | Every template |
| Stylesheets on the homepage | 19 | 1 |
| Scripts on the homepage | 34 | 1 (ES module) |
| jQuery | 3.2.1 | none |
| CSS framework | Bootstrap 4 | none — ~1,400 lines of plain CSS |
| Carousels | Slick + Owl + bxSlider | CSS scroll-snap |
| Lightbox / popups | Lightbox2, Magnific Popup, SweetAlert, Toastr | native `<dialog>` |
| Icons | 4 icon fonts (Font Awesome, Themify, Linearicons, Elegant) | inline SVG |
| Sass | 13 `.scss.liquid` / `.css.liquid` files | none (Shopify no longer supports Sass) |
| External CDNs | 4 (bootstrapcdn, jsdelivr, cdnjs ×2) | none |
| Currency switching | Hard-coded currency list | Shopify Markets |
| Filtering | none | Search & Discovery filters |
| Translatable editor labels | partial | all 515 |
| `{% include %}` (deprecated) | 148 uses | 0 — `{% render %}` throughout |
| Cart | Page reload | Ajax cart drawer via the Section Rendering API |
| Colour schemes | 14 individual colour settings | 4 editable colour schemes, per section |
| Theme file size | 2.9 MB | 110 KB |

## Installing

Download [`fashe-shopify-theme.zip`](https://downloads.colorlib.com/theme/fashe-shopify-theme.zip)
and upload it in **Online Store → Themes → Add theme → Upload zip file**. Do not unzip it
first — Shopify expects the archive. Then click **Customize** to set your logo, colours and
menus, and **Publish** when you are happy.

To work on it locally:

```bash
npm install -g @shopify/cli
shopify theme dev --store your-store.myshopify.com   # live preview
shopify theme check                                  # lint (currently: 0 offenses)
shopify theme push                                   # upload
```

## Structure

```
assets/          base.css (design system), theme.js (custom elements)
blocks/          15 theme blocks — reusable and nestable across sections
config/          settings_schema.json, settings_data.json (3 styles, 4 colour schemes each)
layout/          theme.liquid, password.liquid
locales/         en.default.json (156 storefront strings)
                 en.default.schema.json (509 theme-editor strings)
sections/        35 sections + 2 section groups (header, footer)
snippets/        21 shared partials (product card, price, cart, facets, schema…)
templates/       13 JSON templates + gift_card.liquid
```

### Theme blocks

`blocks/` holds blocks merchants can place in any section that accepts `@theme`:

`title` `vendor` `price` `variant-picker` `size-guide` `quantity` `buy-buttons` `inventory`
`description` `accordion` `heading` `text` `button` `image` `group`

`group` accepts child blocks, so layouts can be nested without code.

### JavaScript

One ES module, ~940 lines, all behaviour as custom elements that no-op when their
element is absent:

`quantity-input` `cart-drawer` `cart-page` `product-form` `product-info` `product-gallery`
`pickup-availability` `recipient-form` `product-recommendations` `predictive-search`
`announcement-rotator` `carousel-nav` `slide-show` `collection-index` `video-player`
`facet-filters`

Filtering, cart updates and search results use the Section Rendering API, so Liquid
stays the single source of truth for markup.

### Performance notes

- One stylesheet and one module script (about 21 KB compressed together). Nothing is loaded
  from third parties; the only other script is Shopify's own storefront events library.
- All images use `image_tag` with `srcset`, `sizes`, explicit dimensions and lazy
  loading; the hero and first product image are `eager` + `fetchpriority="high"`.
- Carousels and the product gallery are CSS scroll-snap — no carousel library.
- Drawers are native `<dialog>`, so focus trapping, `Esc` and inert backgrounds are
  free.
- Motion is disabled under `prefers-reduced-motion`.

### SEO and structured data

Product and BlogPosting JSON-LD, a clean heading order, canonical URLs, Open Graph and
Twitter card tags, responsive images with alt text taken from your product data, and no
render-blocking library stack in front of the first paint.

### Accessibility

Skip link, visible focus rings, labelled form inputs, `aria-current` navigation,
24px+ touch targets, and alt text driven by
`image.alt` throughout.

## Upgrading

Add 2.2 as a new theme next to the one your store uses now. Set your logo, menus, colours and
content in the editor, check it in the preview, then publish it.

**From 2.1:** the layouts are the same. 2.2 adds the parallax switch, sizes on the cards of
products with colours, and one accessibility fix.

**From 2.0:** the layouts are new, and the old login, register and order pages are gone because
Shopify has deprecated them. Customers sign in through Shopify's own customer accounts instead.

**From 1.x:** settings cannot be carried over. The two versions have different section and block
structures, which is why every template can now be edited instead of only the homepage.

The v1 issue backlog was reviewed and closed against this rewrite in September 2026: the
cart, the colour settings, the Instagram feed, the currency converter and the deprecated
`{% include %}` calls that those reports were about no longer exist. If you hit any of it
on 2.2, please open a new issue.

## Known gaps

- Only English ships. Both locale files are complete and fully keyed, so adding a
  language is a matter of translating `en.default.json` and `en.default.schema.json`.
- Not yet run on a live store. It is tested by rendering the theme's own Liquid files with
  sample products in a local preview, plus `shopify theme check`.

## Contributing

Issues and pull requests are welcome. Please run `shopify theme check` before opening a
PR; the theme is at zero offenses and should stay there.

## Licence

`ColorlibHQ/Fashe` has never carried a `LICENSE` file, across 63 forks and several merged
community pull requests, so the terms are not yet stated here. This is being settled — do
not assume MIT. In the meantime the theme is published as a free download for use on
Shopify stores; if you need the position in writing before you build on it, ask at
[colorlib.com/wp/support](https://colorlib.com/wp/support/).
