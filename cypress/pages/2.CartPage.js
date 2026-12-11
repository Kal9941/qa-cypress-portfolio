class CartPage {
  elements = {
    cartBadge: () => cy.get('[data-test="shopping-cart-badge"]'),
    cartContainer: () => cy.get('#shopping_cart_container'),
    checkoutButton: () => cy.get('[data-test="checkout"]'),
    removeBackpackButton: () => cy.get('[id="remove-sauce-labs-backpack"]'),
    itemNames: () => cy.get('[data-test="inventory-item-name"]')
  };

  openCart() {
    this.elements.cartContainer().click();
  }

  clickCheckout() {
    this.elements.checkoutButton().click();
  }

  // Resolves to the list of item names in the cart, in screen order
  getItemNames() {
    return this.elements.itemNames().texts();
  }
}

export default new CartPage();