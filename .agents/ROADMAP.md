# ROADMAP.md — Status, Backlog Priorizado e Coordenação · QA Cypress Portfolio

> **Atualizado:** 2026-12-11 · **Como ler:** quente até `<!-- fim-quente -->` — §1 números, §2 tabela do backlog (título + 1 linha), §3 ponteiro, §4 multi-sessão. Frio: §5 corpo de cada item (abrir por `Grep "#### P1-01"`). Histórico de validações e entregas: `LOGS.md`.

## 1. Status
- **70 blocos de teste** — 49 Scenarios BDD ativos em `npm test` (`1.login` 12 · `2.cart` 6 · `3.checkout` 5 · `4.user_api` 7 · `5.inventory` 5 · `6.storage` 4 · `7.node_files` 3 · `8.network` 7) + 21 `it()` legados em `v1_legacy/`, preservados e excluídos do run padrão. Mesma fonte de `PROJECT_CONTEXT.md` §1.
- Exceções ativas (`.only`/`.skip`/`@focus`, desativados, vermelhos propositais): nenhuma (Grep em `cypress/e2e/` e `cypress/support/`, 2026-12-10).
- Versão do projeto: v4.0.0 (`package.json`). Releases: tags `v1.0.0`…`v4.0.0` no GitHub (`LOGS.md` §2).

---

## 2. Backlog Ativo Priorizado
> Uma linha por item: prioridade no ID (`P0` fluxo crítico de negócio · `P1` regra/validação/erro pendente · `P2` infraestrutura, relatórios, carga e contrato), título, resumo de 1 linha e onde está o corpo (§5, frio). Item entregue sai daqui e vira ≤ 3 linhas em `LOGS.md` §2. Nunca escrever investigação nesta tabela — vai no §5.

| ID | Item | Resumo | Detalhe |
|---|---|---|---|
| P1-02 | Erro de API para `userId` inexistente | `PUT`/`DELETE` só cobrem o caminho positivo | §5 P1-02 |
| P1-03 | Usuários alternativos do SauceDemo | `locked_out_user` e `error_user` (relatório de erro, `8.network`) cobertos; faltam `problem_user`, `performance_glitch_user`, `visual_user` | §5 P1-03 |
| P1-04 | Migrar `cy.get` diretos de `2.cart.steps.js` | POM estrito: mover para Page Object | §5 P1-04 |
| P2-03 | k6 com `POST`/`PUT`/`DELETE` | carga hoje cobre só `GET /users` | §5 P2-03 |
| P2-04 | Testes de contrato (schema) da API | trocar asserções pontuais por schema (`ajv`/`zod`) | §5 P2-04 |
| P2-11 | Spec ~30 s mais lenta sem falha | 2 rodadas (`5.inventory`, `3.checkout`): tempo fora dos cenários; hipótese: screenshot engolido pelo guard | §5 P2-11 |
| P2-12 | `8.network` falha no Firefox (cache HTTP) | 3 cenários de imagem: cache não é desligado fora do Chromium; bloqueia Firefox em P2-08.12 | §5 P2-12 |
| P2-08 | Release v5.0.0 — vitrine de recursos do Cypress | 7 fases/PRs; fecha P2-01, P2-02, P2-06 e P2-07 | §5 P2-08 |
| P2-08.01 | ✅ F1 · Comandos customizados | `getByTestId` (query), `texts` (child), `login` (parent), overwrite do `type` | plano Task 1 |
| P2-08.02 | ✅ F1 · Tags, filtro e retries | `@smoke`/`@regression`/`@api`; `npm test` exclui `@visual`; `retries` 2/0 | plano Task 2 |
| P2-08.03 | ✅ F1 · Evidência e eventos Node | `PASS-*` à prova de hang, screenshot + `.txt` em falha, vídeo por flag, `cypress-on-fix`; fechou P2-02/06/07/10 | plano Task 3 |
| P2-08.04 | ✅ F2 · `cy.session` no background | login cacheado em 2/3/5 sem vazar carrinho (36 s → 23 s); fechou P2-01 | plano Task 4 |
| P2-08.05 | ✅ F2 · `6.storage.feature` | `localStorage['cart-contents']` e cookie `session-username` (4 cenários) | plano Task 5 |
| P2-08.06 | ✅ F2 · `7.node_files.feature` | `cy.task`, `readFile`/`writeFile`, `cy.exec`, fixture com alias (3 cenários) | plano Task 6 |
| P2-08.07 | ✅ F3 · `8.network.feature` `@mocked` | `cy.intercept`: spy, stub, 404/500, delay, modificar resposta (7 cenários); `[R-MOCK]` reescrita | plano Task 7 |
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

#### P2-03 · k6 com `POST`/`PUT`/`DELETE`
- Expandir `performance/user_api_load.js` para cobrir os verbos `POST`/`PUT`/`DELETE` além do `GET` atual, alinhando o teste de carga à cobertura funcional já existente em `4.user_api.feature`.

#### P2-04 · Testes de contrato (schema) da API
- Avaliar testes de contrato (schema validation, ex. via `ajv` ou `zod`) para as respostas da API JSONPlaceholder, hoje validadas apenas por asserções pontuais de propriedade (`expect(response.body).to.have.property(...)`).

#### P2-11 · Spec ~30 s mais lenta sem falha
- 2026-12-11: `npm test` com 1 spec por rodada ~30 s acima do normal (`5.inventory` 35 s; `3.checkout` 39 s), com cenários somando < 8 s no JUnit, nenhuma falha e todos os `PASS-*` gravados. Hipótese (não provada): `cy.screenshot()` do `afterEach` estoura os 30 s, o guard engole e o arquivo é escrito depois. Medir antes de mexer: logar duração da captura (`after:screenshot`) ou baixar o `timeout` do screenshot e ver se o atraso cai.

#### P2-12 · `8.network` falha no Firefox (cache HTTP)
- 2026-12-11, Cypress 15.21.2, Firefox 160 local: suíte 46/49; falham `Should show broken images...`, `Should replace product images...` (`No request ever occurred`) e `Should render product names before slow images arrive` (`expected 640 to equal 0`). Causa: o `Before @mocked` só limpa/desliga o cache via CDP no Chromium; no Firefox as imagens (`max-age=600`) vêm do cache e não passam pelo intercept. Opções a medir: forçar `no-store` nas respostas de imagem desde o primeiro carregamento da spec, preferência do Firefox que desliga o cache, ou guarda documentada no step (`Cypress.isBrowser('firefox')`) em vez de `.skip`.

#### P2-08 · Release v5.0.0 — vitrine de recursos do Cypress
- Objetivo (operador, 2026-12-11): mostrar a recrutadores o repertório máximo do Cypress. Abordagem C: infra transversal na suíte atual + features `6`–`12` só para recursos que pedem cenário próprio + índice "Recurso → arquivo + cenário" no README. Fim da paridade 1:1 com o `playwright-e2e-portfolio`.
- Design: `docs/superpowers/specs/2026-12-11-v5-cypress-showcase-design.md`. Plano (tasks e validações): `docs/superpowers/plans/2026-12-11-v5-cypress-showcase.md`.
- Fases, uma PR cada: (1) fundação — comandos customizados, tags/retries, evidência em falha (fecha P2-02/06/07); (2) `cy.session` (fecha P2-01), storage/cookies, Node/arquivos; (3) rede `@mocked` com `cy.intercept` + reescrita de `[R-MOCK]`; (4) `cy.viewport` + interação avançada; (5) `cypress-axe` `@a11y` + regressão visual `@visual`; (6) CI com action oficial e matriz Chrome/Firefox/Edge; (7) release: README, `5.0.0`, `LOGS.md`, tag.
- Decisões: screenshot `PASS-*` mantido (padrão `cypress-enterprise-suite`) com `timeout: 60000`, pulado no `cypress open` e filtro de API pelo caminho da spec; `npm test` exclui `@visual`; baseline visual só Linux/Chrome no CI; `v1_legacy/` não adota a infra nova.
- Fora: Component Testing, `cy.origin`, Cypress Cloud (só nota no README), TypeScript. P1-02/03/04 ficam para depois da v5.
- Progresso 2026-12-11 (branch `feat/v5-fundacao`, sem PR): P2-08.01 e P2-08.02 commitadas e verdes (28/28 UI; smoke 5/5; `npm test` 35/35). Achado da 02: o preprocessor só lê `.cypress-cucumber-preprocessorrc.json` — o antigo `.cucumberrc.json` nunca foi carregado (renomeado). P2-08.03 bloqueada (P2-07/P2-10). Ledger de execução: `.superpowers/sdd/2026-12-11-v5-cypress-showcase/progress.md` (local, git-ignorado por `.superpowers/sdd/.gitignore`; some com `git clean -fdx` — se sumir, retomar pelo `git log`).
- Execução: nativa, nesta ordem, pelas sub-tarefas `P2-08.01`–`P2-08.13` da tabela §2 (cada uma = 1 Task do plano, com passos e validação lá). Sub-tarefa entregue sai da tabela; ao fim, o P2-08 inteiro vira ≤ 3 linhas em `LOGS.md` §2.
