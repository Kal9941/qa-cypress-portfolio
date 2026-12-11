# ROADMAP.md — Status, Backlog Priorizado e Coordenação · QA Cypress Portfolio

> **Atualizado:** 2026-12-10 · **Como ler:** quente até `<!-- fim-quente -->` — §1 números, §2 tabela do backlog (título + 1 linha), §3 ponteiro, §4 multi-sessão. Frio: §5 corpo de cada item (abrir por `Grep "#### P1-01"`). Histórico de validações e entregas: `LOGS.md`.

## 1. Status
- **56 blocos de teste** — 35 Scenarios BDD ativos em `npm test` (`1.login` 12 · `2.cart` 6 · `3.checkout` 5 · `4.user_api` 7 · `5.inventory` 5) + 21 `it()` legados em `v1_legacy/`, preservados e excluídos do run padrão. Mesma fonte de `PROJECT_CONTEXT.md` §1.
- Exceções ativas (`.only`/`.skip`/`@focus`, desativados, vermelhos propositais): nenhuma (Grep em `cypress/e2e/` e `cypress/support/`, 2026-12-10).
- Versão do projeto: v4.0.0 (`package.json`). Releases: tags `v1.0.0`…`v4.0.0` no GitHub (`LOGS.md` §2).

---

## 2. Backlog Ativo Priorizado
> Uma linha por item: prioridade no ID (`P0` fluxo crítico de negócio · `P1` regra/validação/erro pendente · `P2` infraestrutura, relatórios, carga e contrato), título, resumo de 1 linha e onde está o corpo (§5, frio). Item entregue sai daqui e vira ≤ 3 linhas em `LOGS.md` §2. Nunca escrever investigação nesta tabela — vai no §5.

| ID | Item | Resumo | Detalhe |
|---|---|---|---|
| P1-02 | Erro de API para `userId` inexistente | `PUT`/`DELETE` só cobrem o caminho positivo | §5 P1-02 |
| P1-03 | Usuários alternativos do SauceDemo | `locked_out_user` coberto; faltam `problem_user`, `performance_glitch_user`, `error_user`, `visual_user` | §5 P1-03 |
| P1-04 | Migrar `cy.get` diretos de `2.cart.steps.js` | POM estrito: mover para Page Object | §5 P1-04 |
| P2-01 | Avaliar `cy.session()` | cache de login sem mascarar regressão de autenticação | §5 P2-01 |
| P2-02 | Evidência visual em falhas | `screenshotOnRunFailure: false` e hook só captura sucesso | §5 P2-02 |
| P2-03 | k6 com `POST`/`PUT`/`DELETE` | carga hoje cobre só `GET /users` | §5 P2-03 |
| P2-04 | Testes de contrato (schema) da API | trocar asserções pontuais por schema (`ajv`/`zod`) | §5 P2-04 |
| P2-06 | Filtro `"API REST"` do hook de evidência | não casa com a Feature BDD `REST API - ...` | §5 P2-06 |
| P2-07 | Travamento do `cy.screenshot()` no `afterEach` | é hang, não lentidão: `timeout: 60000` não resolveu; bloqueia P2-08.03 | §5 P2-07 |
| P2-09 | Cypress quebra no Chrome: `* is not a valid URL` | `npm test -- --browser chrome` morre na spec `2.cart`; bloqueia P2-08.12 | §5 P2-09 |
| P2-10 | Falha em hook + `retries` corrompe o preprocessor | cenário seguinte quebra com `reading 'id'` / `Expected there to be a timestamp` | §5 P2-10 |
| P2-08 | Release v5.0.0 — vitrine de recursos do Cypress | 7 fases/PRs; fecha P2-01, P2-02, P2-06 e P2-07 | §5 P2-08 |
| P2-08.01 | F1 · Comandos customizados | `getByTestId` (query), `texts` (child), `login` (parent), overwrite do `type` | plano Task 1 |
| P2-08.02 | F1 · Tags, filtro e retries | `@smoke`/`@regression`/`@api`; `npm test` exclui `@visual`; `retries` 2/0 | plano Task 2 |
| P2-08.03 | F1 · Evidência e eventos Node | **BLOQUEADA por P2-07/P2-10** (2026-12-11); código pronto, não commitado (§4) | plano Task 3 |
| P2-08.04 | F2 · `cy.session` no background | login cacheado em 2/3/5 sem vazar carrinho; fecha P2-01 | plano Task 4 |
| P2-08.05 | F2 · `6.storage.feature` | `localStorage['cart-contents']` e cookie `session-username` | plano Task 5 |
| P2-08.06 | F2 · `7.node_files.feature` | `cy.task`, `readFile`/`writeFile`, `cy.exec`, fixture com alias | plano Task 6 |
| P2-08.07 | F3 · `8.network.feature` `@mocked` | `cy.intercept`: spy, stub, 404/500, delay, modificar resposta; reescreve `[R-MOCK]` | plano Task 7 |
| P2-08.08 | F4 · `9.responsive.feature` | `cy.viewport` em iphone-x, ipad-2 e macbook-15 | plano Task 8 |
| P2-08.09 | F4 · `10.interactions.feature` | `cy.press`, `.within`, `.each`, `.invoke`/`.its`, `.trigger` | plano Task 9 |
| P2-08.10 | F5 · `11.accessibility.feature` `@a11y` | `cypress-axe` com violações conhecidas listadas | plano Task 10 |
| P2-08.11 | F5 · `12.visual.feature` `@visual` | snapshot visual, baseline só Linux/Chrome no CI | plano Task 11 |
| P2-08.12 | F6 · CI com matriz de navegadores | `cypress-io/github-action`, Chrome/Firefox/Edge, jobs visuais | plano Task 12 |
| P2-08.13 | F7 · Release v5.0.0 | índice de recursos no README, legado validado, `5.0.0`, tag | plano Task 13 |

---

## 3. Log de Entregas
> Vive em `LOGS.md` §2 (só escrita; consultar por Grep de issue/PR). Entrega nova: ≤ 3 linhas lá, nunca aqui.

---

## 4. Mudanças Não Commitadas por Sessão (coordenação multi-sessão, `AGENTS.md` `[R-MULTI]`)
> Sessão que fecha sem commit registra aqui os arquivos tocados, o estado (`pronto para commit` / `NÃO COMMITAR ainda: <motivo>`) e o `Commit sugerido:`. Depois do commit sair, apagar as linhas cobertas por ele.

| Sessão | Quando (ISO) | Arquivos | Resumo |
|---|---|---|---|
| feat/v5-fundacao | 2026-12-11T03:10-03:00 | **Task 3 — NÃO COMMITAR ainda:** `cypress.config.js`, `cypress/support/e2e.js`, `cypress/support/failureDiagnostics.js` (novo), `package.json` + `package-lock.json` (`cypress-on-fix`) | parado em `[R-DIAG]` por P2-07/P2-10; ao destravar, reescrever `AGENTS.md` §5 `[R-ERR]` e fechar P2-02/06/07 no mesmo commit. Tasks 1–2 e docs já commitados na branch. Commit sugerido: `feat(support): evidência em falha, diagnóstico e eventos node` |

---

<!-- fim-quente -->

## 5. Detalhe dos Itens do Backlog (frio — corpo integral de cada ID da tabela §2)
> Abrir por `Grep "#### <ID>"`. Ao atualizar um item: o corpo muda aqui, a linha da tabela §2 só se o título/resumo mudar.

### 🔴 P0 — Cobertura de fluxos críticos de negócio
- Nenhuma lacuna crítica de caminho feliz identificada nos módulos existentes (login, carrinho, checkout, API CRUD já cobrem os fluxos principais do SauceDemo/JSONPlaceholder). Reavaliar caso o escopo da AUT mude.

### 🟡 P1 — Regras de negócio intermediárias, validações de formulário e erro/exceção

#### P1-02 · Erro de API para `userId` inexistente
- Cobrir cenário de erro para `PUT`/`DELETE` da API contra um `userId` inexistente (ex.: `/users/9999`) — hoje `4.user_api.feature` só cobre o caminho positivo para os 4 verbos HTTP. Medir antes o que o JSONPlaceholder devolve (`AGENTS.md` `[F-CRIAR]` passo 2).

#### P1-03 · Usuários alternativos do SauceDemo
- Cobrir cenário de RBAC/permissão com os usuários alternativos documentados pelo SauceDemo (`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`) — `locked_out_user` coberto na v4.0 (`1.login.feature:51`). Alinhado ao Protocolo Anti-Falso Positivo (`AGENTS.md` §3.6 `[R-AFP]`), todo teste de permissão deve validar caminho positivo e negativo.

#### P1-04 · Migrar `cy.get` diretos de `2.cart.steps.js`
- Migrar os `cy.get(...)` diretos remanescentes em `cypress/support/step_definitions/2.cart.steps.js` (linhas 14, 18, 30, 39, 49, 53, 59 — conferido por Grep em 2026-12-10) para métodos dedicados em uma futura `InventoryPage`/extensão de `CartPage`, em conformidade com a regra de POM estrito (`AGENTS.md` §3.1 `[R-POM]`).

### 🟢 P2 — Infraestrutura, relatórios e testes de carga/contrato

#### P2-01 · Avaliar `cy.session()`
- Avaliar introdução de `cy.session()` para cache de login entre cenários, reduzindo tempo total de execução — requer validação cuidadosa para não mascarar regressões no fluxo de autenticação (ver `AGENTS.md` §4.1).

#### P2-02 · Evidência visual em falhas
- Reativar ou reavaliar `screenshotOnRunFailure` (hoje `false` em `cypress.config.js:31`) para garantir evidência visual automática em falhas, não apenas em sucessos — lacuna de observabilidade registrada em `AGENTS.md` §5 `[R-ERR]`.

#### P2-03 · k6 com `POST`/`PUT`/`DELETE`
- Expandir `performance/user_api_load.js` para cobrir os verbos `POST`/`PUT`/`DELETE` além do `GET` atual, alinhando o teste de carga à cobertura funcional já existente em `4.user_api.feature`.

#### P2-04 · Testes de contrato (schema) da API
- Avaliar testes de contrato (schema validation, ex. via `ajv` ou `zod`) para as respostas da API JSONPlaceholder, hoje validadas apenas por asserções pontuais de propriedade (`expect(response.body).to.have.property(...)`).

#### P2-06 · Filtro `"API REST"` do hook de evidência
- `cypress/support/e2e.js` pula o screenshot quando `suiteName.includes('API REST')`, mas a Feature ativa é `REST API - Users Endpoint Tests` (`4.user_api.feature:2`): os 4 cenários de API do BDD geram `PASS-*.png` sem conteúdo útil. Só o legado (`API REST - Users Endpoint Tests`) casa com o filtro. Corrigir o filtro (ex.: casar os dois nomes, ou usar tag `@api`) e validar com `--spec` das duas suítes. Achado por leitura de código em 2026-12-10; não executado.

#### P2-07 · Timeout do `cy.screenshot()` no `afterEach`
- Rodada completa de 2026-12-10: `3.checkout.feature` deu 1 falha + 4 skipped com `` `cy.screenshot()` timed out waiting `30000ms` to complete. `` (JUnit). Falha no hook global `afterEach` de `cypress/support/e2e.js`, não no cenário: o Mocha pula o resto da feature. Não reproduziu em 1 rodada isolada da feature nem em 1 rodada completa (35/35). Opções: aumentar `responseTimeout`/timeout do screenshot, ou isolar a captura para que a falha dela não aborte a suíte. Validar com várias rodadas completas.

- **Diagnóstico 2026-12-11 (Task 3 do plano v5):** com `timeout: 60000` + `video: true`, `npm test` no Electron deu 1 verde e 2 vermelhas: o screenshot `PASS-*` do `afterEach` de `Should sort products by name from Z to A` (`5.inventory`) travou até o timeout (spec de ~9 s → 1min12). Conclusão: **hang, não lentidão** — aumentar timeout não resolve. Antes (vídeo desligado) era raro; com vídeo, 2/3 → hipótese: gravação de vídeo multiplica o hang do Electron. Também reproduziu no RED do smoke da Task 2 (5ª spec, 30000 ms). Isolado (`--spec 5.inventory`, 2 rodadas) não reproduz: efeito cumulativo de rodada longa.
- **Próximo passo proposto (aguarda operador):** (1) `video: false` + 3 rodadas Electron — se verde, vídeo só no CI; (2) se não, captura `PASS-*` fora do caminho que falha o teste (ex.: `Cypress.automation('remote:debugger:protocol', Page.captureScreenshot)` com `catch`); (3) último recurso: screenshot só em falha (reverte decisão do operador).

#### P2-09 · Cypress quebra no Chrome: `* is not a valid URL`
- 2026-12-11: `npm test -- --browser chrome` (Cypress 15.19, Chrome local) aborta o processo inteiro ao abrir `2.cart.feature` (2 de 5) com `Error: * is not a valid URL` no lado Node do Cypress (stack `<embedded>`), 3/3 rodadas; nenhum cenário falha, o runner morre. Não investigado: suspeitas a medir — `chromeWebSecurity: false`, versão do Chrome × Cypress 15.19, `cypress-on-fix`/eventos novos da Task 3 (rodar no Chrome com a árvore de `main` para separar). Bloqueia a matriz de navegadores (P2-08.12).

#### P2-10 · Falha em hook + `retries` corrompe o preprocessor
- 2026-12-11: quando o `afterEach` falha (P2-07) com `retries.runMode: 2`, o Cypress refaz o teste (passa na tentativa 2), mas o `@badeball/cypress-cucumber-preprocessor` 26 perde o estado: o cenário seguinte (`Should log out and return to the login page`) quebra com `TypeError: Cannot read properties of undefined (reading 'id')` e o `afterEach` dele com `Expected there to be a timestamp for current step`. Efeito secundário do P2-07, mas transforma 1 falha de evidência em falha de cenário real. Avaliar: hook de evidência que nunca falha (resolve na raiz) ou `retries` desligado para falha de hook. Validar com cenário que falha de propósito no hook.

#### P2-08 · Release v5.0.0 — vitrine de recursos do Cypress
- Objetivo (operador, 2026-12-11): mostrar a recrutadores o repertório máximo do Cypress. Abordagem C: infra transversal na suíte atual + features `6`–`12` só para recursos que pedem cenário próprio + índice "Recurso → arquivo + cenário" no README. Fim da paridade 1:1 com o `playwright-e2e-portfolio`.
- Design: `docs/superpowers/specs/2026-12-11-v5-cypress-showcase-design.md`. Plano (tasks e validações): `docs/superpowers/plans/2026-12-11-v5-cypress-showcase.md`.
- Fases, uma PR cada: (1) fundação — comandos customizados, tags/retries, evidência em falha (fecha P2-02/06/07); (2) `cy.session` (fecha P2-01), storage/cookies, Node/arquivos; (3) rede `@mocked` com `cy.intercept` + reescrita de `[R-MOCK]`; (4) `cy.viewport` + interação avançada; (5) `cypress-axe` `@a11y` + regressão visual `@visual`; (6) CI com action oficial e matriz Chrome/Firefox/Edge; (7) release: README, `5.0.0`, `LOGS.md`, tag.
- Decisões: screenshot `PASS-*` mantido (padrão `cypress-enterprise-suite`) com `timeout: 60000`, pulado no `cypress open` e filtro de API pelo caminho da spec; `npm test` exclui `@visual`; baseline visual só Linux/Chrome no CI; `v1_legacy/` não adota a infra nova.
- Fora: Component Testing, `cy.origin`, Cypress Cloud (só nota no README), TypeScript. P1-02/03/04 ficam para depois da v5.
- Progresso 2026-12-11 (branch `feat/v5-fundacao`, sem PR): P2-08.01 e P2-08.02 commitadas e verdes (28/28 UI; smoke 5/5; `npm test` 35/35). Achado da 02: o preprocessor só lê `.cypress-cucumber-preprocessorrc.json` — o antigo `.cucumberrc.json` nunca foi carregado (renomeado). P2-08.03 bloqueada (P2-07/P2-10). Ledger de execução: `.superpowers/sdd/2026-12-11-v5-cypress-showcase/progress.md` (local, git-ignorado por `.superpowers/sdd/.gitignore`; some com `git clean -fdx` — se sumir, retomar pelo `git log`).
- Execução: nativa, nesta ordem, pelas sub-tarefas `P2-08.01`–`P2-08.13` da tabela §2 (cada uma = 1 Task do plano, com passos e validação lá). Sub-tarefa entregue sai da tabela; ao fim, o P2-08 inteiro vira ≤ 3 linhas em `LOGS.md` §2.
