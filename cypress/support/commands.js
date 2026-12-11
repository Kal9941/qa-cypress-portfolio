// Custom commands — each one is used by a real Page Object or step (no showcase-only code).
// https://on.cypress.io/custom-commands
import loginPage from '../pages/1.LoginPage';

// Query: retried like cy.get, so assertions chained on it keep retrying until the element matches
Cypress.Commands.addQuery('getByTestId', function (testId, options = {}) {
  const getFn = cy.now('get', `[data-test="${testId}"]`, options);
  return (subject) => getFn(subject);
});

// Child command: yields the trimmed visible text of every element in the subject, in DOM order
Cypress.Commands.add('texts', { prevSubject: 'element' }, ($elements) =>
  Cypress._.map($elements, (el) => el.innerText.trim())
);

// Parent command: UI login delegated to the Page Object (selectors stay in cypress/pages)
Cypress.Commands.add('login', (username, password) => {
  loginPage.login(username, password);
});

// Cached UI login for background steps: logs in once per user and restores cookies/storage for the
// next scenarios. The login feature itself never uses it, so auth regressions are not masked.
// The session is saved right after login (empty cart) and testIsolation clears state between
// scenarios before restoring it, so cart contents do not leak.
Cypress.Commands.add('loginBySession', (username, password) => {
  cy.session(
    [username],
    () => {
      loginPage.visit();
      cy.login(username, password);
      cy.url().should('include', '/inventory.html');
    },
    {
      validate() {
        cy.getCookie('session-username').its('value').should('eq', username);
      },
      cacheAcrossSpecs: true,
    }
  );
});

// Overwrite: `{ sensitive: true }` types the real value but shows a mask in the Command Log.
// Without the option the original command runs untouched.
Cypress.Commands.overwrite('type', (originalFn, element, text, options = {}) => {
  if (!options.sensitive) return originalFn(element, text, options);

  const { sensitive, ...typeOptions } = options;
  Cypress.log({ $el: element, name: 'type', message: '********' });
  return originalFn(element, text, { ...typeOptions, log: false });
});
