import { Before, After, Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import loginPage from '../../pages/1.LoginPage';
import cartPage from '../../pages/2.CartPage';
import inventoryPage from '../../pages/5.InventoryPage';

// Note: catalog, add-to-cart and cart badge steps are reused from 2.cart and 5.inventory step files.
// Mocking is allowed only in this @mocked feature (AGENTS.md [R-MOCK]).

// Measured 2026-12-11: product images are /assets/<name>-1200x1500-<hash>.jpg (6 on the inventory)
const PRODUCT_IMAGES = '**/assets/*-1200x1500-*.jpg';
const PRODUCT_IMAGE_COUNT = 6;
const USERS_API = 'https://jsonplaceholder.typicode.com/users';

// Product images are served with `Cache-Control: max-age=600`: a cached image never reaches the network,
// so cy.intercept cannot see it (measured: a spy waited for requests that never happened). Chromium
// browsers get a cleared, disabled HTTP cache for the duration of each @mocked scenario.
const setHttpCache = (enabled) => {
  if (!Cypress.isBrowser({ family: 'chromium' })) return;
  const send = (command, params) => Cypress.automation('remote:debugger:protocol', { command, params });
  cy.wrap(enabled ? null : send('Network.clearBrowserCache'), { log: false });
  cy.wrap(send('Network.setCacheDisabled', { cacheDisabled: !enabled }), { log: false });
};

Before({ tags: '@mocked' }, () => setHttpCache(false));
After({ tags: '@mocked' }, () => setHttpCache(true));

const waitForEveryProductImage = () => cy.wait(Array(PRODUCT_IMAGE_COUNT).fill('@productImage'));

// --- Arrange ------------------------------------------------------------------------------------

Given('the user has an active session as {string}', (username) => {
  cy.loginBySession(username, Cypress.env('DEFAULT_PASSWORD'));
});

Given('product image requests are spied on', () => {
  cy.intercept('GET', PRODUCT_IMAGES).as('productImage');
});

Given('product image requests answer with status {int}', (statusCode) => {
  cy.intercept('GET', PRODUCT_IMAGES, { statusCode, body: '' }).as('productImage');
});

Given('product image requests answer with the stub image', () => {
  cy.intercept('GET', PRODUCT_IMAGES, { fixture: 'stub-product.png' }).as('productImage');
});

Given('product image responses are delayed by {int} ms', (delay) => {
  // The real image still comes from the server; only its delivery to the page is held back
  Cypress.env('deliveredImages', 0);
  cy.intercept('GET', PRODUCT_IMAGES, (req) => {
    req.on('response', (res) => res.setDelay(delay));
    // Counts responses actually handed to the browser (after the delay)
    req.on('after:response', () => Cypress.env('deliveredImages', Cypress.env('deliveredImages') + 1));
  }).as('productImage');
});

Given('error reports to the tracker are stubbed', () => {
  // Measured: error_user failures are posted as multipart to submit.backtrace.io/<universe>/<token>/json
  cy.intercept('POST', 'https://submit.backtrace.io/**', { statusCode: 200, body: {} }).as('errorReport');
});

Given('the app error {string} is expected', (message) => {
  // Only the known error is tolerated; any other uncaught application error still fails the test
  cy.on('uncaught:exception', (err) => !err.message.includes(message));
});

Given('the users API answers with status {int}', (statusCode) => {
  cy.intercept('GET', USERS_API, { statusCode, body: { error: 'stubbed server error' } }).as('users');
});

Given('the real users API response is cut down to its first user', () => {
  cy.intercept('GET', USERS_API, (req) => {
    req.continue((res) => {
      Cypress.env('realUsersCount', res.body.length);
      // Measured on Cypress 15.19: assigning `res.body` is ignored here; `res.send` delivers the change
      res.send(res.body.slice(0, 1));
    });
  }).as('users');
});

// --- Act ----------------------------------------------------------------------------------------

When('the user opens the inventory page', () => {
  loginPage.visitProtected('/inventory.html');
});

Given('the user is on the cart page', () => {
  loginPage.visitProtected('/cart.html');
});

When('the user continues shopping', () => {
  cartPage.continueShopping();
});

When('the page requests the users API', () => {
  // The request must come from the page (cy.request bypasses cy.intercept)
  loginPage.visit();
  cy.window()
    .then((win) =>
      win.fetch(USERS_API).then((response) => response.json().then((body) => ({ status: response.status, body })))
    )
    .as('pageResponse');
});

// --- Assert -------------------------------------------------------------------------------------

Then('every product image should be fetched and rendered', () => {
  waitForEveryProductImage().each((interception) => {
    expect(interception.response.statusCode, interception.request.url).to.be.oneOf([200, 304]);
  });
  inventoryPage.getImageStates().should((states) => {
    expect(states).to.have.length(PRODUCT_IMAGE_COUNT);
    states.forEach((state) => expect(state.width, 'rendered image width').to.be.greaterThan(0));
  });
});

Then('every product image should be broken', () => {
  waitForEveryProductImage();
  // complete + naturalWidth 0 = the browser gave up on the image (not just "still loading")
  inventoryPage.getImageStates().should((states) => {
    expect(states).to.have.length(PRODUCT_IMAGE_COUNT);
    states.forEach((state) => expect(state).to.deep.equal({ complete: true, width: 0 }));
  });
});

Then('every product image should be {int} pixels wide', (width) => {
  waitForEveryProductImage();
  inventoryPage.getImageStates().should((states) => {
    expect(states).to.have.length(PRODUCT_IMAGE_COUNT);
    states.forEach((state) => expect(state.width).to.eq(width));
  });
});

// Network-level proof, not paint-level: Firefox can paint an image from its decoded-image cache
// before the (delayed) response arrives, so `naturalWidth` cannot tell "pending" apart (ROADMAP P2-12)
Then('no product image response should have arrived yet', () => {
  cy.wrap(null).then(() => {
    expect(Cypress.env('deliveredImages'), 'image responses delivered to the page').to.eq(0);
  });
});

Then('an error report containing {string} should be sent', (message) => {
  cy.wait('@errorReport').then(({ request, response }) => {
    expect(String(request.body)).to.include(message);
    expect(response.statusCode, 'answered by the stub, not the real tracker').to.eq(200);
  });
});

Then('the page should receive status {int}', (statusCode) => {
  cy.get('@pageResponse').its('status').should('eq', statusCode);
});

Then('the users API should have been called exactly once', () => {
  cy.get('@users.all').should('have.length', 1);
});

Then('the page should receive exactly {int} user with id {int}', (count, id) => {
  cy.get('@pageResponse').its('body').should((users) => {
    expect(users).to.have.length(count);
    expect(users[0]).to.have.property('id', id);
  });
});

Then('the real users API response should have had {int} users', (count) => {
  cy.wrap(null).should(() => expect(Cypress.env('realUsersCount')).to.eq(count));
});
