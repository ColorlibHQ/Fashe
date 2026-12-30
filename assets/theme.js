/* Fashe theme scripts — one ES module, custom elements, no dependencies. */

const theme = window.Fashe ?? {};
const routes = theme.routes ?? {};
const strings = theme.strings ?? {};

/* Utilities ------------------------------------------------------------- */

const parseHTML = (html) => new DOMParser().parseFromString(html, 'text/html');

const fetchHTML = async (url, options) => parseHTML(await (await fetch(url, options)).text());

const fetchConfig = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify(body),
});

const publish = (name, detail) => document.dispatchEvent(new CustomEvent(name, { detail }));

const define = (name, element) => {
  if (!customElements.get(name)) customElements.define(name, element);
};

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Shopify standard events ----------------------------------------------- */

// Tells apps and shopping agents what happens in the store, in the format Shopify
// publishes. Loaded separately so the theme works the same if it is unavailable.
let events = null;

import('https://cdn.shopify.com/storefront/standard-events.js')
  .then((library) => {
    events = library;
    define('s-view-event', library.createViewEventElement());
    document.dispatchEvent(
      new library.PageViewEvent({
        page: { template: theme.template ?? '', title: document.title, url: window.location.href },
      })
    );
  })
  .catch(() => {});

// Announces a cart change, runs it, then reports how it ended. `operation` resolves
// with { problem } when Shopify refuses the change and throws when the request fails.
async function withCartEvent(target, detail, operation) {
  if (!events) return operation();

  const { CartLinesUpdateEvent, CartErrorEvent } = events;
  const deferred = CartLinesUpdateEvent.createPromise();
  deferred.promise.catch(() => {});
  target.dispatchEvent(new CartLinesUpdateEvent({ ...detail, promise: deferred.promise }));

  try {
    const result = await operation();
    const cart = await (await fetch(`${routes.cart}.js`)).json();
    deferred.resolve({
      cart: CartLinesUpdateEvent.createCartFromAjaxResponse(cart),
      ...(result?.problem ? { userErrors: [{ message: result.problem, code: 'INVALID' }] } : {}),
    });
    return result;
  } catch (error) {
    target.dispatchEvent(new CartErrorEvent({ error: error.message, code: 'SERVICE_UNAVAILABLE' }));
    deferred.reject(error);
    throw error;
  }
}

/* Dialogs --------------------------------------------------------------- */

const openDialog = (id) => {
  const dialog = document.getElementById(id);
  if (dialog && !dialog.open) dialog.showModal();
};

document.addEventListener('click', (event) => {
  const opener = event.target.closest('[data-drawer-open]');
  if (opener) {
    const id = opener.getAttribute('data-drawer-open');
    if (document.getElementById(id)) {
      event.preventDefault();
      openDialog(id);
    }
    return;
  }

  const closer = event.target.closest('[data-drawer-close]');
  if (closer) {
    event.preventDefault();
    closer.closest('dialog')?.close();
  }
});

// The button that opened a dialog may have been replaced while it was open (filters do this),
// and then the browser has nothing to give focus back to.
document.addEventListener(
  'close',
  (event) => {
    const active = document.activeElement;
    if (!event.target.id || (active !== document.body && !event.target.contains(active))) return;
    const openers = document.querySelectorAll(`[data-drawer-open="${CSS.escape(event.target.id)}"]`);
    Array.from(openers).find((opener) => opener.checkVisibility())?.focus();
  },
  true
);

// Click on the backdrop closes the dialog.
document.addEventListener('click', (event) => {
  if (event.target.tagName !== 'DIALOG' || !event.target.open) return;
  const box = event.target.getBoundingClientRect();
  const inside =
    event.clientX >= box.left &&
    event.clientX <= box.right &&
    event.clientY >= box.top &&
    event.clientY <= box.bottom;
  if (!inside) event.target.close();
});

/* Quantity input -------------------------------------------------------- */

class QuantityInput extends HTMLElement {
  connectedCallback() {
    this.addEventListener('click', this.onClick);
  }

  onClick = (event) => {
    const button = event.target.closest('button');
    const input = this.querySelector('input');
    if (!button || !input) return;
    event.preventDefault();

    const before = input.value;
    if (button.name === 'plus') input.stepUp();
    else input.stepDown();
    if (input.value !== before) input.dispatchEvent(new Event('change', { bubbles: true }));
  };
}
define('quantity-input', QuantityInput);

/* Cart ------------------------------------------------------------------ */

const CART_SECTIONS = ['cart-drawer', 'cart-icon-bubble'];

const swap = (html, selector, target) => {
  const fresh = parseHTML(html).querySelector(selector);
  if (fresh && target) target.innerHTML = fresh.innerHTML;
};

async function renderCart(sections) {
  const markup =
    sections ?? (await (await fetch(`${routes.root}?sections=${CART_SECTIONS.join(',')}`)).json());

  if (markup['cart-icon-bubble']) {
    swap(markup['cart-icon-bubble'], '.header__cart-icon', document.querySelector('#CartIconBubble .header__cart-icon'));
  }
  if (markup['cart-drawer']) {
    swap(markup['cart-drawer'], '.drawer__inner', document.querySelector('#CartDrawer .drawer__inner'));
  }

  // The cart page is a full template, so take its markup from the cart URL.
  const cartPage = document.querySelector('cart-page');
  if (cartPage) {
    const fresh = (await fetchHTML(routes.cart)).querySelector('cart-page');
    if (fresh) cartPage.innerHTML = fresh.innerHTML;
    else window.location.reload();
  }
}

// Used by the Shopify.actions configuration in layout/theme.liquid.
theme.refreshCart = () => renderCart();

async function changeCartLine({ line, key, quantity }, host) {
  host.setAttribute('aria-busy', 'true');
  try {
    await withCartEvent(
      host,
      {
        action: Number(quantity) === 0 ? 'remove' : 'update',
        context: host.tagName === 'CART-DRAWER' ? 'dialog' : 'cart',
        lines: [{ id: key, quantity: Number(quantity) }],
      },
      async () => {
        const response = await fetch(
          routes.cartChange,
          fetchConfig({ line, quantity, sections: CART_SECTIONS.join(',') })
        );
        const data = await response.json();

        // Shopify answers 422, or 200 with `errors`, when a quantity cannot be met.
        const problem = data.errors || (!response.ok && (data.description || data.message || strings.error));
        await renderCart(response.ok ? data.sections : undefined);

        const message = problem && host.querySelector('[data-cart-error]');
        if (message) {
          message.textContent = problem;
          message.hidden = false;
        }
        if (!problem) publish('cart:updated', data);
        return { problem };
      }
    );
  } catch {
    window.location.href = routes.cart;
  } finally {
    host.removeAttribute('aria-busy');
  }
}

class CartLines extends HTMLElement {
  connectedCallback() {
    this.addEventListener('change', this.onChange);
    this.addEventListener('click', this.onClick);
  }

  onChange = (event) => {
    const input = event.target.closest('.quantity__input');
    if (!input) return;
    changeCartLine({ line: input.dataset.index, key: input.dataset.key, quantity: input.value }, this);
  };

  onClick = (event) => {
    const remove = event.target.closest('[data-remove-line]');
    if (!remove) return;
    event.preventDefault();
    changeCartLine({ line: remove.dataset.removeLine, key: remove.dataset.key, quantity: 0 }, this);
  };
}

class CartDrawer extends CartLines {
  open() {
    openDialog('CartDrawer');
  }
}

define('cart-drawer', CartDrawer);
define('cart-page', class extends CartLines {});

/* Add to cart ----------------------------------------------------------- */

class ProductForm extends HTMLElement {
  connectedCallback() {
    this.addEventListener('submit', this.onSubmit);
    this.addEventListener('click', this.onClick);
  }

  // The plus button on a product card shows the sizes.
  onClick = (event) => {
    const toggle = event.target.closest('[data-quick-add-toggle]');
    if (!toggle) return;
    const open = this.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  };

  onSubmit = async (event) => {
    if (theme.cartType !== 'drawer') return;
    event.preventDefault();

    const button = event.submitter;
    if (this.busy) return;
    this.setLoading(button, true);
    this.showError('');

    const data = new FormData(event.target, button);
    const quantity = Number(data.get('quantity') || 1);
    const variant = data.get('id');
    data.append('sections', CART_SECTIONS.join(','));

    try {
      const { problem } = await withCartEvent(
        this,
        { action: 'add', context: 'product', lines: [{ merchandiseId: variant, quantity }] },
        async () => {
          const response = await fetch(routes.cartAdd, {
            method: 'POST',
            headers: { Accept: 'application/javascript' },
            body: data,
          });
          const result = await response.json();
          if (result.status) return { problem: this.describe(result) };
          await renderCart(result.sections);
          publish('cart:updated', result);
          return {};
        }
      );

      if (problem) this.showError(problem);
      else document.querySelector('cart-drawer')?.open();
    } catch {
      this.showError(strings.error);
    } finally {
      this.setLoading(button, false);
    }
  };

  // Gift card recipient errors arrive as an object, everything else as text.
  describe(result) {
    if (result.errors && typeof result.errors === 'object') return Object.values(result.errors).flat().join(' ');
    return typeof result.description === 'string' ? result.description : result.message;
  }

  setLoading(button, loading) {
    this.busy = loading;
    button?.classList.toggle('is-loading', loading);
    button?.toggleAttribute('aria-busy', loading);
  }

  showError(message) {
    const target = this.querySelector('[data-form-error]');
    if (!target) return;
    target.textContent = message;
    target.hidden = !message;
  }
}
define('product-form', ProductForm);

/* Product page ---------------------------------------------------------- */

// When an option changes, Shopify renders the section again for that variant and the
// parts marked data-fragment are replaced. Price, unit price, stock, instalments and
// option availability all come from Liquid, so there is no second copy of that logic
// here, and products with thousands of variants cost no more than small ones.
class ProductInfo extends HTMLElement {
  connectedCallback() {
    this.addEventListener('change', this.onChange);
  }

  get selected() {
    return Array.from(this.querySelectorAll('[data-option-value-id]:checked, option[data-option-value-id]:checked'));
  }

  onChange = async (event) => {
    if (!event.target.closest('[data-variant-picker]')) return;

    const selected = this.selected;
    const otherProduct = selected.find((value) => value.dataset.productUrl)?.dataset.productUrl;
    if (otherProduct && !otherProduct.startsWith(this.dataset.url)) {
      window.location.href = otherProduct;
      return;
    }

    this.controller?.abort();
    this.controller = new AbortController();
    this.setAttribute('aria-busy', 'true');
    const report = this.reportSelection(selected);

    try {
      const params = new URLSearchParams({
        section_id: this.dataset.section,
        option_values: selected.map((value) => value.dataset.optionValueId).join(','),
      });
      const fresh = await fetchHTML(`${this.dataset.url}?${params}`, { signal: this.controller.signal });
      const variant = this.readVariant(fresh, selected);
      this.replaceFragments(fresh);
      this.applyVariant(variant);
      report?.resolve({ variant: this.toStandardVariant(variant) });
      this.removeAttribute('aria-busy');
    } catch (error) {
      report?.reject(error);
      if (error.name !== 'AbortError') this.removeAttribute('aria-busy');
    }
  };

  // Shopify can fall back to another variant when a combination does not exist, so
  // compare what came back with what was picked.
  readVariant(source, selected) {
    let variant = null;
    try {
      variant = JSON.parse(source.querySelector('[data-selected-variant]')?.textContent || 'null');
    } catch {
      return null;
    }
    const picked = selected.map((value) => value.value);
    return variant?.options?.every((option, index) => option === picked[index]) ? variant : null;
  }

  replaceFragments(source) {
    const focused = document.activeElement?.id;
    this.querySelectorAll('[data-fragment]').forEach((target) => {
      const fresh = source.querySelector(`[data-fragment="${CSS.escape(target.dataset.fragment)}"]`);
      if (fresh) target.innerHTML = fresh.innerHTML;
    });
    if (focused) document.getElementById(focused)?.focus({ preventScroll: true });

    // Quantity keeps what the customer typed; only its limits follow the variant.
    const input = this.querySelector('.product__quantity .quantity__input');
    const freshInput = source.querySelector('.product__quantity .quantity__input');
    if (input && freshInput) {
      ['min', 'max', 'step'].forEach((name) => {
        const value = freshInput.getAttribute(name);
        if (value === null) input.removeAttribute(name);
        else input.setAttribute(name, value);
      });
      if (Number(input.value) < Number(input.min)) input.value = input.min;
    }
  }

  applyVariant(variant) {
    const form = this.querySelector('product-form form');
    const id = form?.querySelector('[data-variant-id]');
    const button = form?.querySelector('[data-add-button]');
    const label = form?.querySelector('[data-add-button-text]');

    if (id) {
      id.value = variant?.id ?? '';
      id.disabled = !variant?.available;
      id.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (button) button.disabled = !variant?.available;
    if (label) label.textContent = !variant ? strings.unavailable : variant.available ? strings.addToCart : strings.soldOut;

    this.querySelector('pickup-availability')?.update(variant);
    if (!variant) return;

    window.history.replaceState({}, '', `${this.dataset.url}?variant=${variant.id}`);
    if (variant.featured_media) document.querySelector('product-gallery')?.show(variant.featured_media.id);
    publish('variant:changed', { variant });
  }

  reportSelection(selected) {
    if (!events?.ProductSelectEvent) return null;
    const deferred = events.ProductSelectEvent.createPromise();
    deferred.promise.catch(() => {});
    this.dispatchEvent(
      new events.ProductSelectEvent({
        product: { id: this.dataset.productId, title: this.dataset.productTitle, handle: this.dataset.productHandle },
        selectedOptions: selected.map((value) => ({ name: value.dataset.optionName, value: value.value })),
        promise: deferred.promise,
      })
    );
    return deferred;
  }

  toStandardVariant(variant) {
    if (!variant) return null;
    const names = this.selected.map((value) => value.dataset.optionName);
    return {
      id: String(variant.id),
      title: variant.title,
      availableForSale: variant.available,
      price: { amount: (variant.price / 100).toFixed(2), currencyCode: theme.currency },
      selectedOptions: variant.options.map((value, index) => ({ name: names[index], value })),
    };
  }
}
define('product-info', ProductInfo);

class ProductGallery extends HTMLElement {
  connectedCallback() {
    this.scroller = this.querySelector('.product__media-scroller');
    if (!this.scroller) return;
    this.counter = this.querySelector('[data-gallery-current]');

    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible && this.counter) {
          this.counter.textContent = Array.from(this.scroller.children).indexOf(visible.target) + 1;
        }
      },
      { root: this.scroller, threshold: 0.6 }
    );
    Array.from(this.scroller.children).forEach((slide) => this.observer.observe(slide));

    // A strip that scrolls has to be reachable with the keyboard; the desktop grid must not be a tab stop.
    this.resizer = new ResizeObserver(() => {
      if (this.scroller.scrollWidth > this.scroller.clientWidth + 1) this.scroller.tabIndex = 0;
      else this.scroller.removeAttribute('tabindex');
    });
    this.resizer.observe(this.scroller);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.resizer?.disconnect();
  }

  show(mediaId) {
    const slide = this.querySelector(`[data-media-id="${mediaId}"]`);
    if (!slide) return;
    const swipes = this.scroller.scrollWidth > this.scroller.clientWidth + 1;
    if (swipes) {
      this.scroller.scrollTo({ left: slide.offsetLeft - this.scroller.offsetLeft, behavior: 'smooth' });
      return;
    }
    // On wide screens all media is visible, so the chosen one moves to the front.
    this.scroller.prepend(slide);
    if (this.getBoundingClientRect().top < 0) this.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
define('product-gallery', ProductGallery);

/* Local pickup ---------------------------------------------------------- */

class PickupAvailability extends HTMLElement {
  connectedCallback() {
    if (this.dataset.available === 'true') this.load(this.dataset.variantId);
  }

  update(variant) {
    if (variant?.available) this.load(variant.id);
    else this.replaceChildren();
  }

  async load(variantId) {
    this.request = variantId;
    try {
      const root = routes.root.replace(/\/$/, '');
      const fresh = await fetchHTML(`${root}/variants/${variantId}/?section_id=pickup-availability`);
      if (this.request !== variantId) return;
      const content = fresh.querySelector('[data-pickup]');
      this.replaceChildren(...(content ? content.childNodes : []));
      // The section cannot read the product, so its title comes from this element.
      const title = this.querySelector('[data-pickup-title]');
      if (title) title.textContent = this.dataset.productTitle;
    } catch {
      this.replaceChildren();
    }
  }
}
define('pickup-availability', PickupAvailability);

/* Gift card recipient --------------------------------------------------- */

class RecipientForm extends HTMLElement {
  connectedCallback() {
    this.toggle = this.querySelector('[data-recipient-toggle]');
    this.fields = this.querySelector('[data-recipient-fields]');
    if (!this.toggle || !this.fields) return;

    const offset = this.querySelector('[data-recipient-offset]');
    if (offset) offset.value = new Date().getTimezoneOffset();
    this.toggle.addEventListener('change', () => this.sync());
    this.sync();
  }

  // Disabled inputs are not submitted, so an ordinary purchase sends none of them.
  sync() {
    this.fields.hidden = !this.toggle.checked;
    this.querySelectorAll('[name^="properties"]').forEach((input) => {
      input.disabled = !this.toggle.checked;
    });
  }
}
define('recipient-form', RecipientForm);

/* Product recommendations ----------------------------------------------- */

class ProductRecommendations extends HTMLElement {
  connectedCallback() {
    if (!this.dataset.url) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        this.observer.disconnect();
        this.load();
      },
      { rootMargin: '0px 0px 400px 0px' }
    );
    this.observer.observe(this);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  async load() {
    try {
      const fresh = (await fetchHTML(this.dataset.url)).querySelector('product-recommendations');
      if (!fresh || fresh.innerHTML.trim() === '') return;
      this.innerHTML = fresh.innerHTML;
      publish('section:loaded', { target: this });
    } catch {
      // Recommendations are an extra; the page is complete without them.
    }
  }
}
define('product-recommendations', ProductRecommendations);

/* Predictive search ----------------------------------------------------- */

class PredictiveSearch extends HTMLElement {
  connectedCallback() {
    this.input = this.querySelector('input[type="search"]');
    this.results = this.querySelector('.predictive-search');
    if (!this.input || !this.results || this.dataset.enabled !== 'true') return;

    this.input.addEventListener('input', this.onInput);
    this.addEventListener('keydown', this.onKeydown);
    document.addEventListener('click', this.onDocumentClick);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.onDocumentClick);
  }

  onDocumentClick = (event) => {
    if (!this.contains(event.target)) this.close();
  };

  // Up and down move through the suggestions; Escape closes them first and only then
  // reaches the search drawer.
  onKeydown = (event) => {
    if (this.results.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.input.focus();
      this.close();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const stops = [this.input, ...this.results.querySelectorAll('a')];
    const step = event.key === 'ArrowDown' ? 1 : -1;
    stops[(stops.indexOf(document.activeElement) + step + stops.length) % stops.length].focus();
  };

  onInput = () => {
    clearTimeout(this.timer);
    const term = this.input.value.trim();
    if (term.length < 2) this.close();
    else this.timer = setTimeout(() => this.search(term), 200);
  };

  async search(term) {
    this.controller?.abort();
    this.controller = new AbortController();
    const params = new URLSearchParams({
      q: term,
      section_id: 'predictive-search',
      'resources[type]': 'query,product,collection,article,page',
      'resources[limit]': '6',
      'resources[options][unavailable_products]': 'last',
    });

    try {
      const page = await fetchHTML(`${routes.predictiveSearch}?${params}`, { signal: this.controller.signal });
      const markup = page.querySelector('#PredictiveSearchResults')?.innerHTML;
      if (markup == null) return this.close();
      this.results.innerHTML = markup;
      this.results.hidden = false;
    } catch (error) {
      if (error.name !== 'AbortError') this.close();
    }
  }

  close() {
    this.results.hidden = true;
  }
}
define('predictive-search', PredictiveSearch);

/* Announcement rotator -------------------------------------------------- */

class AnnouncementRotator extends HTMLElement {
  connectedCallback() {
    this.items = Array.from(this.children);
    if (this.items.length < 2 || reducedMotion.matches) return;
    this.index = 0;
    this.timer = setInterval(() => this.next(), (Number(this.dataset.interval) || 5) * 1000);
  }

  disconnectedCallback() {
    clearInterval(this.timer);
  }

  next() {
    if (this.matches(':hover, :focus-within')) return;
    this.items[this.index].hidden = true;
    this.index = (this.index + 1) % this.items.length;
    this.items[this.index].hidden = false;
  }
}
define('announcement-rotator', AnnouncementRotator);

/* Carousels ------------------------------------------------------------- */

// Native scrolling does the work; this adds the arrows and hides them when
// everything already fits.
class CarouselNav extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.carousel');
    this.controls = this.querySelector('[data-carousel-controls]');
    if (!this.track || !this.controls) return;

    this.controls.addEventListener('click', (event) => {
      const button = event.target.closest('[data-direction]');
      if (!button) return;
      const item = this.track.firstElementChild;
      const step = item.getBoundingClientRect().width + parseFloat(getComputedStyle(this.track).columnGap || 0);
      this.track.scrollBy({ left: step * Number(button.dataset.direction), behavior: 'smooth' });
    });
    this.track.addEventListener('scroll', this.sync, { passive: true });
    this.observer = new ResizeObserver(this.sync);
    this.observer.observe(this.track);
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  sync = () => {
    const room = this.track.scrollWidth - this.track.clientWidth;
    this.controls.hidden = room < 2;
    const [previous, next] = this.controls.querySelectorAll('[data-direction]');
    previous.disabled = this.track.scrollLeft < 2;
    next.disabled = this.track.scrollLeft > room - 2;
  };
}
define('carousel-nav', CarouselNav);

class SlideShow extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.slideshow');
    this.slides = Array.from(this.track?.children ?? []);
    if (this.slides.length < 2) return;

    this.counter = this.querySelector('[data-slide-current]');
    this.playButton = this.querySelector('[data-slide-play]');
    this.index = 0;
    this.playing = this.dataset.autoplay === 'true' && !reducedMotion.matches;

    this.addEventListener('click', this.onClick);
    this.observer = new IntersectionObserver(this.onVisible, { root: this.track, threshold: 0.6 });
    this.slides.forEach((slide) => this.observer.observe(slide));

    // Opens the slide being edited in the theme editor, and holds it there.
    this.addEventListener('shopify:block:select', (event) => {
      this.held = true;
      this.go(this.slides.indexOf(event.target), 'instant');
    });
    this.addEventListener('shopify:block:deselect', () => {
      this.held = false;
    });

    this.timer = setInterval(() => {
      const busy = this.held || document.hidden || this.matches(':hover, :focus-within');
      if (this.playing && !busy) this.go(this.index + 1);
    }, (Number(this.dataset.interval) || 6) * 1000);
    this.syncPlay();
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    this.observer?.disconnect();
  }

  onVisible = (entries) => {
    entries.forEach((entry) => {
      entry.target.toggleAttribute('inert', !entry.isIntersecting);
      if (!entry.isIntersecting) return;
      this.index = this.slides.indexOf(entry.target);
      if (this.counter) this.counter.textContent = this.index + 1;
    });
  };

  onClick = (event) => {
    const direction = event.target.closest('[data-direction]');
    if (direction) this.go(this.index + Number(direction.dataset.direction));
    if (event.target.closest('[data-slide-play]')) {
      this.playing = !this.playing;
      this.syncPlay();
    }
  };

  go(index, behavior = 'smooth') {
    const slide = this.slides[(index + this.slides.length) % this.slides.length];
    this.track.scrollTo({ left: slide.offsetLeft - this.track.offsetLeft, behavior });
  }

  syncPlay() {
    if (!this.playButton) return;
    this.playButton.classList.toggle('is-playing', this.playing);
    this.playButton.setAttribute('aria-label', this.playing ? strings.pauseSlideshow : strings.playSlideshow);
  }
}
define('slide-show', SlideShow);

/* Category index -------------------------------------------------------- */

// Pointing at a category name brings its picture forward.
class CollectionIndex extends HTMLElement {
  connectedCallback() {
    this.addEventListener('pointerover', this.onPoint);
    this.addEventListener('focusin', this.onPoint);
    this.addEventListener('shopify:block:select', this.onPoint);
  }

  onPoint = (event) => {
    const item = event.target.closest('[data-index]');
    if (!item) return;
    this.querySelectorAll('[data-index]').forEach((other) => {
      other.classList.toggle('is-active', other.dataset.index === item.dataset.index);
    });
  };
}
define('collection-index', CollectionIndex);

/* Video ----------------------------------------------------------------- */

// The player, and anything YouTube or Vimeo load with it, waits for a click.
class VideoPlayer extends HTMLElement {
  connectedCallback() {
    this.querySelector('[data-video-play]')?.addEventListener('click', () => {
      const template = this.querySelector('template');
      if (!template) return;
      this.replaceChildren(template.content.cloneNode(true));
      const media = this.querySelector('video, iframe');
      media?.focus();
      if (media?.tagName === 'VIDEO') media.play();
    });
  }
}
define('video-player', VideoPlayer);

/* Filters --------------------------------------------------------------- */

// Works as a plain form without JavaScript. With it, the results update in place and
// the filter drawer stays open.
class FacetFilters extends HTMLElement {
  connectedCallback() {
    this.addEventListener('change', this.apply);
    this.addEventListener('submit', (event) => {
      event.preventDefault();
      this.apply();
    });
    this.addEventListener('click', (event) => {
      const link = event.target.closest('a[data-facet-link]');
      if (!link) return;
      event.preventDefault();
      this.load(link.href);
    });
    window.addEventListener('popstate', this.onPopState);
  }

  disconnectedCallback() {
    window.removeEventListener('popstate', this.onPopState);
  }

  onPopState = () => this.load(window.location.href, false);

  apply = () => {
    const params = new URLSearchParams(new FormData(this.querySelector('form')));
    // Drop empty values so the address stays readable.
    Array.from(params.entries()).forEach(([key, value]) => {
      if (value === '') params.delete(key);
    });
    this.load(`${window.location.pathname}?${params}`);
  };

  async load(url, remember = true) {
    this.controller?.abort();
    this.controller = new AbortController();
    const grid = document.getElementById('ProductGrid');
    grid?.setAttribute('aria-busy', 'true');

    try {
      const page = await fetchHTML(url, { signal: this.controller.signal });
      const focused = document.activeElement?.id;
      const open = new Set(Array.from(this.querySelectorAll('details[open]'), (group) => group.dataset.facet));

      const freshGrid = page.getElementById('ProductGrid');
      if (grid && freshGrid) grid.innerHTML = freshGrid.innerHTML;

      this.querySelectorAll('[data-facets-part]').forEach((part) => {
        const fresh = page.querySelector(`[data-facets-part="${part.dataset.facetsPart}"]`);
        if (fresh) part.innerHTML = fresh.innerHTML;
      });

      this.querySelectorAll('details').forEach((group) => {
        group.open = open.has(group.dataset.facet);
      });
      const status = this.querySelector('[data-facets-status]');
      if (status) status.textContent = this.querySelector('.facets__total')?.textContent.trim() ?? '';
      if (focused) document.getElementById(focused)?.focus();

      if (remember) window.history.pushState({}, '', url);
      grid?.removeAttribute('aria-busy');
      publish('section:loaded', { target: grid });
    } catch (error) {
      if (error.name !== 'AbortError') window.location.href = url;
    }
  }
}
define('facet-filters', FacetFilters);

/* Country and language -------------------------------------------------- */

document.addEventListener('change', (event) => {
  if (event.target.matches('select[data-auto-submit]')) event.target.form?.submit();
});

/* Scroll reveal --------------------------------------------------------- */

if (document.body.classList.contains('animate-reveal') && 'IntersectionObserver' in window) {
  const reveal = (el) => {
    el.classList.add('is-visible');
    revealObserver.unobserve(el);
  };

  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.isIntersecting && reveal(entry.target)),
    { rootMargin: '0px 0px -8% 0px' }
  );

  const observeAll = (root = document) =>
    root.querySelectorAll('[data-animate]:not(.is-visible)').forEach((el) => revealObserver.observe(el));

  // IntersectionObserver drops entries during fast or programmatic scrolling, which
  // would otherwise leave whole sections invisible.
  let sweeping = false;
  const sweep = () => {
    if (sweeping) return;
    sweeping = true;
    requestAnimationFrame(() => {
      sweeping = false;
      document.querySelectorAll('[data-animate]:not(.is-visible)').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.95) reveal(el);
      });
    });
  };

  observeAll();
  sweep();
  window.addEventListener('scroll', sweep, { passive: true });
  window.addEventListener('resize', sweep, { passive: true });
  document.addEventListener('shopify:section:load', (event) => observeAll(event.target));
  document.addEventListener('section:loaded', (event) => event.detail.target && observeAll(event.detail.target));
}

/* Header ---------------------------------------------------------------- */

const header = document.querySelector('.header-wrapper');
if (header) {
  const setHeaderHeight = () =>
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  setHeaderHeight();
  new ResizeObserver(setHeaderHeight).observe(header);

  // See-through over the first section, solid as soon as the page moves under it.
  if (header.classList.contains('header-wrapper--overlay')) {
    const above = header.closest('.shopify-section')?.previousElementSibling;
    const sync = () => header.classList.toggle('is-solid', window.scrollY > (above?.offsetHeight ?? 0) + 8);
    sync();
    window.addEventListener('scroll', sync, { passive: true });
  }
}
