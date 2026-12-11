@regression @mocked
Feature: Network Interception Tests
  As a QA engineer
  I want to spy on, stub and delay network traffic with cy.intercept
  So that loading, failure and third-party paths are tested without depending on the real network
  # The only feature allowed to mock (AGENTS.md [R-MOCK]); features 1-7 hit the real services

  Scenario: Should wait for every product image to load
    Given the user has an active session as "standard_user"
    And product image requests are spied on
    When the user opens the inventory page
    Then every product image should be fetched and rendered

  Scenario: Should show broken images when image requests fail
    Given the user has an active session as "standard_user"
    And product image requests answer with status 404
    When the user opens the inventory page
    Then every product image should be broken
    And the inventory should list every product of the catalog

  Scenario: Should replace product images with a stub fixture
    Given the user has an active session as "standard_user"
    And product image requests answer with the stub image
    When the user opens the inventory page
    Then every product image should be 40 pixels wide

  Scenario: Should render product names before slow images arrive
    # SPA navigation, not cy.visit: cy.visit waits for the page load event, which Firefox fires only
    # after images inserted during load arrive, hiding the window this scenario measures (ROADMAP P2-12)
    Given the user has an active session as "standard_user"
    And the user is on the cart page
    And product image responses are delayed by 3000 ms
    When the user continues shopping
    Then the inventory should list every product of the catalog
    And no product image response should have arrived yet
    And every product image should be fetched and rendered

  Scenario: Should send the error report without reaching the real tracker
    Given the user has an active session as "error_user"
    And error reports to the tracker are stubbed
    And the app error "Failed to add item to the cart." is expected
    When the user opens the inventory page
    And the user adds "Sauce Labs Bolt T-Shirt" to the cart
    Then an error report containing "Failed to add item to the cart." should be sent
    And the cart badge should not exist

  Scenario: Should surface a server error from a stubbed users API
    Given the users API answers with status 500
    When the page requests the users API
    Then the page should receive status 500
    And the users API should have been called exactly once

  Scenario: Should modify a real API response before the page reads it
    Given the real users API response is cut down to its first user
    When the page requests the users API
    Then the page should receive exactly 1 user with id 1
    And the real users API response should have had 10 users
