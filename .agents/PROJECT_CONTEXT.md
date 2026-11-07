# PROJECT_CONTEXT.md — Fonte Canônica de Arquitetura e Contexto

> Última varredura factual: 2026-09-26. Este documento reflete o estado do repositório na tag/versão `v3.0.0` (ver `package.json`).

---

## 1. Visão Geral e Arquitetura

Este repositório **não é** uma aplicação frontend própria — é um **framework de automação de testes (QA Portfolio)** construído em Cypress + Cucumber (BDD) + k6, que exerce como Aplicação Sob Teste (AUT):

- **AUT Web E2E:** [SauceDemo](https://www.saucedemo.com) — aplicação demo pública de e-commerce, stack não observável/não controlada por este repositório (fora do escopo de varredura de frontend).
- **AUT API:** [JSONPlaceholder](https://jsonplaceholder.typicode.com) — API REST fake pública, endpoint `/users`, sem persistência real de dados entre requisições.

Não há gerenciamento de estado de frontend, bibliotecas de componentes ou SSR a mapear, pois o repositório contém apenas o código de teste, não o código da aplicação.

**Design patterns adotados:**
- **BDD (Gherkin/Cucumber):** `@badeball/cypress-cucumber-preprocessor` + `@bahmutov/cypress-esbuild-preprocessor`. Specs primárias em `cypress/e2e/*.feature`.
- **Page Object Model (POM):** classes em `cypress/pages/*.js`, uma por página/fluxo de UI.
- **Legado preservado:** `cypress/e2e/v1_legacy/*.cy.js` — specs tradicionais Mocha/Cypress (v1.0, pré-BDD), mantidas para referência histórica, **excluídas do run padrão**.

**Estratégia de autenticação:** login via UI, refeito a cada cenário através do step `Given the user is logged in and on the inventory page` (`cypress/support/step_definitions/2.cart.steps.js:6`). **Não há uso de `cy.session()`** — nenhuma sessão é cacheada entre testes.

**Mocks/Intercepts:** não há uso de `cy.intercept` no repositório. Todos os testes de UI e API atingem serviços reais/públicos (sem stubbing de rede).

**Ferramenta de performance:** k6 (`performance/user_api_load.js`), executado fora do Cypress via `npm run test:performance`, com thresholds de SLA (`p95 < 500ms`, taxa de erro `< 1%`).

---

## 2. Configuração de Ambiente

Arquivo de referência: `.env.example` (raiz do repositório). Não existe `cypress.env.json` no repositório — as variáveis de ambiente de teste são injetadas via `process.env` dentro de `cypress.config.js` (bloco `e2e.env`), com defaults hardcoded caso a variável não esteja setada.

Chaves esperadas:

| Chave | Origem | Default (fallback em `cypress.config.js`) | Descrição |
|---|---|---|---|
| `BASE_URL` | `.env` / variável de ambiente do shell | `https://www.saucedemo.com` | URL base da AUT web, consumida em `e2e.baseUrl`. |
| `CURRENT_USER` | `.env` / `Cypress.env('CURRENT_USER')` | `standard_user` | Usuário de login válido do SauceDemo (conta demo, não sensível). |
| `DEFAULT_PASSWORD` | `.env` / `Cypress.env('DEFAULT_PASSWORD')` | `secret_sauce` | Senha de login válido do SauceDemo (credencial pública de demonstração, não é segredo real). |

Nenhuma credencial de produção ou dado sensível real está envolvido — trata-se de credenciais públicas de aplicações de demonstração.

---

## 3. Convenções de Diretórios

```
cypress/
├── e2e/
│   ├── 1.login.feature          # BDD — Autenticação & Segurança (10 cenários)
│   ├── 2.cart.feature           # BDD — Carrinho de compras (5 cenários)
│   ├── 3.checkout.feature       # BDD — Fluxo de checkout (2 cenários)
│   ├── 4.user_api.feature       # BDD — CRUD REST API (4 cenários)
│   └── v1_legacy/                # Specs .cy.js tradicionais — EXCLUÍDAS do run padrão
├── pages/                        # Page Object Model — locators + ações de UI
│   ├── 1.LoginPage.js
│   ├── 2.CartPage.js
│   └── 3.CheckoutPage.js
├── fixtures/                     # Fixtures estáticas (apenas example.json boilerplate, não utilizado)
├── reports/                      # Relatórios gerados (html/ Mochawesome, junit/ JUnit XML) — não versionar conteúdo gerado
├── screenshots/                  # Evidências de execução (PASS-*.png), geradas pelo hook global
└── support/
    ├── commands.js                # Comandos customizados (boilerplate padrão, nenhum implementado)
    ├── e2e.js                     # Hook global afterEach — captura de evidência
    └── step_definitions/          # Step definitions Cucumber, uma por feature
        ├── 1.login.steps.js
        ├── 2.cart.steps.js
        ├── 3.checkout.steps.js
        └── 4.user_api.steps.js

performance/
└── user_api_load.js              # Script k6 — load test do endpoint /users
```

Regras de mapeamento arquivo-a-arquivo: cada `N.<nome>.feature` corresponde a `N.<nome>.steps.js` e, quando aplicável, a `N.<nome>Page.js`. A numeração de prefixo (`1.`, `2.`, `3.`, `4.`) reflete ordem de dependência funcional (login → carrinho → checkout → API), não ordem alfabética arbitrária — preservar ao criar novos arquivos.

---

## 4. Inventário Canônico de Testes

Contagem estrita de blocos `Scenario` (BDD) e `it()` (legado), por varredura em 2026-09-26.

### 4.1 Suíte BDD ativa (`cypress/e2e/*.feature` — incluída no run padrão via `npm test`)

| Suíte / Arquivo | Contexto | Linha (L:XX) | Cenário de Teste | Status |
|---|---|---|---|---|
| `1.login.feature` | Authentication & Security Tests | L:9 | Should login successfully with valid credentials | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:13 | Should display an error message when logging in with invalid credentials | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:17 | Should display an error message when submitting empty credentials | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:21 | Should display an error message when submitting only the username | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:25 | Should display an error message when submitting only the password | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:29 | Should handle special characters input gracefully without breaking the UI | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:33 | Should prevent SQL Injection attempts and show authorization error | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:37 | Should prevent XSS attacks and render script tags as plain text | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:41 | Should handle excessively long input payloads gracefully | Ativo |
| `1.login.feature` | Authentication & Security Tests | L:45 | Should reject inputs containing only white spaces | Ativo |
| `2.cart.feature` | Shopping Cart & Badge Management Tests | L:9 | Should add an item to the cart and display it in the cart page | Ativo |
| `2.cart.feature` | Shopping Cart & Badge Management Tests | L:15 | Should remove an item from inside the cart page and clear badge count | Ativo |
| `2.cart.feature` | Shopping Cart & Badge Management Tests | L:22 | Should increment cart badge count accurately when adding multiple items | Ativo |
| `2.cart.feature` | Shopping Cart & Badge Management Tests | L:27 | Should toggle button state to "Remove" after adding an item to the cart | Ativo |
| `2.cart.feature` | Shopping Cart & Badge Management Tests | L:31 | Should remove an item directly from the inventory page and restore the Add to Cart button | Ativo |
| `3.checkout.feature` | Checkout Journey Tests | L:11 | Should complete a purchase successfully from cart to order confirmation | Ativo |
| `3.checkout.feature` | Checkout Journey Tests | L:16 | Should display an error message when submitting empty personal info in checkout | Ativo |
| `4.user_api.feature` | REST API - Users Endpoint Tests | L:6 | Should fetch list of users successfully (GET) | Ativo |
| `4.user_api.feature` | REST API - Users Endpoint Tests | L:11 | Should create a new user successfully (POST) | Ativo |
| `4.user_api.feature` | REST API - Users Endpoint Tests | L:16 | Should update user information successfully (PUT) | Ativo |
| `4.user_api.feature` | REST API - Users Endpoint Tests | L:21 | Should delete a user successfully (DELETE) | Ativo |

**Subtotal BDD ativo: 21 cenários.**

### 4.2 Suíte legada (`cypress/e2e/v1_legacy/*.cy.js` — excluída do run padrão via `excludeSpecPattern`)

| Suíte / Arquivo | Contexto | Linha (L:XX) | Cenário de Teste | Status |
|---|---|---|---|---|
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:9 | should login successfully with valid credentials | Ativo (Legado — não executa no `npm test`) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:21 | should display an error message when logging in with invalid credentials | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:35 | should display an error message when submitting empty credentials | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:45 | should display an error message when submitting only the username | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:59 | should display an error message when submitting only the password | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:73 | should handle special characters input gracefully without breaking the UI | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:84 | should prevent SQL Injection attempts and show authorization error | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:95 | should prevent XSS attacks and render script tags as plain text | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:106 | should handle excessively long input payloads gracefully | Ativo (Legado) |
| `v1_legacy/1.login.cy.js` | Authentication & Security Tests | L:117 | should reject inputs containing only white spaces | Ativo (Legado) |
| `v1_legacy/2.cart.cy.js` | Shopping Cart & Badge Management Tests | L:12 | should add an item to the cart and display it in the cart page | Ativo (Legado) |
| `v1_legacy/2.cart.cy.js` | Shopping Cart & Badge Management Tests | L:25 | should remove an item from inside the cart page and clear badge count | Ativo (Legado) |
| `v1_legacy/2.cart.cy.js` | Shopping Cart & Badge Management Tests | L:38 | should increment cart badge count accurately when adding multiple items | Ativo (Legado) |
| `v1_legacy/2.cart.cy.js` | Shopping Cart & Badge Management Tests | L:51 | should toggle button state to "Remove" after adding an item to the cart | Ativo (Legado) |
| `v1_legacy/2.cart.cy.js` | Shopping Cart & Badge Management Tests | L:63 | should remove an item directly from the inventory page and restore the Add to Cart button | Ativo (Legado) |
| `v1_legacy/3.checkout.cy.js` | Checkout Journey Tests | L:13 | should complete a purchase successfully from cart to order confirmation | Ativo (Legado) |
| `v1_legacy/3.checkout.cy.js` | Checkout Journey Tests | L:30 | should display an error message when submitting empty personal info in checkout | Ativo (Legado) |
| `v1_legacy/4.user_api.cy.js` | API REST - Users Endpoint Tests | L:4 | should fetch list of users successfully (GET) | Ativo (Legado) |
| `v1_legacy/4.user_api.cy.js` | API REST - Users Endpoint Tests | L:18 | should create a new user successfully (POST) | Ativo (Legado) |
| `v1_legacy/4.user_api.cy.js` | API REST - Users Endpoint Tests | L:40 | should update user information successfully (PUT) | Ativo (Legado) |
| `v1_legacy/4.user_api.cy.js` | API REST - Users Endpoint Tests | L:60 | should delete a user successfully (DELETE) | Ativo (Legado) |

**Subtotal legado: 21 blocos `it()`.**

### 4.3 Resumo Quantitativo

- **Total de blocos de teste no repositório: 42** (21 Scenarios BDD + 21 `it()` legados).
- **Total efetivamente executado por `npm test`: 21** (suíte BDD; legado excluído por `excludeSpecPattern` em `cypress.config.js`).
- **Ocorrências de `.only`/`.skip`: 0** (confirmado por varredura em `cypress/e2e/` e `cypress/support/`).
- **Cobertura por módulo (BDD ativo):** Autenticação/Segurança 10 · Carrinho 5 · Checkout 2 · API REST 4.
