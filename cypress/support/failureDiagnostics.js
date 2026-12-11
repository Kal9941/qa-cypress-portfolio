// Failure diagnostic: one text file per failed test with the error, the spec, the page URL and
// the start of the live DOM — evidence that the screenshot alone does not carry.
// Output: cypress/reports/failures/<test>.txt (git-ignored with the rest of cypress/reports/).

const DOM_EXCERPT_LIMIT = 5000;

export function writeFailureDiagnostic(test) {
  const safeName = test.title.replace(/[^a-zA-Z0-9]/g, '-').substring(0, 60);
  const error = test.err ? test.err.message : 'Unknown error';

  cy.window({ log: false }).then((win) => {
    const report = [
      `Test:  ${test.fullTitle()}`,
      `Spec:  ${Cypress.spec.relative}`,
      `URL:   ${win.location.href}`,
      `Error: ${error}`,
      '',
      `--- DOM (first ${DOM_EXCERPT_LIMIT} chars) ---`,
      win.document.body ? win.document.body.outerHTML.substring(0, DOM_EXCERPT_LIMIT) : '(no document body)',
    ].join('\n');

    cy.writeFile(`cypress/reports/failures/${safeName}.txt`, report, { log: false });
  });
}
