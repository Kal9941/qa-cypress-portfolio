@regression
Feature: Node Tasks, Files & Shell Tests
  As a QA engineer
  I want tests to reach the file system and the Node process
  So that evidence and test data can cross the browser boundary safely

  Scenario: Should write the cart summary to disk and read it back
    Given the user is logged in and on the inventory page
    When the user adds "Sauce Labs Backpack" to the cart
    And the user adds "Sauce Labs Bike Light" to the cart
    And the user opens the cart
    And the cart summary is saved to disk
    Then the saved cart summary should list exactly "Sauce Labs Backpack, Sauce Labs Bike Light"

  Scenario: Should load the product catalog through a Node task
    When the catalog is read from disk through a Node task
    Then the catalog read by Node should match the catalog fixture

  Scenario: Should run a shell command and read its output
    When the shell command "node --version" is executed
    Then the command should exit with code 0 and print a Node version
