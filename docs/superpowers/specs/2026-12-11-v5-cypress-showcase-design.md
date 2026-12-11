# Design — Release v5.0.0 · Vitrine de recursos do Cypress

> **Data:** 2026-12-11 · **Status:** aprovado pelo operador (2026-12-11) · **Base:** v4.0.0 (`main`, árvore limpa, 35 Scenarios BDD + 21 `it()` legados).

## 1. Intenção e porquê
- **Público:** recrutadores técnicos e avaliadores de portfólio, que passam poucos minutos no repositório.
- **Objetivo:** demonstrar o **repertório máximo do Cypress**, cada recurso usado de forma legítima (com asserção que prova algo) e **fácil de achar** (tabela "Recurso → arquivo:linha" no README).
- **Por que agora:** a v4 fechou a paridade funcional com o `playwright-e2e-portfolio`; a v5 assume o que é próprio do Cypress. A paridade deixa de ser 1:1 a partir daqui — decisão consciente, registrada no README.

## 2. Metas, não-metas e anti-metas
**Metas**
- Cobrir as áreas da §5 com ao menos um uso real cada.
- Manter os 35 Scenarios atuais verdes e com a mesma intenção.
- README com índice de recursos navegável.

**Não-metas**
- Component Testing (o repositório não tem código de aplicação).
- `cy.origin` (SauceDemo é de domínio único).
- Cypress Cloud (`--record`, paralelização paga, Test Replay, `cy.prompt`): só documentado como opcional no README.
- TypeScript (migração é outra release).

**Anti-metas (falha mesmo "funcionando")**
- Teste de vitrine que não prova nada (`[R-AFP]`): um recurso usado sem asserção significativa não conta.
- CI vermelho ou intermitente — para recrutador, CI vermelho anula a vitrine. Recurso instável fica fora do run padrão (tag) em vez de entrar quebrado.
- Mock vazando para os testes atuais: as features 1–5 continuam batendo em serviço real.
- Recurso "decorativo" em `commands.js` que nenhum teste usa.

## 3. Restrições
- AUTs públicas e não controladas: SauceDemo e JSONPlaceholder (`[R-MOCK]`, `[R-UI]`).
- Medido em 2026-12-11 no bundle do SauceDemo: o navegador pede só estáticos (`/assets/*.js|css`, imagens, Google Fonts) e reporta erros a `events.backtrace.io`; o carrinho vive em `localStorage['cart-contents']`. `cy.request` (suíte de API) **não** passa por `cy.intercept`.
- Regras do projeto valem: POM estrito `[R-POM]`, `Should ...` `[R-NOME]`, seletores `data-test` `[R-SEL]`, `.only`/`@focus` na criação `[R-ONLY]`, menor delta `[R-DELTA]`, sync de docs `[R-SYNC]`.
- Uma branch + PR por fase (`<tipo>/<nome-curto>`), merge manual do operador; commits Conventional, pt-BR, sem atribuição a IA.
- Versão do Cypress já é `^15.19` (`cy.press` disponível).

## 4. Abordagens consideradas
| | Abordagem | Troca | Decisão |
|---|---|---|---|
| A | Encaixar recursos nos 35 cenários atuais | sem arquivo novo, mas recursos ficam invisíveis e mock se mistura com teste real | descartada |
| B | Suíte vitrine separada, uma `.feature` por recurso | muito visível, mas recursos transversais (commands, session, retries, CI) não cabem numa feature | descartada |
| **C** | **Híbrido:** infra transversal na suíte atual + features novas só para recursos que pedem cenário próprio + índice no README | mais trabalho de docs; mostra "uso do recurso" e "desenho de framework" | **escolhida pelo operador** |

## 5. O que entra (decidido)
### 5.1 Infra transversal (aplicada à suíte atual)
- **Comandos customizados** em `commands.js`: parent (`cy.login`), child (encadeado num elemento), `Cypress.Commands.overwrite` (ex.: mascarar a senha no log do `type`), `Cypress.Commands.addQuery` (ex.: `cy.getByTestId`). Cada um usado por step real.
- **`cy.session`** no login de background das features 2, 3 e 5 (fecha `ROADMAP.md` P2-01) com `validate` (cookie `session-username`); os cenários de `1.login.feature` continuam fazendo login sem cache, para não mascarar regressão de autenticação. A sessão é gravada logo após o login (carrinho vazio) e o `testIsolation` limpa o storage entre cenários antes de restaurá-la: `cart-contents` não vaza entre cenários (validar na fase 2 rodando `2.cart` e `3.checkout` inteiras). A feature de storage não usa sessão cacheada.
- **`retries`** (`runMode`/`openMode`).
- **Tags** `@smoke` / `@regression` (+ `@mocked`, `@a11y`, `@visual` nas novas) com filtro do `@badeball/cypress-cucumber-preprocessor` e scripts npm por tag.
- **Evidência (padrão da `cypress-enterprise-suite`, decidido pelo operador):** o screenshot `PASS-*` do `afterEach` **continua** (é vitrine no relatório), corrigido: pulado no modo interativo (`Cypress.config('isInteractive')`); `timeout: 60000` explícito no `cy.screenshot` — acima dos 30000 ms em que o P2-07 estourou aqui (fecha P2-07); exclusão da API pelo caminho exato da spec (`4.user_api.feature` e o legado `4.user_api.cy.js`), não por substring do título (fecha P2-06). `screenshotOnRunFailure` volta ao default `true` (fecha P2-02) + vídeo só de spec falho (apagado no `after:spec` quando passa). Falha também grava um diagnóstico enxuto (`cypress/reports/failures/<teste>.txt`: erro, URL, trecho do DOM) via `cy.window` + `cy.writeFile`.
- **Eventos Node** em `setupNodeEvents` (`before:run`/`after:spec`/`after:run`) e **`cy.task`** para algo útil (ex.: log no terminal, leitura/escrita de arquivo).
- **CI:** `cypress-io/github-action`, matriz Chrome/Firefox/Edge (Electron opcional), cache de dependências, upload de relatórios e screenshots/vídeos por navegador.

### 5.2 Features novas (numeração continua: 6+)
- **Rede (`@mocked`)** — `cy.intercept`: espionar (alias + `cy.wait('@x')`), stub de imagens de produto, forçar 404/500 em asset, atraso (`delay`), modificar resposta, e espionar o envio a `backtrace.io` com um usuário que gera erro (`error_user`). Única feature onde mock é permitido.
- **Estado e storage** — `cy.window`/`localStorage['cart-contents']` (montar carrinho sem UI e asserir a tela), `cy.clearLocalStorage`, cookie `session-username` via `cy.getCookie`/`setCookie`.
- **Responsivo** — `cy.viewport` com presets (mobile/tablet/desktop) sobre o mesmo fluxo.
- **Acessibilidade (`@a11y`)** — `cypress-axe` nas páginas principais, com regras/impactos configurados para não ficar vermelho por violação conhecida da AUT (violações conhecidas listadas, não ignoradas em silêncio).
- **Regressão visual (`@visual`)** — plugin de snapshot; baseline gerado num só ambiente.
- **Node e arquivo** — `cy.readFile`/`cy.writeFile`, `cy.task`, `cy.exec` (ex.: conferir algo do ambiente), `cy.fixture` com alias.
- **Interação avançada** — `cy.press`, `.within`, `.trigger`, `.invoke`, `.its`, `.each`, `cy.clock`/`cy.tick` onde houver o que medir.

### 5.3 Docs
- README: seção nova **"Cypress Feature Index"** (recurso → arquivo:linha → o que prova); `Features & Scope`, `Project Structure`, `Executing Tests` (scripts por tag), `CI/CD`, nota sobre fim da paridade 1:1 e Cloud opcional.
- `.agents/`: `[R-MOCK]` reescrita para "mock só em feature `@mocked`"; contagens §1, índice §10.0, inventário §10.x; P2-01/P2-02/P2-06/P2-07 saem do backlog para `LOGS.md`.
- `package.json` → `5.0.0`; tag `v5.0.0` ao final.

### 5.4 O que roda onde (decisão do agente, corrigível)
- `npm test` roda tudo, exceto `@visual`. `v1_legacy/` continua fora do run padrão e do CI.
- CI: matriz Chrome/Firefox/Edge com o run padrão; `@visual` só no job Chrome (baseline gerado em Linux/Chrome no CI, nunca local).
- A feature `@mocked` não depende do `backtrace.io` real: o envio é interceptado e respondido por stub; o teste prova que a chamada sairia com o payload esperado.
- O legado não adota a infra nova; é rodado uma vez na fase 7 (`--spec "cypress/e2e/v1_legacy/**"`) para provar que o `overwrite` do `type` não o quebrou.
- Índice do README: arquivo + nome do cenário/step (sem número de linha, que apodrece a cada edição).

## 6. Fatiamento em fases (uma PR cada, nesta ordem)
1. **Fundação:** comandos customizados, `retries`, tags + scripts, evidência em falha (P2-02/06/07), eventos Node.
2. **Sessão e estado:** `cy.session` (P2-01) + feature de storage/cookies.
3. **Rede:** feature `@mocked` + reescrita de `[R-MOCK]`.
4. **Responsivo + interação avançada.**
5. **Qualidade:** acessibilidade e regressão visual.
6. **CI:** action oficial + matriz de navegadores.
7. **Release:** README (índice de recursos), versão `5.0.0`, `LOGS.md`, tag.

## 7. Deixado para o construtor
- Escolha do plugin de regressão visual (restrição: baseline só Linux/Chrome no CI, §5.4).
- Nomes exatos das features novas, dos comandos e das tags secundárias.
- Quais assets interceptar e como provar o efeito na tela (ex.: imagem quebrada visível).
- Quais navegadores ficam obrigatórios no CI se algum se mostrar instável contra o SauceDemo.
- Onde `cy.clock` tem uso legítimo (se não houver, documentar e omitir em vez de forçar).
