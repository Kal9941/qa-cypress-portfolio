# Release v5.0.0 — Vitrine Cypress · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transformar o `qa-cypress-portfolio` numa vitrine do repertório máximo do Cypress para recrutadores, sem quebrar os 35 Scenarios atuais.

**Architecture:** Híbrido (abordagem C do spec): infra transversal aplicada à suíte atual (comandos, sessão, tags, retries, evidência, eventos Node, CI) + features novas numeradas `6`–`12` só para recursos que pedem cenário próprio + índice "Recurso → arquivo + cenário" no README. Sete fases, uma branch/PR cada.

**Tech Stack:** Cypress `^15.19`, `@badeball/cypress-cucumber-preprocessor` `^26` (tags/filter), esbuild, Mochawesome + JUnit, `cypress-axe` (novo), plugin de snapshot visual (novo, escolha do construtor), GitHub Actions com `cypress-io/github-action`.

**Spec:** `docs/superpowers/specs/2026-12-11-v5-cypress-showcase-design.md`

## Global Constraints
- Regras de `.agents/AGENTS.md` valem em toda task: `[R-POM]` (UI só em `cypress/pages/*.js`), `[R-NOME]` (`Should ...`), `[R-SEL]` (`data-test`, sem espera estática), `[R-AFP]` (toda demonstração prova algo), `[R-ONLY]` (`@focus` na criação, rodar só o alvo, remover `@focus` antes do commit **com confirmação do operador**), `[R-DELTA]`, `[R-EVID]` (medir no SauceDemo antes de assumir).
- Comentários de código e nomes de cenário em inglês; docs `.agents/` e commits em pt-BR, Conventional Commits, **sem atribuição a IA**.
- Mock (`cy.intercept` com stub) **só** em feature com tag `@mocked`; features 1–5 batem em serviço real.
- `npm test` roda tudo exceto `@visual`; `v1_legacy/` fica fora do run padrão e do CI.
- Fora de escopo: Component Testing, `cy.origin`, Cypress Cloud (só nota no README), TypeScript.
- Branch por fase a partir de `main` atualizado (`feat/v5-<fase>`), `git push -u`, `gh pr create --base main`; merge é do operador. `npm run docs:lint` verde antes de cada commit.
- Sync de docs no mesmo PR (`[R-SYNC]`): `PROJECT_CONTEXT.md` §1, §10.0, §10.x (`L:` por Grep); `ROADMAP.md` §1; README `Features & Scope` / `Project Structure` / `Executing Tests`; backlog entregue → `LOGS.md` §2.
- SauceDemo é SPA: abrir rota interna a frio responde 404 → usar `loginPage.visitProtected(path)` (já existe).

## Review Focus
1. **Carrinho vazando entre cenários após `cy.session`** — `2.cart` e `3.checkout` inteiras devem passar na mesma execução (Task 4, step 4).
2. **Overwrite do `type` alterando comportamento** sem `sensitive` — login inteiro + legado (Task 1 step 4, Task 13 step 2).
3. **Filtro de tags excluindo cenário por engano** — `npm test` deve executar exatamente (total BDD − `@visual`) cenários (Task 2, step 4).
4. **Screenshot `PASS-*` gerado para a suíte de API** — nenhum arquivo `PASS-*` sob a pasta de `4.user_api.feature` (Task 3, step 4).
5. **Recurso que não roda em Firefox/Edge** (`cy.press`, axe, viewport) — a matriz do CI é a prova; recurso que falhar num navegador ganha guarda documentada, nunca `.skip` silencioso (Task 12, step 3).

---

## Fase 1 — Fundação (`feat/v5-fundacao`)

### Task 1: Comandos customizados

**Files:**
- Modify: `cypress/support/commands.js` (substituir o boilerplate)
- Modify: `cypress/pages/1.LoginPage.js`, `cypress/pages/5.InventoryPage.js`, `cypress/pages/2.CartPage.js`
- Test: `cypress/e2e/1.login.feature`, `cypress/e2e/5.inventory.feature`

**Interfaces — Produces:**
- `Cypress.Commands.addQuery('getByTestId', (testId: string) => JQuery)` — equivale a `cy.get('[data-test="<testId>"]')`, com retry de query.
- `Cypress.Commands.add('texts', { prevSubject: 'element' }, ($els) => string[])` — child: `innerText` trimado de cada elemento.
- `Cypress.Commands.add('login', (username: string, password: string) => void)` — parent: delega a `loginPage.login`.
- `Cypress.Commands.overwrite('type', ...)` — com `{ sensitive: true }` digita com `log: false` e registra `Cypress.log({ name: 'type', message: '********' })`; sem a opção, chama o original intacto.

- [ ] **Step 1:** Rodar `npx cypress run --spec "cypress/e2e/1.login.feature,cypress/e2e/5.inventory.feature"` e anotar o baseline (17 passing).
- [ ] **Step 2:** Implementar os 4 comandos acima em `commands.js`.
- [ ] **Step 3:** Usar nos Page Objects: `LoginPage.elements` via `cy.getByTestId`; senha com `type(password, { sensitive: true })`; `getItemNames()`/`getPrices()` de Inventory/Cart via `.texts()`; step de login dos backgrounds via `cy.login`.
- [ ] **Step 4:** Rerodar o Step 1 → 17 passing; abrir o Command Log do `cypress open` num cenário de login e conferir que a senha aparece como `********`.
- [ ] **Step 5:** Commit `feat(support): adiciona comandos customizados (query, child, parent, overwrite)`.

### Task 2: Tags, filtro e retries

**Files:**
- Modify: `.cucumberrc.json` (`"filterSpecs": true`, `"omitFiltered": true`), `cypress.config.js` (`retries: { runMode: 2, openMode: 0 }`), `package.json` (scripts), `cypress/e2e/1-5.*.feature`

**Interfaces — Produces:** tags `@regression` (nível Feature em todas), `@smoke` (1 caminho feliz por feature), `@api` (Feature de `4.user_api`), `@mocked`, `@a11y`, `@visual` (reservadas às features novas). Scripts: `"test": "cypress run --env tags=\"not @visual\""`, `"test:smoke"`, `"test:regression"`, `"test:visual"` (`--env tags=@visual --browser chrome`).

- [ ] **Step 1:** Marcar as tags; `@smoke` em: login válido, adicionar 1 item ao carrinho, checkout completo, `GET /users`, ordenação de preço.
- [ ] **Step 2:** Configurar filtro, retries e scripts.
- [ ] **Step 3:** `npm run test:smoke` → exatamente 5 passing.
- [ ] **Step 4:** `npm test` → 35 passing (nenhum cenário perdido pelo filtro).
- [ ] **Step 5:** Commit `feat(config): adiciona tags de execução, filtro e retries`.

### Task 3: Evidência e eventos Node (fecha P2-02, P2-06, P2-07)

**Files:**
- Modify: `cypress/support/e2e.js`, `cypress.config.js`
- Create: `cypress/support/failureDiagnostics.js`

**Interfaces — Produces:**
- `cy.task('log', message: string) => null` (imprime no terminal do `cypress run`).
- `writeFailureDiagnostic(test: Mocha.Test): void` em `failureDiagnostics.js` — grava `cypress/reports/failures/<safeName>.txt` com título, erro, `Cypress.spec.relative`, URL e primeiros 5000 caracteres do `document.body.outerHTML` (via `cy.window` + `cy.writeFile`).

- [ ] **Step 1:** Config: remover `screenshotOnRunFailure: false` (volta ao default `true`); `video: true`; `on('after:spec', (spec, results) => ...)` apaga `results.video` quando não houve falha (`fs.rmSync`); `on('before:run')`/`on('after:run')` imprimem cabeçalho e totais; `on('task', { log })`.
- [ ] **Step 2:** Hook `afterEach` (padrão `cypress-enterprise-suite`): `PASS-*` só se `state === 'passed'`, `!Cypress.config('isInteractive')` e o spec não for de API (`/(^|\/)4\.user_api\.(feature|cy\.js)$/` sobre `Cypress.spec.relative`, cobre BDD e legado); `cy.screenshot(..., { capture: 'viewport', overwrite: true, timeout: 60000 })` — acima dos 30000 ms em que o P2-07 estourou (na `cypress-enterprise-suite` o valor era 20000 porque lá o `responseTimeout` global é 10000); manter `cy.wait(300)` (exceção documentada em `[R-SEL]`). Em `failed` → `writeFailureDiagnostic(this.currentTest)`.
- [ ] **Step 3:** Prova de falha: criar Scenario temporário `@focus` em `5.inventory.feature` que espera 7 produtos; rodar `--spec` → falha com screenshot nativo em `cypress/screenshots/`, vídeo mantido em `cypress/videos/`, `.txt` em `cypress/reports/failures/`. **Remover o cenário temporário** (confirmar com o operador).
- [ ] **Step 4:** `npm test` **3 vezes seguidas** → 35 passing em todas (prova do P2-07, que não reproduzia em rodada única), `cypress/videos/` vazio, nenhum `PASS-*` sob `cypress/screenshots/4.user_api.feature/`.
- [ ] **Step 5:** Sync docs (`AGENTS.md` §5 `[R-ERR]`; P2-02/06/07 → `LOGS.md` §2; README `Test Reports`). Commit `feat(support): evidência em falha, diagnóstico e eventos node`. PR da Fase 1.

## Fase 2 — Sessão e estado (`feat/v5-sessao-estado`)

### Task 4: `cy.session` no login de background (fecha P2-01)

**Files:** Modify `cypress/support/commands.js`, `cypress/support/step_definitions/2.cart.steps.js:6-10`

**Interfaces — Consumes:** `cy.login` (Task 1). **Produces:** `cy.loginBySession(username: string, password: string)` — `cy.session([username], setup, { validate, cacheAcrossSpecs: true })`; `setup` = `loginPage.visit()` + `cy.login` + url `/inventory.html`; `validate` = `cy.getCookie('session-username').should('exist')`. Depois da sessão, `loginPage.visitProtected('/inventory.html')`.

- [ ] **Step 1:** Baseline: `npx cypress run --spec "cypress/e2e/2.cart.feature,cypress/e2e/3.checkout.feature,cypress/e2e/5.inventory.feature"` → 16 passing; anotar duração.
- [ ] **Step 2:** Implementar `loginBySession` e trocar o Given de background. `1.login.feature` **não** muda.
- [ ] **Step 3:** Rerodar o Step 1 → 16 passing, duração menor; no log, sessão "restored" a partir do 2º cenário.
- [ ] **Step 4:** Provar que o carrinho não vaza: o primeiro cenário de `2.cart` após um cenário que deixou itens no carrinho começa com badge ausente (já coberto pela feature inteira passar no Step 3).
- [ ] **Step 5:** Sync docs (`AGENTS.md` §4.1 e `PROJECT_CONTEXT.md` §5 "Estratégia de autenticação"; P2-01 → `LOGS.md`). Commit `feat(auth): cacheia o login de background com cy.session`.

### Task 5: `6.storage.feature` — localStorage e cookies

**Files:** Create `cypress/e2e/6.storage.feature`, `cypress/support/step_definitions/6.storage.steps.js`; Modify `cypress/pages/2.CartPage.js` (`seedCart(ids: number[])`, `readCart(): Chainable<number[]>` via `cy.window().its('localStorage')`).

- [ ] **Step 1:** Medir (`[R-EVID]`): ids que o SauceDemo grava em `cart-contents` para backpack e bike light (adicionar pela UI e ler o storage); registrar em `cypress/fixtures/products.json` como campo `id`.
- [ ] **Step 2:** Escrever (com `@focus`) os Scenarios: `Should render cart items seeded directly in localStorage` · `Should persist the cart in localStorage after adding items through the UI` · `Should redirect to login when the session cookie is removed` (`cy.clearCookie('session-username')`) · `Should open the inventory when the session cookie is set manually` (`cy.setCookie`).
- [ ] **Step 3:** Rodar `--spec` → falha por steps indefinidos.
- [ ] **Step 4:** Implementar steps/Page Object; rodar → 4 passing; tirar `@focus` (confirmar).
- [ ] **Step 5:** Commit `test(storage): demonstra localStorage e cookies`.

### Task 6: `7.node_files.feature` — Node e arquivos

**Files:** Create `cypress/e2e/7.node_files.feature`, `.../7.node_files.steps.js`; Modify `cypress.config.js` (tasks `readCatalogFromDisk`, `countFiles(dir)`).

- [ ] **Step 1:** Scenarios (com `@focus`): `Should write the cart summary to disk and read it back` (`cy.writeFile` JSON → `cy.readFile` deep equal) · `Should load the product catalog through a Node task` (`cy.task('readCatalogFromDisk')` deep equal `cy.fixture('products').as('catalog')`) · `Should run a shell command and read its output` (`cy.exec('node --version')` → `stdout` casa `/^v\d+/`).
- [ ] **Step 2:** Rodar → falha; implementar; rodar → 3 passing; tirar `@focus` (confirmar).
- [ ] **Step 3:** Sync docs da fase. Commit `test(node): demonstra tasks, arquivos e exec`. PR da Fase 2.

## Fase 3 — Rede (`feat/v5-rede`)

### Task 7: `8.network.feature` `@mocked` — `cy.intercept`

**Files:** Create `cypress/e2e/8.network.feature`, `.../8.network.steps.js`, `cypress/fixtures/stub-product.jpg`; Modify `cypress/pages/5.InventoryPage.js` (`productImages()`), `.agents/AGENTS.md` §3.3.

- [ ] **Step 1:** Medir: padrão de URL das imagens de produto (DevTools/Network) e qual ação do `error_user` dispara `POST` a `events.backtrace.io`. Se nenhuma disparar, o cenário de backtrace sai e isso vai para o §3.3.
- [ ] **Step 2:** Scenarios (Feature `@mocked`, com `@focus`): `Should wait for every product image to load` (alias + `cy.wait('@img')`, `naturalWidth > 0`) · `Should show broken images when image requests fail` (`statusCode: 404` → `naturalWidth === 0`) · `Should replace product images with a stub fixture` (`fixture:` → largura do stub) · `Should render product names before slow images arrive` (`delay: 3000`; nomes visíveis, imagem ainda `naturalWidth === 0`) · `Should send the error report without reaching the real tracker` (stub 200, asserção no `request.body`) · `Should surface a server error from a stubbed users API` (`win.fetch` a `jsonplaceholder.../users` com intercept `statusCode: 500`; status 500 e `@users.all` length 1) · `Should modify a real API response before the page reads it` (`req.continue(res => res.body = res.body.slice(0, 1))`).
- [ ] **Step 3:** Rodar → falha; implementar; rodar 2× seguidas → 7 passing nas duas (prova de não-flaky); tirar `@focus` (confirmar).
- [ ] **Step 4:** Reescrever `[R-MOCK]`: "mock só em feature `@mocked` (hoje `8.network`); `cy.request` não passa por intercept". Sync docs. Commit `test(network): demonstra cy.intercept com spy, stub e delay`. PR da Fase 3.

## Fase 4 — Responsivo e interação (`feat/v5-responsivo-interacao`)

### Task 8: `9.responsive.feature` — `cy.viewport`

**Files:** Create `cypress/e2e/9.responsive.feature`, `.../9.responsive.steps.js`

- [ ] **Step 1:** Medir uma propriedade de layout do SauceDemo que muda entre `iphone-x`, `ipad-2` e `macbook-15` (ex.: largura/colunas de `inventory_item`). Se nada mudar, registrar no inventário que a vitrine prova só fluxo + `innerWidth`.
- [ ] **Step 2:** `Scenario Outline: Should keep the purchase flow usable on <device>` com Examples dos 3 presets: `cy.viewport(preset)`, `cy.window().its('innerWidth')` igual ao preset, propriedade medida no Step 1, menu lateral abre e fecha.
- [ ] **Step 3:** Rodar → falha; implementar; → 3 passing; commit `test(responsive): demonstra cy.viewport por dispositivo`.

### Task 9: `10.interactions.feature` — comandos de interação

**Files:** Create `cypress/e2e/10.interactions.feature`, `.../10.interactions.steps.js`; Modify Page Objects conforme preciso.

- [ ] **Step 1:** Scenarios: `Should move focus through the login form with the keyboard` (`cy.press('Tab')`, `cy.focused()` com `data-test` username → password → login-button) · `Should add a product scoped within its card` (`.within`) · `Should match every listed price with the catalog` (`.each` + `@catalog`) · `Should read form values through invoke and its` (`.invoke('val')`, `.its('length')`) · `Should open the menu through a triggered event` (`.trigger('click')` ou `mouseover` medido). `cy.clock`/`cy.tick`: só se houver timer medido no app; caso contrário, registrar no spec §7 e omitir.
- [ ] **Step 2:** Rodar → falha; implementar; → passing; tirar `@focus` (confirmar).
- [ ] **Step 3:** Sync docs. Commit `test(interactions): demonstra press, within, each, invoke e trigger`. PR da Fase 4.

## Fase 5 — Qualidade (`feat/v5-qualidade`)

### Task 10: `11.accessibility.feature` `@a11y` — `cypress-axe`

**Files:** `npm i -D cypress-axe axe-core`; Modify `cypress/support/e2e.js` (`import 'cypress-axe'`); Create `cypress/e2e/11.accessibility.feature`, `.../11.accessibility.steps.js`, `cypress/fixtures/a11y-known-violations.json` (`{ "<ruleId>": "<motivo>" }`).

- [ ] **Step 1:** Medir: rodar `cy.injectAxe(); cy.checkA11y()` em login, inventário, carrinho e checkout; listar violações reais da AUT no JSON com motivo.
- [ ] **Step 2:** `Scenario Outline: Should have no unknown critical or serious accessibility violations on <page>` — `checkA11y(null, { includedImpacts: ['critical','serious'], rules: <desligar só as do JSON> }, logViolations)`; `logViolations` usa `cy.task('log')`.
- [ ] **Step 3:** Rodar → 4 passing; provar que pega regressão removendo 1 regra do JSON localmente → falha → restaurar.
- [ ] **Step 4:** Commit `test(a11y): adiciona verificação de acessibilidade com cypress-axe`.

### Task 11: `12.visual.feature` `@visual` — regressão visual

**Files:** dependência do plugin escolhido (sugestão: `@simonsmith/cypress-image-snapshot`); Modify `cypress.config.js`, `cypress/support/e2e.js`; Create `cypress/e2e/12.visual.feature`, `.../12.visual.steps.js`, `cypress/snapshots/` (versionado).

- [ ] **Step 1:** Scenarios: `Should match the login page baseline` · `Should match the inventory baseline sorted by price` (viewport fixo 1280×720, `capture: 'viewport'`).
- [ ] **Step 2:** Baseline só Linux/Chrome: job `workflow_dispatch` `update-visual-baselines` (Task 12) gera e publica como artefato; operador commita. Local: `npm run test:visual` só compara se o operador tiver baixado o baseline; nunca gerar baseline no Windows.
- [ ] **Step 3:** Sync docs. Commit `test(visual): adiciona regressão visual com snapshot`. PR da Fase 5 (o baseline entra no PR depois do job da Task 12, ou num PR seguinte).

## Fase 6 — CI (`ci/v5-matriz-navegadores`)

### Task 12: GitHub Actions com action oficial e matriz

**Files:** Modify `.github/workflows/cypress.yml`

- [ ] **Step 1:** Job `e2e`: `strategy.matrix.browser: [chrome, firefox, edge]`, `fail-fast: false`; `cypress-io/github-action@v6` com `browser: ${{ matrix.browser }}` e `command: npm test` (cache de deps já embutido); upload de `cypress/reports/`, `cypress/screenshots/` e `cypress/videos/` com nome `reports-${{ matrix.browser }}`.
- [ ] **Step 2:** Job `visual`: só chrome, `npm run test:visual`. Job `update-visual-baselines` (`workflow_dispatch`): `--env updateSnapshots=true` + upload de `cypress/snapshots/`.
- [ ] **Step 3:** Push da branch → 3 jobs `e2e` verdes. Falha específica de navegador → guarda documentada no step (ex.: `Cypress.isBrowser`) + linha em `AGENTS.md` §2.3, nunca `.skip` silencioso.
- [ ] **Step 4:** README `CI/CD Pipeline`. Commit `ci: matriz de navegadores com a action oficial do cypress`. PR da Fase 6.

## Fase 7 — Release (`chore/release-v5`)

### Task 13: Índice de recursos, versão e tag

**Files:** Modify `README.md`, `package.json`, `.agents/*.md`

- [ ] **Step 1:** README: seção `## 🧰 Cypress Feature Index` (tabela Recurso → arquivo → cenário/step → o que prova), nota sobre fim da paridade 1:1 com o `playwright-e2e-portfolio` e Cypress Cloud (`--record`) como opcional; atualizar `Roadmap & Project Evolution`.
- [ ] **Step 2:** Rodar o legado uma vez: `npx cypress run --spec "cypress/e2e/v1_legacy/**" --config excludeSpecPattern=[]` → 21 passing (prova do `overwrite` do `type`).
- [ ] **Step 3:** `npm test` local → total BDD − `@visual` passing; `npm run docs:lint` verde; Grep `@focus|\.only\(` vazio.
- [ ] **Step 4:** `package.json` → `5.0.0`; `LOGS.md` §2 (≤ 3 linhas); remover P2-08 de `ROADMAP.md` §2/§5. Commit `chore(release): v5.0.0`. Depois do merge, o operador cria a tag `v5.0.0`.
