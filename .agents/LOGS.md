# LOGS.md — Changelog de Validações e Entregas · QA Cypress Portfolio

> **Só escrita:** nunca é lido na abertura da sessão; consultar por `Grep` de issue, PR, arquivo (`2.cart.feature`, `P1-04`) ou data. Regras de escrita em `AGENTS.md` §0.1 `[R-DOC]` e §6.2.
> **Gatilhos de leitura (Mapa do `AGENTS.md`):** (1) operador citou issue/PR → `Grep` pelo número antes de agir: já validada? parcialmente coberta? (2) `[F-CRIAR]` passo 1 → item removido/descartado de propósito não é recriado; (3) item documentado como validado está quebrando → em que data e como foi validado, com que ressalva; (4) pergunta sobre o que foi feito numa issue/sessão; (5) `atualiza-context` antes de escrever → completar a entrada existente, não duplicar.
> **O que vai onde:** §1 = uma linha por evento (validação, homologação, revalidação, pedido fechado, correção ou regra fora do backlog) · §2 = só **itens do backlog** entregues (≤ 3 linhas; o detalhe fica no PR/commit) · §3 = histórico sem data ou anterior ao ACF. Toda entrada de §1/§2 começa com `- AAAA-MM-DD`, mais recente primeiro; linhas ≤ 600 caracteres (o lint confere tudo).

## 1. Validações e incrementos
> Uma linha por evento, mais recente primeiro: `- <AAAA-MM-DD> (<sessão>) · <arquivo/identificadores> · Issue/PR · resultado`.
- 2026-12-11 · P2-12 · prefs de cache: 3→1 falha; `image.cache.size=0` travou o Firefox (descartado); medição de tempos mostrou `cy.visit` preso ao `load` até as imagens atrasadas (5,6 s); após navegação pela SPA, `8.network` 7/7 em Firefox e Chrome.
- 2026-12-11 · P2-09 · reproduzido com qualquer par de specs e num projeto mínimo sem plugin (Chrome e Edge 158); some com Cypress 15.21.2 no mesmo projeto mínimo; suíte 49/49 em Chrome, Electron e Edge.
- 2026-12-11 · Task 7 · RED 7/7 por steps indefinidos; flaky de cache achado (`No request ever occurred`) e resolvido via CDP; `res.body =` ignorado (4 variantes) → `res.send`; feature 2× 7/7; `npm test` 49/49.
- 2026-12-11 · Task 6 · `7.node_files` 3/3 (RED antes); `npm test` 42/42. Observação: `5.inventory` levou 35 s numa rodada (cenários < 3 s; tempo fora dos testes, todos os `PASS-*` gravados) — não reproduzido, sem falha.
- 2026-12-11 · Task 5 · `6.storage.feature` 4/4 (RED por steps indefinidos antes); ids de `cart-contents` medidos pela UI (backpack 4, bike light 0, bolt 1, fleece 5, onesie 2, red 3); `npm test` 39/39.
- 2026-12-11 · Task 4 · features 2/3/5: baseline 16/16 em 36 s → 16/16 em 23 s com `cy.session`; vazamento de carrinho coberto pelo cenário 4 de `2.cart` (clica "add" da mochila deixada no cenário 3).
- 2026-12-11 · Task 3 (P2-07/P2-10) · Electron/Windows: vídeo off 3/3 verdes (antes 2/3 vermelhas com vídeo); P2-10 reproduzido com `timeout: 1` no screenshot e zerado pelo guard; prova de falha (cenário `@focus` temporário, removido) gerou screenshot por tentativa, vídeo e `.txt`; `npm test` 3× 35/35.
- 2026-12-10 · Releases por commit: tags `v1.0.0` (`faf4a90`), `v2.0.0` (`9d7a49e`), `v3.0.0` (`1fa1fda`) e `v4.0.0` (`e0783e5`, merge do PR #3; CI 35/35) com GitHub Releases e notas derivadas do `git log` entre tags.
- 2026-12-10 · 14 cenários novos (v4.0) · `npx cypress run` Electron: 35/35 na rodada completa final; sonda negativa (`taxRate` 0.09) derruba só o cenário de totais; 1 rodada anterior com timeout do `cy.screenshot()` no `afterEach` (`ROADMAP.md` P2-07).
- 2026-12-10 · `.agents/` · inventário revarrido por Grep: 21 `Scenario` + 21 `it()`, todos os `L:` conferem; 0 `.only`/`.skip`/`@focus`; P1-04 corrigido (linha 45 de `2.cart.steps.js` não tem mais `cy.get`).

## 2. Log Executivo de Entregas (mais recente primeiro)
> Item entregue do backlog vira ≤ 3 linhas aqui (data, PR, resultado, o que cobre) — `AGENTS.md` `[R-SYNC]`.
- 2026-12-11 · **P2-12** · `8.network` verde no Firefox: cache HTTP desligado por preferência no `before:browser:launch`; cenário de atraso via navegação da SPA e prova pela rede. Libera o Firefox na matriz (P2-08.12).
- 2026-12-11 · **P2-09** · Cypress `15.19.0` → `15.21.2`: fim do `Error: * is not a valid URL` na 2ª spec em Chrome/Edge 158. Destrava a matriz de navegadores (P2-08.12).
- 2026-12-11 · **P2-08.07 (v5 F3, Task 7)** · `8.network.feature` `@mocked` (7): spy/stub/404/delay de imagens, relatório de erro do `error_user` stubado, 500 stubado e resposta real modificada; `[R-MOCK]` reescrita. 49 cenários BDD.
- 2026-12-11 · **P2-08.05/06 (v5 F2, Tasks 5–6)** · `6.storage.feature` (4) e `7.node_files.feature` (3, task `readCatalogFromDisk`); `countFiles` do plano não criada (nenhum cenário a usaria). 42 cenários BDD.
- 2026-12-11 · **P2-08.04 (v5 F2, Task 4)** · `cy.loginBySession` (`cy.session` + `validate` do cookie `session-username`) no Background das features 2/3/5; `1.login` sem cache. Fecha P2-01.
- 2026-12-11 · **P2-08.03 (v5 F1, Task 3)** · evidência em falha (screenshot nativo + `.txt` de diagnóstico), `PASS-*` só UI/headless e à prova de hang (`cy.once('fail')`), vídeo por flag, eventos Node com `cypress-on-fix`. Fecha P2-02, P2-06, P2-07 e P2-10.
- 2026-12-10 · **v4.0.0** · paridade funcional com `playwright-e2e-portfolio`: 21 → 35 cenários BDD (+2 login, +5 `5.inventory`, +1 cart, +3 checkout, +3 API), oráculo `fixtures/products.json`, `5.InventoryPage.js`. Entregues P0-01 (checkout multi-item), P1-01 (campos obrigatórios parciais), P2-05 (`example.json` removido); P1-03 parcial (`locked_out_user`).

## 3. Notas históricas
> Formato livre: criação do projeto, migrações, histórico anterior a este log.
- 2026-12-10 · Migração de `.agents/` para o Agents Context Framework (ACF), padrão do `cypress-enterprise-suite`: quente/frio com `<!-- fim-quente -->`, Mapa de leitura, âncoras `[R-*]`/`[F-*]`, backlog em tabela + §5, `LOGS.md`, skills genéricas em `.agents/skills/` e `npm run docs:lint`.
- 2026-09-26 · Inicialização da estrutura de inteligência `.agents/` (`AGENTS.md`, `PROJECT_CONTEXT.md`, `ROADMAP.md`) via varredura técnica completa do repositório.
- (histórico, ver README) · v3.0 — Integração de scripts de performance k6, thresholds de SLA, preservação da suíte legada, documentação enterprise.
- (histórico, ver README) · v2.0 — Migração para BDD (Gherkin/Cucumber), compilação via Esbuild, dados dinâmicos com Faker.js.
- (histórico, ver README) · v1.0 — Fundação arquitetural: cobertura E2E Web & REST API com POM e CI/CD via GitHub Actions.
- Até 2026-12-10, `.agents/` seguia um formato livre (seções numeradas §1–§6 + "Lições Aprendidas" no `AGENTS.md`; inventário em `PROJECT_CONTEXT.md` §4). A migração moveu o texto sem reescrevê-lo; o formato antigo fica no histórico do git (commit `0104ef4`).
