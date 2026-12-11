const CART_STORAGE_KEY = 'cart-contents';

class CartPage {
  elements = {
    cartBadge: () => cy.get('[data-test="shopping-cart-badge"]'),
    cartContainer: () => cy.get('#shopping_cart_container'),
    checkoutButton: () => cy.get('[data-test="checkout"]'),
    continueShoppingButton: () => cy.get('[data-test="continue-shopping"]'),
    removeBackpackButton: () => cy.get('[id="remove-sauce-labs-backpack"]'),
    itemNames: () => cy.get('[data-test="inventory-item-name"]')
  };

  openCart() {
    this.elements.cartContainer().click();
  }

  // Client-side navigation back to the inventory (no full page load)
  continueShopping() {
    this.elements.continueShoppingButton().click();
  }

  clickCheckout() {
    this.elements.checkoutButton().click();
  }

  // Resolves to the list of item names in the cart, in screen order
  getItemNames() {
    return this.elements.itemNames().texts();
  }

  // The app keeps the cart as a JSON array of product ids in localStorage['cart-contents']
  seedCart(ids) {
    cy.window().its('localStorage').invoke('setItem', CART_STORAGE_KEY, JSON.stringify(ids));
  }

  // Resolves to the product ids stored in the cart, in insertion order ([] when the key is absent)
  readCart() {
    return cy
      .window()
      .its('localStorage')
      .invoke('getItem', CART_STORAGE_KEY)
      .then((raw) => JSON.parse(raw || '[]'));
  }
}

export default new CartPage();