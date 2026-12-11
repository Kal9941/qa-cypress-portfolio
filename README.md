# Cypress E2E Automation & Performance Portfolio (v4.0)

<p align="left">
  <a href="https://github.com/Kal9941/qa-cypress-portfolio/actions/workflows/cypress.yml" target="_blank" style="text-decoration: none;">
    <img src="https://img.shields.io/github/actions/workflow/status/Kal9941/qa-cypress-portfolio/cypress.yml?branch=main&label=Cypress%20Tests%20Pipeline&logo=github&style=for-the-badge" alt="Cypress Tests Pipeline Status" />
  </a>
  <img src="https://img.shields.io/badge/Node.js-v18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js Version" />
  <img src="https://img.shields.io/badge/Cypress-v13%2B-17202C?style=for-the-badge&logo=cypress&logoColor=white" alt="Cypress Version" />
  <img src="https://img.shields.io/badge/k6-Performance-7D64FF?style=for-the-badge&logo=k6&logoColor=white" alt="k6 Performance" />
  <img src="https://img.shields.io/badge/BDD-Cucumber%20Gherkin-23D96C?style=for-the-badge&logo=cucumber&logoColor=white" alt="Cucumber BDD" />
  <img src="https://img.shields.io/badge/AI%20Governance-.agents%20Framework-blueviolet?style=for-the-badge" alt="AI Governance" />
</p>

> **How to trigger a new execution in GitHub Actions:**
> 1. Click the status badge above to go directly to the **[Actions/Cypress E2E Tests Pipeline](https://github.com/Kal9941/qa-cypress-portfolio/actions/workflows/cypress.yml)** tab.
> 2. On the right side of the page, click the **Run workflow** button.
> 3. Select the target branch (`main`) and confirm by clicking **Run workflow**.

---

## ⚡ Executive Summary & Engineering ROI

This repository demonstrates a clean, production-grade test automation and performance framework designed for both executive scannability and deep engineering rigor.

| Capability / Metric | Technical Implementation | Value Delivered |
| :--- | :--- | :--- |
| **Unified Coverage** | **35 BDD scenarios** (login 12 · inventory 5 · cart 6 · checkout 5 · REST API 7) + Load Testing | Complete quality lifecycle across functional and non-functional layers |
| **BDD Architecture** | Gherkin `.feature` + Esbuild Preprocessor | High-speed compilation with clear human-readable business specs |
| **Performance SLA** | **k6 load test engine** ($p95 < 500\text{ms}$, error $< 1\%$) | Continuous validation of API responsiveness and throughput limits |
| **Dynamic Test Data** | `@faker-js/faker` synthetic data generation | Zero collision in checkout forms and mutation endpoints |
| **Independent Oracles** | Product catalog fixture (`products.json`) | Prices, 8% tax, totals and sort orders are computed from the catalog, never read from the screen under test |
| **Clean Observability** | Timestamped HTML reports + automatic UI screenshot hooks | Clean executive reporting without manual code clutter |
| **AI Agent Governance** | Governed by `.agents/` Hot/Cold framework rules | Deterministic agent memory and circuit breaker discipline |

---

## 🔍 Curated Code Tour (Architecture Deep Dive)

For technical recruiters and SDET hiring managers reviewing code craft and structure:

* **[cypress/pages/](cypress/pages/):** Strict Page Object Model implementations ([LoginPage.js](cypress/pages/1.LoginPage.js), [CartPage.js](cypress/pages/2.CartPage.js), [CheckoutPage.js](cypress/pages/3.CheckoutPage.js), [InventoryPage.js](cypress/pages/5.InventoryPage.js)) isolating `[data-test]` selectors from assertion logic.
* **[cypress/e2e/](cypress/e2e/):** Gherkin BDD specifications covering Authentication ([1.login.feature](cypress/e2e/1.login.feature)), Cart state management ([2.cart.feature](cypress/e2e/2.cart.feature)), Checkout transactions ([3.checkout.feature](cypress/e2e/3.checkout.feature)), full REST API lifecycle ([4.user_api.feature](cypress/e2e/4.user_api.feature)), and catalog sorting & logout ([5.inventory.feature](cypress/e2e/5.inventory.feature)).
* **[performance/user_api_load.js](performance/user_api_load.js):** k6 performance scenario evaluating API throughput and enforcing strict response-time SLA thresholds.
* **[cypress/support/e2e.js](cypress/support/e2e.js):** Global test harness managing automated screenshot capture on successful UI runs and test isolation hooks.
* **[cypress/e2e/v1_legacy/](cypress/e2e/v1_legacy/):** Preserved traditional JavaScript Cypress specs (`.cy.js`) demonstrating architectural evolution from v1.0 to v3.0 BDD.

---

## 🚀 Features & Scope

* **Behavior-Driven Development (BDD):** Feature scenarios written in Gherkin (`.feature`) using `@badeball/cypress-cucumber-preprocessor`, bridging technical specifications with business domain rules.
* **API Performance & Load Testing:** Integrated **k6** engine executing load scenarios against REST endpoints, measuring response times, throughput, and evaluating strict SLA thresholds ($p(95) < 500\text{ms}$, error rate $< 1\%$).
* **Dynamic Test Data Generation:** Integration with `@faker-js/faker` for non-deterministic test data (names, emails, postal codes, usernames) across UI checkout forms and API mutation payloads (`POST`/`PUT`).
* **Authentication & Security Module (12):** Validates successful logins, locked out and invalid credentials, empty inputs, the direct-access guard on protected pages, and security injection vectors (SQL Injection, XSS, payload length limits).
* **Inventory Module (5):** Validates the full product catalog against a fixture oracle, price and name sorting, and logout with proof that the session is really gone.
* **E-Commerce Cart Module (6):** Validates adding/removing single and multiple items, badge counter state synchronization, button state toggling, and cart persistence across a page reload.
* **End-to-End Checkout Module (5):** Validates the complete multi-item flow to order placement, item total / 8% tax / grand total against the catalog (in cents), and each required field.
* **REST API CRUD Module (7):** Full HTTP verb coverage (`GET` list and by id, `POST`, `PUT`, `PATCH`, `DELETE`), the `404` path for an unknown user, response status codes, payload structures, headers, and state passing using Cypress aliases (`@apiResponse`).
* **Page Object Model (POM):** Clean separation of DOM element locators and page interaction mechanisms from assertion logic.
* **Global Evidence Lifecycle:** Automated `afterEach` hook capturing viewport evidence for passed UI tests without polluting spec code with manual `cy.screenshot()` invocations.
* **Automated ISO Timestamped Reporting:** Generates clean HTML/JUnit reports with ISO 8601 timestamps (`report_YYYY-MM-dd_HH-mm-ss`), visual charts, and embedded screenshots archived in GitHub Actions artifacts.
* **Workspace Housekeeping:** Automated pre-test scripts (`rimraf`) cleaning stale execution artifacts prior to new runs.

---

## 🛠️ Tech Stack

* **E2E & API Framework:** [Cypress](https://www.cypress.io/)
* **Performance & Load Testing:** [k6 (Grafana)](https://k6.io/)
* **Design Patterns:** Page Object Model (POM) & BDD (Cucumber / Gherkin)
* **Language & Runtime:** JavaScript (Node.js)
* **Continuous Integration (CI/CD):** GitHub Actions
* **Reporting Engines:** `cypress-mochawesome-reporter`, `mocha-junit-reporter`
* **Target Applications:** [SauceDemo](https://www.saucedemo.com/) (Web E2E) & [JSONPlaceholder](https://jsonplaceholder.typicode.com) (REST API)
* **Utilities & Tooling:** `@faker-js/faker`, `@badeball/cypress-cucumber-preprocessor`, `@bahmutov/cypress-esbuild-preprocessor`, `dotenv`, `rimraf`

---

## 📁 Project Structure

```text
├── .github/
│   └── workflows/
│       └── cypress.yml            # GitHub Actions CI/CD Pipeline
├── cypress/
│   ├── e2e/
│   │   ├── v1_legacy/             # Preserved v1.0 traditional Cypress specs (.cy.js)
│   │   ├── 1.login.feature        # BDD Authentication & Security Features
│   │   ├── 2.cart.feature         # BDD Shopping Cart Features
│   │   ├── 3.checkout.feature     # BDD End-to-End Checkout Features
│   │   ├── 4.user_api.feature     # BDD REST API Integration Features
│   │   └── 5.inventory.feature    # BDD Catalog, Sorting & Logout Features
│   ├── pages/                     # Page Object Model (POM) Locator & Action Classes
│   │   ├── 1.LoginPage.js
│   │   ├── 2.CartPage.js
│   │   ├── 3.CheckoutPage.js
│   │   └── 5.InventoryPage.js
│   ├── fixtures/                  # Product catalog oracle (products.json)
│   ├── reports/                   # Generated Execution Reports & HTML Assets
│   └── support/                   # Step Definitions & Framework Extensions
│       ├── step_definitions/      # Gherkin Step Definitions mapping to UI/API actions
│       └── e2e.js
├── performance/                   # k6 Load & Performance Test Scripts
│   └── user_api_load.js
├── .gitignore                     # Excluded workspace artifacts
├── .cypress-cucumber-preprocessorrc.json  # Cucumber Preprocessor Configuration (steps, tag filtering)
├── cypress.config.js              # Cypress & Reporter Configurations
├── package-lock.json
├── package.json                   # Project Dependencies & Executable Scripts
└── README.md
```

---

## ⚙️ Prerequisites & Installation

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher), **Git**, and **k6** installed on your machine.

* **k6 Installation (Windows Winget):**
```powershell
winget install k6 --source winget
```

### 2. Install Dependencies
Clone the repository and install required npm packages:
```bash
git clone https://github.com/Kal9941/qa-cypress-portfolio.git
cd qa-cypress-portfolio
npm install
```

---

## 🧪 Executing Tests

### Execute All E2E & API BDD Test Suites (Headless CLI)
Triggers workspace cleanup, executes all BDD `.feature` specs, captures evidence, and builds timestamped HTML reports:
```bash
npm test
```

### Execute by Tag (Cucumber tag expressions)
Scenarios filtered out by the tag expression are omitted from the run (not reported as pending). Failed tests are retried up to 2 times in headless runs (`retries.runMode`).
```bash
npm run test:smoke        # @smoke — one happy path per feature
npm run test:regression   # @regression — every BDD feature
npx cypress run --env tags="@api"   # any tag expression
```

### Execute API Performance & Load Tests (k6)
Runs the k6 load simulation script measuring response latency, throughput, and SLA thresholds:
```bash
npm run test:performance
```

### Execute Specific Test Feature
```bash
npx cypress run --spec "cypress/e2e/4.user_api.feature"
```

### Execute Legacy v1.0 Suite
To run the traditional Cypress specification architecture preserved in `v1_legacy/`:
```bash
npx cypress run --spec "cypress/e2e/v1_legacy/*.cy.js"
```

### Open Cypress Interactive Test Runner (UI)
For visual debugging within the Cypress browser interface:
```bash
npx cypress open
```

---

## ⚙️ CI/CD Pipeline (GitHub Actions)

The repository integrates a GitHub Actions pipeline (`.github/workflows/cypress.yml`) that triggers automatically on every `push` or `pull_request` targeting `main`.
* **Headless Execution:** Runs the full suite in a containerized Linux environment.
* **Artifact Archiving:** Uploads Mochawesome HTML reports and failure screenshots directly to the Actions run summary.

---

## 🤖 AI Agent Governance (`.agents/`)

This portfolio repository integrates the **Agents Context Framework (ACF)**, a persistent memory architecture for AI coding assistants. Every master file is split by a `<!-- fim-quente -->` marker: the **hot zone** above it is loaded at session start, while the **cold zone** below it is opened on demand through each file's *Reading Map*.
* **`AGENTS.md`**: Operational guidelines, diagnostic budgets, and rules with permanent anchors (`[R-*]`).
* **`PROJECT_CONTEXT.md`**: System capabilities, API contracts, and a canonical inventory mapping every scenario to its exact line (`L:`).
* **`ROADMAP.md`**: Backlog priorities (P0, P1, P2) and session checkpoints.
* **`LOGS.md`**: Immutable log of deliveries and validation history.
* **`skills/`**: Generic agent skills (`inicia-contexto-projeto`, `atualiza-context`, `pre-commit`); project-specific rules live in `AGENTS.md` §6.

Lint the agent documentation rules anytime:
```bash
npm run docs:lint
```

---

## 📊 Test Reports

After executing `npm test`, individual HTML test reports featuring ISO 8601 timestamps (e.g., `report_2026-08-01_19-30-00.html`), visual execution graphs, and embedded screenshots are stored in:
```text
cypress/reports/html/
```

---

## 🔮 Roadmap & Project Evolution

* [x] **v1.0 — Architecture Foundation:** Complete Web E2E & REST API coverage with Page Object Model (POM) and GitHub Actions CI/CD.
* [x] **v2.0 — BDD & Dynamic Data:** Migration to Gherkin syntax (`.feature`) using Cucumber, Esbuild compilation, dynamic data with Faker.js, and clean reporting.
* [x] **v3.0 — Performance & Maturity:** Integration of k6 performance scripts, SLA thresholds, legacy preservation, and enterprise documentation.
* [x] **v4.0 — Coverage Parity & Agent Governance:** 35 BDD scenarios matching the functional coverage of the Playwright counterpart (`playwright-e2e-portfolio`), catalog-based oracles, and the `.agents/` base migrated to the Agents Context Framework.

Release notes for each version: [GitHub Releases](https://github.com/Kal9941/qa-cypress-portfolio/releases).

---

## 👤 Author

**Klismam Monteiro** — QA Automation Engineer
* **LinkedIn:** [klismam-monteiro](https://www.linkedin.com/in/klismam-monteiro-17bb37201)
* **GitHub:** [@Kal9941](https://github.com/Kal9941)
