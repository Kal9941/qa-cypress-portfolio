import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { faker } from '@faker-js/faker';
import cartPage from '../../pages/2.CartPage';
import checkoutPage from '../../pages/3.CheckoutPage';

// Note: The steps "Given the user is logged in and on the inventory page"
// and "When the user adds the backpack to the cart" are automatically reused
// from the 2.cart.steps.js file.

// Background Navigation
Given('the user navigates to the checkout page', () => {
  cartPage.openCart();
  cartPage.clickCheckout();
});

// Successful Checkout Flow with dynamic data
When('the user fills the checkout information with dynamic valid data', () => {
  // Generate random dummy data using faker
  const dynamicFirstName = faker.person.firstName();
  const dynamicLastName = faker.person.lastName();
  const dynamicPostalCode = faker.location.zipCode();

  checkoutPage.fillInformation(dynamicFirstName, dynamicLastName, dynamicPostalCode);
  checkoutPage.clickContinue();
});

When('the user finishes the checkout process', () => {
  checkoutPage.clickFinish();
});

Then('a confirmation message {string} should be displayed', (expectedMessage) => {
  checkoutPage.elements.completeHeader()
    .should('be.visible')
    .and('have.text', expectedMessage);
});

// Error Handling Flow
When('the user tries to continue without filling the information', () => {
  checkoutPage.clickContinue();
});

Then('an error message containing {string} should be displayed on the checkout page', (expectedMessage) => {
  checkoutPage.elements.errorMessage()
    .should('be.visible')
    .and('contain.text', expectedMessage);
});

// Required fields: every field is filled except the one under test
When('the user submits the checkout information without the {string}', (omittedField) => {
  const customer = {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    postalCode: faker.location.zipCode()
  };
  delete customer[omittedField];

  checkoutPage.fillCustomer(customer);
  checkoutPage.clickContinue();
});

Then('the user should remain on the checkout information step', () => {
  cy.url().should('include', '/checkout-step-one.html');
});

// Order overview: expected values come from the catalog fixture, never from the screen under test
Then('the order overview should list exactly {string}', (expectedList) => {
  const expectedNames = expectedList.split(',').map((name) => name.trim());
  checkoutPage.getItemNames().should('deep.equal', expectedNames);
});

Then('the item total, tax and grand total should match the catalog prices', () => {
  cy.fixture('products').then(({ products, taxRate }) => {
    checkoutPage.getItemNames().then((names) => {
      // Work in cents to avoid floating point drift
      const expectedItemTotal = names.reduce((sum, name) => {
        const product = Cypress._.find(products, { name });
        expect(product, `catalog entry for "${name}"`).to.exist;
        return sum + toCents(product.price);
      }, 0);
      const expectedTax = Math.round(expectedItemTotal * taxRate);

      checkoutPage.getSummary().then(({ itemTotal, tax, total }) => {
        expect(toCents(itemTotal), 'item total (cents)').to.eq(expectedItemTotal);
        expect(toCents(tax), 'tax (cents)').to.eq(expectedTax);
        expect(toCents(total), 'grand total (cents)').to.eq(expectedItemTotal + expectedTax);
      });
    });
  });
});

function toCents(value) {
  return Math.round(value * 100);
}
