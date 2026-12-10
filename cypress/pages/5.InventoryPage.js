class InventoryPage {
  elements = {
    title: () => cy.get('[data-test="title"]'),
    items: () => cy.get('[data-test="inventory-item"]'),
    itemNames: () => cy.get('[data-test="inventory-item-name"]'),
    itemPrices: () => cy.get('[data-test="inventory-item-price"]'),
    sortSelect: () => cy.get('[data-test="product-sort-container"]'),
    addToCartButton: (slug) => cy.get(`[data-test="add-to-cart-${slug}"]`),
    removeButton: (slug) => cy.get(`[data-test="remove-${slug}"]`),
    // Third-party side menu (react-burger-menu): no data-test on the button or the container
    menuButton: () => cy.get('#react-burger-menu-btn'),
    menuContainer: () => cy.get('.bm-menu-wrap'),
    logoutLink: () => cy.get('[data-test="logout-sidebar-link"]')
  };

  addToCart(slug) {
    this.elements.addToCartButton(slug).click();
  }

  sortBy(optionLabel) {
    this.elements.sortSelect().select(optionLabel);
  }

  // Resolves to the list of displayed product names, in screen order
  getItemNames() {
    return this.elements.itemNames().then(($names) => Cypress._.map($names, (el) => el.innerText.trim()));
  }

  // Resolves to the list of displayed prices as numbers, in screen order
  getPrices() {
    return this.elements.itemPrices().then(($prices) =>
      Cypress._.map($prices, (el) => Number(el.innerText.replace('$', '')))
    );
  }

  logout() {
    // The menu library hides the closed menu shortly after load; clicking before that
    // settles can leave the menu hidden. Wait for the settled closed state, not a fixed time.
    this.elements.menuContainer().should('have.attr', 'hidden');
    this.elements.menuButton().click();
    this.elements.logoutLink().should('be.visible').click();
  }
}

export default new InventoryPage();
