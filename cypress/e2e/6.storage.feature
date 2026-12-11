@regression
Feature: Browser Storage & Session Cookie Tests
  As a QA engineer
  I want to drive the cart and the session through browser storage
  So that the app state is proven independently of the UI that renders it

  # No cached session here: every scenario logs in (or fakes the session) from scratch

  Scenario: Should render cart items seeded directly in localStorage
    Given the user navigates to the login page
    And the user enters valid credentials
    When the cart is seeded in localStorage with "Sauce Labs Backpack, Sauce Labs Bike Light"
    And the user reloads the page
    Then the cart badge should display "2"
    When the user opens the cart
    Then the cart should list exactly "Sauce Labs Backpack, Sauce Labs Bike Light"

  Scenario: Should persist the cart in localStorage after adding items through the UI
    Given the user navigates to the login page
    And the user enters valid credentials
    When the user adds "Sauce Labs Bike Light" to the cart
    And the user adds "Sauce Labs Backpack" to the cart
    Then localStorage should hold exactly "Sauce Labs Bike Light, Sauce Labs Backpack" in the cart

  Scenario: Should redirect to login when the session cookie is removed
    Given the user navigates to the login page
    And the user enters valid credentials
    When the session cookie is removed
    And the user visits "/inventory.html"
    Then the user should not reach the inventory page
    And an error message containing "Epic sadface: You can only access '/inventory.html' when you are logged in." should be displayed

  Scenario: Should open the inventory when the session cookie is set manually
    Given the user navigates to the login page
    When the session cookie is set for the default user
    And the user visits "/inventory.html"
    Then the user should be redirected to the inventory page
    And the inventory should list every product of the catalog
