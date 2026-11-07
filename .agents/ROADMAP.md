# ROADMAP.md — Controle Executivo e Backlog de QA

## Cabeçalho Executivo

- **Data de inicialização da estrutura `.agents/`:** 2026-09-26
- **Contagem canônica total de testes:** 42 blocos de teste (21 Scenarios BDD ativos em `npm test` + 21 `it()` legados preservados, excluídos do run padrão)
- **Versão do projeto na inicialização:** v3.0.0 (`package.json`)

---

## Log de Entregas Concluídas

| Data | Entrega |
|---|---|
| 2026-09-26 | Inicialização da estrutura de inteligência `.agents/` (`AGENTS.md`, `PROJECT_CONTEXT.md`, `ROADMAP.md`) via varredura técnica completa do repositório. |
| (histórico, ver README) | v1.0 — Fundação arquitetural: cobertura E2E Web & REST API com POM e CI/CD via GitHub Actions. |
| (histórico, ver README) | v2.0 — Migração para BDD (Gherkin/Cucumber), compilação via Esbuild, dados dinâmicos com Faker.js. |
| (histórico, ver README) | v3.0 — Integração de scripts de performance k6, thresholds de SLA, preservação da suíte legada, documentação enterprise. |

---

## Backlog Priorizado de Automação

### `[P0]` Cobertura de fluxos críticos de negócio

- [ ] Nenhuma lacuna crítica de caminho feliz identificada nos módulos existentes (login, carrinho, checkout, API CRUD já cobrem os fluxos principais do SauceDemo/JSONPlaceholder). Reavaliar caso o escopo da AUT mude.
- [ ] Validar que o fluxo de checkout completo (`3.checkout.feature`) cobre múltiplos itens no carrinho antes da finalização — hoje o Background sempre adiciona apenas o backpack (`3.checkout.feature:8`).

### `[P1]` Regras de negócio intermediárias, validações de formulário e erro/exceção

- [ ] Adicionar cenário de checkout com preenchimento parcial (apenas último nome ou apenas CEP em branco) — hoje só existe o caminho "tudo vazio" (`3.checkout.feature:16`).
- [ ] Cobrir cenário de erro para `PUT`/`DELETE` da API contra um `userId` inexistente (ex.: `/users/9999`) — hoje `4.user_api.feature` só cobre o caminho positivo para os 4 verbos HTTP.
- [ ] Cobrir cenário de RBAC/permissão com os usuários alternativos documentados pelo SauceDemo (`locked_out_user`, `problem_user`, `performance_glitch_user`) — atualmente só `standard_user` é exercitado. Alinhado ao Protocolo Anti-Falso Positivo em [[AGENTS]], todo teste de permissão deve validar caminho positivo e negativo.
- [ ] Migrar os `cy.get(...)` diretos remanescentes em `cypress/support/step_definitions/2.cart.steps.js` (linhas 14, 18, 30, 39, 45, 49, 53, 59) para métodos dedicados em uma futura `InventoryPage`/extensão de `CartPage`, em conformidade com a regra de POM estrito de [[AGENTS]].

### `[P2]` Infraestrutura, relatórios e testes de carga/contrato

- [ ] Avaliar introdução de `cy.session()` para cache de login entre cenários, reduzindo tempo total de execução — requer validação cuidadosa para não mascarar regressões no fluxo de autenticação (ver nota em [[AGENTS]] "Lições Aprendidas").
- [ ] Reativar ou reavaliar `screenshotOnRunFailure` (hoje `false` em `cypress.config.js:31`) para garantir evidência visual automática em falhas, não apenas em sucessos — lacuna de observabilidade registrada em [[AGENTS]].
- [ ] Expandir `performance/user_api_load.js` para cobrir os verbos `POST`/`PUT`/`DELETE` além do `GET` atual, alinhando o teste de carga à cobertura funcional já existente em `4.user_api.feature`.
- [ ] Avaliar testes de contrato (schema validation, ex. via `ajv` ou `zod`) para as respostas da API JSONPlaceholder, hoje validadas apenas por asserções pontuais de propriedade (`expect(response.body).to.have.property(...)`).
- [ ] Consolidar `cypress/fixtures/example.json` (boilerplate não utilizado) — remover ou substituir por fixtures reais caso dados estáticos passem a ser necessários.
