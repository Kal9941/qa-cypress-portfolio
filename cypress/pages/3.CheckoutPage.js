class CheckoutPage {
  elements = {
    firstNameInput: () => cy.get('[data-test="firstName"]'),
    lastNameInput: () => cy.get('[data-test="lastName"]'),
    postalCodeInput: () => cy.get('[data-test="postalCode"]'),
    continueButton: () => cy.get('[data-test="continue"]'),
    finishButton: () => cy.get('[data-test="finish"]'),
    completeHeader: () => cy.get('[data-test="complete-header"]'),
    errorMessage: () => cy.get('[data-test="error"]'),
    itemNames: () => cy.get('[data-test="inventory-item-name"]'),
    itemTotalLabel: () => cy.get('[data-test="subtotal-label"]'),
    taxLabel: () => cy.get('[data-test="tax-label"]'),
    totalLabel: () => cy.get('[data-test="total-label"]')
  };

  fillInformation(firstName, lastName, postalCode) {
    this.elements.firstNameInput().clear().type(firstName);
    this.elements.lastNameInput().clear().type(lastName);
    this.elements.postalCodeInput().clear().type(postalCode);
  }

  // Fills only the fields present in the customer object, leaving the others empty
  fillCustomer({ firstName, lastName, postalCode }) {
    if (firstName !== undefined) this.elements.firstNameInput().clear().type(firstName);
    if (lastName !== undefined) this.elements.lastNameInput().clear().type(lastName);
    if (postalCode !== undefined) this.elements.postalCodeInput().clear().type(postalCode);
  }

  // Resolves to the list of item names on the order overview, in screen order
  getItemNames() {
    return this.elements.itemNames().then(($names) => Cypress._.map($names, (el) => el.innerText.trim()));
  }

  // Resolves to { itemTotal, tax, total } parsed from the overview labels (e.g. "Tax: $3.20")
  getSummary() {
    const parseMoney = ($label) => Number($label.text().match(/\$(\d+(?:\.\d{1,2})?)/)[1]);
    const summary = {};
    this.elements.itemTotalLabel().then(($el) => { summary.itemTotal = parseMoney($el); });
    this.elements.taxLabel().then(($el) => { summary.tax = parseMoney($el); });
    return this.elements.totalLabel().then(($el) => {
      summary.total = parseMoney($el);
      return summary;
    });
  }

  clickContinue() {
    this.elements.continueButton().click();
  }

  clickFinish() {
    this.elements.finishButton().click();
  }
}

export default new CheckoutPage();