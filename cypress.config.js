const fs = require("fs");
const path = require("path");
const { defineConfig } = require("cypress");
const createBundler = require("@bahmutov/cypress-esbuild-preprocessor");
const { addCucumberPreprocessorPlugin } = require("@badeball/cypress-cucumber-preprocessor");
const { createEsbuildPlugin } = require("@badeball/cypress-cucumber-preprocessor/esbuild");

module.exports = defineConfig({
  reporter: 'cypress-multi-reporters',
  reporterOptions: {
    reporterEnabled: 'cypress-mochawesome-reporter, mocha-junit-reporter',
    mochaJunitReporterReporterOptions: {
      mochaFile: 'cypress/reports/junit/results-[hash].xml',
      toConsole: false,
    },
    cypressMochawesomeReporterReporterOptions: {
      charts: true,
      reportPageTitle: 'Cypress Test Report',
      embeddedScreenshots: true,
      inlineAssets: true,
      saveAllAttempts: false,
      reportDir: 'cypress/reports/html',
      overwrite: false,
      html: true,
      json: true,
      reportFilename: 'report_[datetime]',
      timestamp: 'yyyy-mm-dd_HH-MM-ss',
      code: false, // Disable code snippets in the report
    },
  },
  chromeWebSecurity: false,
  // Retries only in headless runs: absorbs public-AUT network blips without hiding failures while debugging
  retries: { runMode: 2, openMode: 0 },
  // Off by default: recording in Electron (Windows) makes cy.screenshot() hang (ROADMAP P2-07).
  // Turn on per run with `--config video=true`; `after:spec` then keeps only videos of failed specs
  video: false,
  // screenshotOnRunFailure keeps the Cypress default (true): native evidence on failure
  screenshotsFolder: 'cypress/screenshots',
  e2e: {
    baseUrl: process.env.BASE_URL || 'https://www.saucedemo.com',
    // Matches both BDD features and standard Cypress specs
    specPattern: ["cypress/e2e/*.feature", "cypress/e2e/*.cy.js"],
    // Excludes the v1_legacy folder from the default test run
    excludeSpecPattern: ["cypress/e2e/v1_legacy/**"],
    env: {
      CURRENT_USER: process.env.CURRENT_USER || 'standard_user',
      DEFAULT_PASSWORD: process.env.DEFAULT_PASSWORD || 'secret_sauce'
    },
    async setupNodeEvents(cypressOn, config) {
      // Cypress keeps only the last handler per event; cucumber, mochawesome and this file all
      // listen to before:run/after:spec/after:run, so chain them instead of overriding
      const on = require('cypress-on-fix')(cypressOn);

      // 1. Initialize Cucumber plugin FIRST to prevent event conflicts
      await addCucumberPreprocessorPlugin(on, config);

      // 2. Configure Esbuild bundler for parsing .feature files
      on(
        "file:preprocessor",
        createBundler({
          plugins: [createEsbuildPlugin(config)],
        })
      );

      // Node-side events: run banner, per-spec video cleanup and a terminal logger for specs
      // Firefox has no CDP to clear the HTTP cache per scenario (see 8.network.steps.js): product
      // images (`max-age=600`) would come from cache and never reach cy.intercept (ROADMAP P2-12)
      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'firefox') {
          launchOptions.preferences['browser.cache.disk.enable'] = false;
          launchOptions.preferences['browser.cache.memory.enable'] = false;
        }
        return launchOptions;
      });

      on('before:run', (details) => {
        console.log(`[run] ${details.specs.length} spec(s) on ${details.browser.displayName} ${details.browser.majorVersion}`);
      });

      on('after:spec', (spec, results) => {
        const hadFailure = results && results.tests.some((test) => test.attempts.some((attempt) => attempt.state === 'failed'));
        if (results && results.video && !hadFailure) fs.rmSync(results.video, { force: true });
      });

      on('after:run', (results) => {
        if (results && results.totalTests !== undefined) {
          console.log(`[run] ${results.totalPassed}/${results.totalTests} passed, ${results.totalFailed} failed`);
        }
      });

      on('task', {
        log(message) {
          console.log(message);
          return null;
        },
        // Reads the catalog fixture straight from disk on the Node side (no browser involved)
        readCatalogFromDisk() {
          const file = path.join(config.fixturesFolder, 'products.json');
          return JSON.parse(fs.readFileSync(file, 'utf8'));
        },
      });

      // 3. Initialize Mochawesome reporter LAST
      // This ensures it successfully catches the 'after:run' event and builds the HTML report
      require('cypress-mochawesome-reporter/plugin')(on);

      return config;
    },
  }, 
});