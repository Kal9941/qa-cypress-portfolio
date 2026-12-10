import { When, Then } from '@badeball/cypress-cucumber-preprocessor';
import inventoryPage from '../../pages/5.InventoryPage';
import loginPage from '../../pages/1.LoginPage';

// Note: "Given the user is logged in and on the inventory page" is reused from 2.cart.steps.js
// and "Then the login button should be visible" from 1.login.steps.js.

// Expected values come from the catalog fixture, never from the screen under test
Then('the inventory should list every product of the catalog', () => {
  cy.fixture('products').then(({ products }) => {
    const expectedNames = Cypress._.map(products, 'name').sort();
    inventoryPage.elements.items().should('have.length', expectedNames.length);
    inventoryPage.getItemNames().should('deep.equal', expectedNames);
  });
});

When('the user sorts the products by {string}', (optionLabel) => {
  inventoryPage.sortBy(optionLabel);
});

Then('the product prices should be sorted in {string} order', (direction) => {
  cy.fixture('products').then(({ products }) => {
    inventoryPage.getPrices().then((prices) => {
      const sorted = [...prices].sort((a, b) => (direction === 'ascending' ? a - b : b - a));
      expect(prices, `prices in ${direction} order`).to.deep.equal(sorted);
      expect(prices, 'every catalog product is listed').to.have.length(Object.keys(products).length);
    });
  });
});

Then('the product names should be in reverse alphabetical order of the catalog', () => {
  cy.fixture('products').then(({ products }) => {
    const expectedNames = Cypress._.map(products, 'name').sort().reverse();
    inventoryPage.getItemNames().should('deep.equal', expectedNames);
  });
});

When('the user logs out', () => {
  inventoryPage.logout();
});

// The session must be gone, not just hidden: a protected page redirects to login again
Then('the session should be gone', () => {
  cy.url().should('not.include', '/inventory.html');
  loginPage.visitProtected('/inventory.html');
  loginPage.elements.errorMessage().should('contain.text', 'when you are logged in');
});
