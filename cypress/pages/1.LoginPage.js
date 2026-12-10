class LoginPage {
  elements = {
    usernameInput: () => cy.get('[data-test="username"]'),
    passwordInput: () => cy.get('[data-test="password"]'),
    loginButton: () => cy.get('[data-test="login-button"]'),
    errorMessage: () => cy.get('[data-test="error"]')
  };

  visit() {
    cy.visit('/');
  }

  // SauceDemo is a SPA: a cold load of any inner route answers HTTP 404 and the app still
  // renders it, applying its own session guard. The status is not the behavior under test.
  visitProtected(path) {
    cy.visit(path, { failOnStatusCode: false });
  }

  // Opens a protected page with no session cookie, so the app guard must redirect to login
  visitWithoutSession(path) {
    cy.clearCookies();
    this.visitProtected(path);
  }

  login(username, password) {
    this.elements.usernameInput().clear().type(username);
    // Avoid printing passwords in Cypress command log
    this.elements.passwordInput().clear().type(password, { log: false });
    this.elements.loginButton().click();
  }
}

export default new LoginPage();