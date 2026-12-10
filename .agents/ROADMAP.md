# ROADMAP.md — Status, Backlog Priorizado e Coordenação · QA Cypress Portfolio

> **Atualizado:** 2026-12-10 · **Como ler:** quente até `<!-- fim-quente -->` — §1 números, §2 tabela do backlog (título + 1 linha), §3 ponteiro, §4 multi-sessão. Frio: §5 corpo de cada item (abrir por `Grep "#### P1-01"`). Histórico de validações e entregas: `LOGS.md`.

## 1. Status
- **42 blocos de teste** — 21 Scenarios BDD ativos em `npm test` (`1.login` 10 · `2.cart` 5 · `3.checkout` 2 · `4.user_api` 4) + 21 `it()` legados em `v1_legacy/`, preservados e excluídos do run padrão. Mesma fonte de `PROJECT_CONTEXT.md` §1.
- Exceções ativas (`.only`/`.skip`/`@focus`, desativados, vermelhos propositais): nenhuma (Grep em `cypress/e2e/` e `cypress/support/`, 2026-12-10).
- Versão do projeto: v3.0.0 (`package.json`).

---

## 2. Backlog Ativo Priorizado
> Uma linha por item: prioridade no ID (`P0` fluxo crítico de negócio · `P1` regra/validação/erro pendente · `P2` infraestrutura, relatórios, carga e contrato), título, resumo de 1 linha e onde está o corpo (§5, frio). Item entregue sai daqui e vira ≤ 3 linhas em `LOGS.md` §2. Nunca escrever investigação nesta tabela — vai no §5.

| ID | Item | Resumo | Detalhe |
|---|---|---|---|
| P0-01 | Checkout com múltiplos itens | o Background do checkout só adiciona o backpack | §5 P0-01 |
| P1-01 | Checkout com preenchimento parcial | só existe o caminho "tudo vazio" | §5 P1-01 |
| P1-02 | Erro de API para `userId` inexistente | `PUT`/`DELETE` só cobrem o caminho positivo | §5 P1-02 |
| P1-03 | Usuários alternativos do SauceDemo | só `standard_user` é exercitado; validar positivo e negativo | §5 P1-03 |
| P1-04 | Migrar `cy.get` diretos de `2.cart.steps.js` | POM estrito: mover para Page Object | §5 P1-04 |
| P2-01 | Avaliar `cy.session()` | cache de login sem mascarar regressão de autenticação | §5 P2-01 |
| P2-02 | Evidência visual em falhas | `screenshotOnRunFailure: false` e hook só captura sucesso | §5 P2-02 |
| P2-03 | k6 com `POST`/`PUT`/`DELETE` | carga hoje cobre só `GET /users` | §5 P2-03 |
| P2-04 | Testes de contrato (schema) da API | trocar asserções pontuais por schema (`ajv`/`zod`) | §5 P2-04 |
| P2-05 | Consolidar `fixtures/example.json` | boilerplate não utilizado | §5 P2-05 |
| P2-06 | Filtro `"API REST"` do hook de evidência | não casa com a Feature BDD `REST API - ...` | §5 P2-06 |

---

## 3. Log de Entregas
> Vive em `LOGS.md` §2 (só escrita; consultar por Grep de issue/PR). Entrega nova: ≤ 3 linhas lá, nunca aqui.

---

## 4. Mudanças Não Commitadas por Sessão (coordenação multi-sessão, `AGENTS.md` `[R-MULTI]`)
> Sessão que fecha sem commit registra aqui os arquivos tocados, o estado (`pronto para commit` / `NÃO COMMITAR ainda: <motivo>`) e o `Commit sugerido:`. Depois do commit sair, apagar as linhas cobertas por ele.

| Sessão | Quando (ISO) | Arquivos | Resumo |
|---|---|---|---|
| | | | |

---

<!-- fim-quente -->

## 5. Detalhe dos Itens do Backlog (frio — corpo integral de cada ID da tabela §2)
> Abrir por `Grep "#### <ID>"`. Ao atualizar um item: o corpo muda aqui, a linha da tabela §2 só se o título/resumo mudar.

### 🔴 P0 — Cobertura de fluxos críticos de negócio
- Nenhuma lacuna crítica de caminho feliz identificada nos módulos existentes (login, carrinho, checkout, API CRUD já cobrem os fluxos principais do SauceDemo/JSONPlaceholder). Reavaliar caso o escopo da AUT mude.

#### P0-01 · Checkout com múltiplos itens
- Validar que o fluxo de checkout completo (`3.checkout.feature`) cobre múltiplos itens no carrinho antes da finalização — hoje o Background sempre adiciona apenas o backpack (`3.checkout.feature:8`).

### 🟡 P1 — Regras de negócio intermediárias, validações de formulário e erro/exceção

#### P1-01 · Checkout com preenchimento parcial
- Adicionar cenário de checkout com preenchimento parcial (apenas último nome ou apenas CEP em branco) — hoje só existe o caminho "tudo vazio" (`3.checkout.feature:16`).

#### P1-02 · Erro de API para `userId` inexistente
- Cobrir cenário de erro para `PUT`/`DELETE` da API contra um `userId` inexistente (ex.: `/users/9999`) — hoje `4.user_api.feature` só cobre o caminho positivo para os 4 verbos HTTP. Medir antes o que o JSONPlaceholder devolve (`AGENTS.md` `[F-CRIAR]` passo 2).

#### P1-03 · Usuários alternativos do SauceDemo
- Cobrir cenário de RBAC/permissão com os usuários alternativos documentados pelo SauceDemo (`locked_out_user`, `problem_user`, `performance_glitch_user`) — atualmente só `standard_user` é exercitado. Alinhado ao Protocolo Anti-Falso Positivo (`AGENTS.md` §3.6 `[R-AFP]`), todo teste de permissão deve validar caminho positivo e negativo.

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

#### P2-05 · Consolidar `fixtures/example.json`
- Consolidar `cypress/fixtures/example.json` (boilerplate não utilizado) — remover ou substituir por fixtures reais caso dados estáticos passem a ser necessários.

#### P2-06 · Filtro `"API REST"` do hook de evidência
- `cypress/support/e2e.js` pula o screenshot quando `suiteName.includes('API REST')`, mas a Feature ativa é `REST API - Users Endpoint Tests` (`4.user_api.feature:1`): os 4 cenários de API do BDD geram `PASS-*.png` sem conteúdo útil. Só o legado (`API REST - Users Endpoint Tests`) casa com o filtro. Corrigir o filtro (ex.: casar os dois nomes, ou usar tag `@api`) e validar com `--spec` das duas suítes. Achado por leitura de código em 2026-12-10; não executado.
