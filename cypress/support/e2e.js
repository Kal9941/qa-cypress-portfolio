// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'
// Register the cypress-mochawesome-reporter plugin
import 'cypress-mochawesome-reporter/register';

import { writeFailureDiagnostic } from './failureDiagnostics';

// API specs have no page to capture (BDD feature and its legacy mirror)
const API_SPEC = /(^|[/\\])4\.user_api\.(feature|cy\.js)$/;

// Global hook executed automatically after each individual test run
afterEach(function () {
  const test = this.currentTest;

  // PASS-* evidence: headless runs only (capturing in `cypress open` freezes the runner UI),
  // UI specs only — filtered by the exact spec path, not by a substring of the suite title
  if (test.state === 'passed' && !Cypress.config('isInteractive') && !API_SPEC.test(Cypress.spec.relative)) {
    // Short stabilization pause to allow I/O buffer clearance before file writing
    cy.wait(300);

    // Sanitize test title by replacing special characters
    const safeName = test.title.replace(/[^a-zA-Z0-9]/g, '-').substring(0, 60);

    // PASS evidence is best effort: a capture hang in Electron (ROADMAP P2-07) must not fail a test
    // that already passed — a failing hook plus retries corrupts the Cucumber preprocessor (P2-10).
    // Only screenshot errors are swallowed; any other hook error still fails the test.
    cy.once('fail', (err) => {
      if (!err.message.includes('cy.screenshot()')) throw err;
      Cypress.log({ name: 'evidence', message: `PASS screenshot skipped: ${err.message}` });
      return false;
    });

    cy.screenshot(`PASS-${safeName}`, {
      capture: 'viewport',
      overwrite: true,
    });
  }

  // Failures: Cypress takes the native screenshot (screenshotOnRunFailure); this adds error + URL + DOM
  if (test.state === 'failed') {
    writeFailureDiagnostic(test);
  }
});
