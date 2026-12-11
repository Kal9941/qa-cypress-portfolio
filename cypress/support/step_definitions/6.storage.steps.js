import { When, Then } from '@badeball/cypress-cucumber-preprocessor';
import loginPage from '../../pages/1.LoginPage';
import cartPage from '../../pages/2.CartPage';

// Note: login, reload, cart badge/list and inventory steps are reused from 1.login, 2.cart and
// 5.inventory step files (global step registry).

// Product names are resolved to the app's cart ids through the catalog fixture (measured ids)
const toCartIds = (list, products) =>
  list.split(',').map((name) => {
    const product = Cypress._.find(products, { name: name.trim() });
    expect(product, `catalog entry for "${name.trim()}"`).to.have.property('id');
    return product.id;
  });

When('the cart is seeded in localStorage with {string}', (productList) => {
  cy.fixture('products').then(({ products }) => {
    cartPage.seedCart(toCartIds(productList, products));
  });
});

Then('localStorage should hold exactly {string} in the cart', (productList) => {
  cy.fixture('products').then(({ products }) => {
    cartPage.readCart().should('deep.equal', toCartIds(productList, products));
  });
});

When('the session cookie is removed', () => {
  loginPage.clearSessionCookie();
});

When('the session cookie is set for the default user', () => {
  loginPage.setSessionCookie(Cypress.env('CURRENT_USER'));
});

When('the user visits {string}', (path) => {
  loginPage.visitProtected(path);
});
