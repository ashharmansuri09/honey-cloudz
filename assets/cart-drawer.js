
class MiniCart extends HTMLElement {
  constructor() {
    super();
  }

  connectedCallback() {
    this.header = document.querySelector('sticky-header');
    this.drawer = document.querySelector('cart-drawer');
    new IntersectionObserver(this.handleIntersection.bind(this)).observe(this);

    // Add the <template> for the gift note button inside the component
    this.addGiftNoteButtonTemplate();
  }

  handleIntersection(entries, observer) {
    if (!entries[0].isIntersecting) return;
    observer.unobserve(this);

    fetch(this.dataset.url)
      .then(response => response.text())
      .then(html => {
        document.getElementById('mini-cart').innerHTML =
          this.getSectionInnerHTML(html, '.shopify-section');
        
        // Inject the button after content is rendered
        this.renderGiftNoteButton();

        document.dispatchEvent(new CustomEvent('cartdrawer:opened'));
      })
      .catch(e => {
        console.error(e);
      });
  }

  open() {
    const detailsElement = this.drawer.querySelector('details');
    if (detailsElement.hasAttribute('open')) {
      return;
    }
    
    this.drawer.openMenuDrawer();
  }

  renderContents(parsedState) {
    this.productId = parsedState.id;
    this.getSectionsToRender().forEach((section) => {
      if (document.getElementById(section.id)) {
        document.getElementById(section.id).innerHTML =
          this.getSectionInnerHTML(parsedState.sections[section.id], section.selector);
      }
    });

    // Inject the button after rendering content
    this.renderGiftNoteButton();
    this.open();
  }

  getSectionsToRender() {
    return [
      {
        id: 'mini-cart',
        section: 'mini-cart',
        selector: '.shopify-section'
      },
      {
        id: 'cart-icon-bubble',
        section: 'cart-icon-bubble',
        selector: '.shopify-section'
      },
      {
        id: 'mobile-cart-icon-bubble',
        section: 'mobile-cart-icon-bubble',
        selector: '.shopify-section'
      }
    ];
  }

  getSectionInnerHTML(html, selector = '.shopify-section') {
    return new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector(selector).innerHTML;
  }

  // Method to add the template to the DOM
  addGiftNoteButtonTemplate() {
    const templateHTML = `
      <template id="giftButtonTemplate">
        <style>
          .gift-button {
            padding: 10px;
            background-color: #FFB6C1;
            border-radius: 5px;
            color: white;
            font-size: 16px;
          }
        </style>
      </template>
    `;

    const div = document.createElement('div');
    div.innerHTML = templateHTML;

    // Attach the template to the shadow DOM or the light DOM, depending on your setup
    this.shadowRoot.appendChild(div);
  }

  // Method to render the gift note button
  renderGiftNoteButton() {
    const buttonHTML = `
      <giftnote-button
        data-styles="giftButtonTemplate"
        data-add="Add a gift message 🎁"
        data-edit="Edit gift message 🎁"
      ></giftnote-button>
    `;

    // Insert the button into the mini cart section (or a specific part of your mini-cart)
    const miniCartElement = document.getElementById('mini-cart');
    if (miniCartElement) {
      miniCartElement.insertAdjacentHTML('beforeend', buttonHTML);
    }
  }
}

customElements.define('mini-cart', MiniCart);
