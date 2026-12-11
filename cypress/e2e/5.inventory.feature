@regression
Feature: Inventory Catalog, Sorting & Session Tests
  As an authenticated user of SauceDemo
  I want to browse and sort the product catalog and end my session
  So that I can find products and leave the store securely

  Background:
    Given the user is logged in and on the inventory page

  Scenario: Should list the full product catalog
    Then the inventory should list every product of the catalog

  @smoke
  Scenario: Should sort products by price from low to high
    When the user sorts the products by "Price (low to high)"
    Then the product prices should be sorted in "ascending" order

  Scenario: Should sort products by price from high to low
    When the user sorts the products by "Price (high to low)"
    Then the product prices should be sorted in "descending" order

  Scenario: Should sort products by name from Z to A
    When the user sorts the products by "Name (Z to A)"
    Then the product names should be in reverse alphabetical order of the catalog

  Scenario: Should log out and return to the login page
    When the user logs out
    Then the login button should be visible
    And the session should be gone
