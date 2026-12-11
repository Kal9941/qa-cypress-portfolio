import { When, Then } from '@badeball/cypress-cucumber-preprocessor';
import cartPage from '../../pages/2.CartPage';

// Note: login, add-to-cart and open-cart steps are reused from 2.cart.steps.js (global registry).

// Written under cypress/reports/, which is git-ignored and cleaned before every `npm test`
const CART_SUMMARY_FILE = 'cypress/reports/cart-summary.json';

When('the cart summary is saved to disk', () => {
  cartPage.getItemNames().then((items) => {
    cy.writeFile(CART_SUMMARY_FILE, { savedAt: new Date().toISOString(), items });
  });
});

Then('the saved cart summary should list exactly {string}', (expectedList) => {
  const expectedItems = expectedList.split(',').map((name) => name.trim());
  cy.readFile(CART_SUMMARY_FILE).its('items').should('deep.equal', expectedItems);
});

When('the catalog is read from disk through a Node task', () => {
  cy.task('readCatalogFromDisk').as('diskCatalog');
  cy.fixture('products').as('catalog');
});

Then('the catalog read by Node should match the catalog fixture', () => {
  cy.get('@diskCatalog').then((diskCatalog) => {
    cy.get('@catalog').should('deep.equal', diskCatalog);
  });
  cy.get('@diskCatalog').its('products').should('have.property', 'sauce-labs-backpack');
});

When('the shell command {string} is executed', (command) => {
  cy.exec(command).as('commandResult');
});

Then('the command should exit with code 0 and print a Node version', () => {
  cy.get('@commandResult').its('exitCode').should('eq', 0);
  cy.get('@commandResult').its('stdout').should('match', /^v\d+\.\d+\.\d+/);
});
