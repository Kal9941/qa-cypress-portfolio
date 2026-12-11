# 🌲 Cypress Portfolio — Web E2E, REST API & k6 Performance

[![CI](https://img.shields.io/github/actions/workflow/status/Kal9941/qa-cypress-portfolio/cypress.yml?branch=main&label=CI&logo=github&style=for-the-badge)](https://github.com/Kal9941/qa-cypress-portfolio/actions/workflows/cypress.yml)
![Cypress](https://img.shields.io/badge/Cypress-15-17202C?style=for-the-badge&logo=cypress&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Node%2020%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Cucumber](https://img.shields.io/badge/BDD-Cucumber-23D96C?style=for-the-badge&logo=cucumber&logoColor=white)
![k6](https://img.shields.io/badge/k6-Performance-7D64FF?style=for-the-badge&logo=k6&logoColor=white)
[![AI Governance](https://img.shields.io/badge/AI%20Governance-ACF-blueviolet?style=for-the-badge)](#-ai-agent-governance-agents)

> **70 tests** (49 BDD scenarios in the default run + the 21-spec v1.0 suite kept as legacy) · [SauceDemo](https://www.saucedemo.com) (web) and [JSONPlaceholder](https://jsonplaceholder.typicode.com) (REST API) · Cypress + Cucumber + k6 · the Cypress counterpart of [playwright-e2e-portfolio](https://github.com/Kal9941/playwright-e2e-portfolio) and [selenium-java-cucumber-suite](https://github.com/Kal9941/selenium-java-cucumber-suite), with the same functional scope.

---

## ⚡ Executive Summary

| Capability | Implementation | Result |
| :--- | :--- | :--- |
| **BDD coverage** | Gherkin features: Login 12 · Inventory 5 · Cart 6 · Checkout 5 · REST API 7 · Storage 4 · Node & files 3 · Network 7 | **49 scenarios** in the default run |
| **Security & negative paths** | SQL injection, XSS and oversized inputs, protected-page guard, logout that proves the session is gone | 12 login scenarios, 5 of them security payloads |
| **Independent oracles** | Expected prices, 8% tax and totals computed from a catalog fixture, compared in cents | Checkout math is verified, not copied from the screen |
| **Performance SLA** | k6 load stages on `GET /users` | The run fails when p95 goes above 500 ms or the error rate above 1% |
| **Maintainable architecture** | Selectors only in Page Objects (`data-test`), thin steps, custom commands added only when a test uses them | 4 custom commands, one of each Cypress kind (query, child, parent, overwrite) |
| **CI** | GitHub Actions on every push and pull request | HTML (Mochawesome) and JUnit reports kept as artifacts |
| **AI agent governance** | [Agents Context Framework](https://github.com/Kal9941/agents-context-framework) hot/cold memory in `.agents/` | Startup context 44% smaller than the full memory ([measured](https://github.com/Kal9941/agents-context-framework#-measured-on-the-production-projects)) |

---

## 🔍 Code Tour

* **[`cypress/pages/`](cypress/pages/):** Page Objects. They are the only place that holds selectors and UI actions.
* **[`cypress/e2e/`](cypress/e2e/):** Gherkin specifications, one feature per business area.
* **[`cypress/support/step_definitions/`](cypress/support/step_definitions/):** thin step definitions that connect Gherkin steps to Page Objects and API calls.
* **[`cypress/support/commands.js`](cypress/support/commands.js):** custom commands (v5.0).
* **[`cypress/fixtures/products.json`](cypress/fixtures/products.json):** the catalog oracle (names, prices in cents, tax rate).
* **[`performance/user_api_load.js`](performance/user_api_load.js):** k6 load scenario with SLA thresholds.
* **[`cypress.config.js`](cypress.config.js):** reporters, retries, legacy exclusion and preprocessor setup.

---

## 🏗️ Architecture

Page Object Model + Cucumber: Gherkin features describe behavior, thin step definitions call Page Objects (UI) or `cy.request` (API), and the expected values come from the catalog fixture, never from the screen under test.

### 📁 Project Structure

```text
├── .github/workflows/cypress.yml        # CI pipeline (GitHub Actions)
├── .agents/                             # Rulebook and backlog for AI-assisted development
├── cypress/
│   ├── e2e/
│   │   ├── 1.login.feature              # Authentication & security
│   │   ├── 2.cart.feature               # Shopping cart
│   │   ├── 3.checkout.feature           # End-to-end checkout
│   │   ├── 4.user_api.feature           # REST API CRUD
│   │   ├── 5.inventory.feature          # Catalog, sorting & logout
│   │   ├── 6.storage.feature            # localStorage cart & session cookie
│   │   ├── 7.node_files.feature         # Node task, file I/O & shell
│   │   ├── 8.network.feature            # cy.intercept: spy, stub, delay (@mocked)
│   │   └── v1_legacy/                   # Original v1.0 .cy.js specs (excluded from default run)
│   ├── pages/                           # Page Object Model
│   ├── fixtures/products.json           # Catalog oracle
│   └── support/
│       ├── step_definitions/            # Cucumber step definitions
│       ├── commands.js                  # Custom commands
│       └── e2e.js                       # Global hooks
├── performance/user_api_load.js         # k6 load test
├── .cypress-cucumber-preprocessorrc.json # Step paths and tag filtering
└── cypress.config.js                    # Cypress, reporters and retries
```

### 🧩 Custom Commands (v5.0)

| Command | Type | Where it is used | Why |
| :--- | :--- | :--- | :--- |
| `cy.getByTestId(id)` | Query (`addQuery`) | [`1.LoginPage.js`](cypress/pages/1.LoginPage.js) | Retries like `cy.get`, so chained assertions keep retrying |
| `.texts()` | Child | Cart, Checkout and Inventory Page Objects | Gets the trimmed visible text of a list, in DOM order |
| `cy.login(user, pass)` | Parent | [`2.cart.steps.js`](cypress/support/step_definitions/2.cart.steps.js) | Shared login step that still goes through the Page Object |
| `type(..., { sensitive: true })` | Overwrite | Password field | Types the real value but hides it in the Command Log |

Source: [`cypress/support/commands.js`](cypress/support/commands.js)

### 🛠️ Tech Stack

* **Testing:** Cypress 15, `@badeball/cypress-cucumber-preprocessor`, k6
* **Build:** esbuild (`@bahmutov/cypress-esbuild-preprocessor`)
* **Data:** `@faker-js/faker`, JSON fixtures
* **Reporting:** `cypress-multi-reporters`, `cypress-mochawesome-reporter`, `mocha-junit-reporter`
* **CI/CD:** GitHub Actions
* **Language:** JavaScript (Node.js)

---

## 🧪 Test Distribution

| Suite | Scenarios | What it validates |
| :--- | :---: | :--- |
| [`1.login.feature`](cypress/e2e/1.login.feature) | 12 | Valid login, locked-out and invalid users, empty fields, protected-page guard, SQL injection / XSS / oversized inputs |
| [`5.inventory.feature`](cypress/e2e/5.inventory.feature) | 5 | Full catalog compared with the fixture, sorting by price and name, logout with session invalidation |
| [`2.cart.feature`](cypress/e2e/2.cart.feature) | 6 | Adding and removing single and multiple items, badge counter, button state, cart kept after reload |
| [`3.checkout.feature`](cypress/e2e/3.checkout.feature) | 5 | Multi-item order, item total / 8% tax / grand total checked against the catalog, required-field validation |
| [`4.user_api.feature`](cypress/e2e/4.user_api.feature) | 7 | `GET` (list and by id), `POST`, `PUT`, `PATCH`, `DELETE`, `404` for an unknown user, status codes, headers, payload structure |
| [`6.storage.feature`](cypress/e2e/6.storage.feature) | 4 | Cart seeded and read through `localStorage`, session cookie removed and set by hand (`cy.setCookie` / `cy.clearCookie`) |
| [`7.node_files.feature`](cypress/e2e/7.node_files.feature) | 3 | Cart summary written and read back (`cy.writeFile` / `cy.readFile`), catalog loaded by a Node task (`cy.task`), shell command output (`cy.exec`) |
| [`8.network.feature`](cypress/e2e/8.network.feature) | 7 | `cy.intercept` in the only mocked feature: image spying, 404 and stub images, delayed responses, error report to a stubbed tracker, stubbed 500 and a modified real API response |
| [`performance/user_api_load.js`](performance/user_api_load.js) | k6 | Load stages on `GET /users` with SLA thresholds (p95 < 500 ms, errors < 1%) |
| **Total** | **49** | BDD scenarios in the default run; with the 21 legacy specs below, 70 tests in the repository |

The repository also keeps the original **v1.0 suite** (21 plain `.cy.js` specs in [`cypress/e2e/v1_legacy/`](cypress/e2e/v1_legacy/)) to show how the architecture evolved. It is excluded from the default run.

---

## ⚙️ Getting Started

**Prerequisites:** Node.js 20+, Git and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (only for the performance test).

```bash
git clone https://github.com/Kal9941/qa-cypress-portfolio.git
cd qa-cypress-portfolio
npm install
```

On Windows, k6 can be installed with `winget install k6 --source winget`.

### Running the Tests

| Command | What it runs |
| :--- | :--- |
| `npm test` | Full BDD suite, headless (cleans old reports first) |
| `npm run test:smoke` | `@smoke`: one critical path per feature |
| `npm run test:regression` | `@regression`: every BDD feature |
| `npx cypress run --env tags="@api"` | Any Cucumber tag expression |
| `npx cypress run --spec "cypress/e2e/4.user_api.feature"` | A single feature |
| `npm run test:performance` | k6 load test with SLA thresholds |
| `npx cypress run --spec "cypress/e2e/v1_legacy/*.cy.js"` | Legacy v1.0 suite |
| `npx cypress open` | Interactive Test Runner |

Scenarios removed by a tag filter are left out of the run (they do not show up as pending). In headless runs, failed tests are retried up to 2 times.

### 📊 Test Reports

Each `npm test` run produces:

* **HTML report** (Mochawesome) in `cypress/reports/html/`, with charts, timestamped as `report_YYYY-MM-DD_HH-mm-ss`, and screenshots of passed UI tests embedded;
* **JUnit XML** in `cypress/reports/junit/`, ready for any CI dashboard.

Automatic screenshots and diagnostics **on failure** are part of v5.0 F1.

---

## 🔄 CI/CD

[GitHub Actions](.github/workflows/cypress.yml) runs the suite on every `push` and `pull_request` to `main`, on Ubuntu with Node.js 24. Mochawesome HTML and JUnit XML reports are uploaded as build artifacts. You can also start a run manually: open the **[Actions tab](https://github.com/Kal9941/qa-cypress-portfolio/actions/workflows/cypress.yml)** → **Run workflow** → `main`.

A multi-browser matrix (Chrome, Firefox, Edge) is planned for v5.0 F6.

---

## 🤖 AI Agent Governance (`.agents/`)

AI coding agents work on this repository under the [Agents Context Framework](https://github.com/Kal9941/agents-context-framework): rules, system facts, backlog and history live in four files, each split into a hot part read at every session start and a cold part opened on demand.

| File | Holds |
| :--- | :--- |
| [`AGENTS.md`](.agents/AGENTS.md) | operating rules with stable anchors (`[R-*]`): evidence before any fix, a diagnostic budget, strict POM, no static waits, the README standard |
| [`PROJECT_CONTEXT.md`](.agents/PROJECT_CONTEXT.md) | system facts, API contracts and an inventory that maps each scenario to its line |
| [`ROADMAP.md`](.agents/ROADMAP.md) | prioritized backlog (P0–P2) and work in progress |
| [`LOGS.md`](.agents/LOGS.md) | what was validated and delivered, and what was removed on purpose |

Session skills in `.agents/skills/`: `inicia-contexto-projeto`, `atualiza-context`, `pre-commit`. `npm run docs:lint` checks the structure.

---

## 🔮 Roadmap

* [x] **v1.0 — Foundation:** Web E2E & REST API coverage with Page Object Model and GitHub Actions CI/CD.
* [x] **v2.0 — BDD & dynamic data:** Gherkin `.feature` specs with Cucumber, esbuild compilation, Faker test data and HTML reports.
* [x] **v3.0 — Performance & maturity:** k6 load scripts with SLA thresholds and the v1.0 suite kept as legacy.
* [x] **v4.0 — Coverage parity & agent governance:** 35 BDD scenarios matching the functional coverage of [playwright-e2e-portfolio](https://github.com/Kal9941/playwright-e2e-portfolio), catalog-based oracles and the `.agents/` base.
* [ ] **v5.0 — Cypress feature depth:** seven phases, each one exercising more of Cypress inside real-domain tests:
  * **F1 Foundation:** custom commands (query, child, parent, overwrite), tags + filtering, retries, failure evidence, Node events.
  * **F2 Session & state:** `cy.session` cached login, `localStorage` and cookies, `cy.task`, file I/O and `cy.exec`.
  * **F3 Network:** `cy.intercept` spying, stubbing, forced errors, delays and modified responses in a dedicated `@mocked` feature.
  * **F4 Responsive & interaction:** `cy.viewport` presets, `cy.press`, `.within`, `.each`, `.invoke`/`.its`, `.trigger`.
  * **F5 Quality layers:** accessibility with `cypress-axe`, visual regression baselines.
  * **F6 Cross-browser CI:** official `cypress-io/github-action` with a Chrome / Firefox / Edge matrix.
  * **F7 Release:** Cypress feature index (feature → file → scenario) and `v5.0.0`.

Release notes: [GitHub Releases](https://github.com/Kal9941/qa-cypress-portfolio/releases)

---

## 👤 Author

**Klismam Monteiro** — QA Automation Engineer
* **LinkedIn:** [klismam-monteiro](https://www.linkedin.com/in/klismam-monteiro-17bb37201)
* **GitHub:** [@Kal9941](https://github.com/Kal9941)
* **Email:** [klismammonteiro1994@gmail.com](mailto:klismammonteiro1994@gmail.com)

**License:** distributed under the MIT License — see [LICENSE](LICENSE).
