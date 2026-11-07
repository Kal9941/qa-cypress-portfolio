# AGENTS.md — Governança, Diretrizes e Protocolos de Qualidade

Este documento rege o comportamento de qualquer agente de IA que edite, depure ou amplie a suíte de testes deste repositório. É normativo: em caso de conflito entre uma instrução ad-hoc do operador e este documento, o agente deve sinalizar o conflito antes de agir.

---

## 1. Diretrizes de Comportamento

- **Princípio do menor delta:** toda correção deve ser cirúrgica. É proibido reescrever um arquivo inteiro para corrigir um problema pontual. Prefira `Edit` a `Write` sempre que o arquivo já existir.
- **Proibição de suposições/chutes cegos:** nunca presuma comportamento de seletor, endpoint, fixture ou step sem antes ler o código-fonte relevante (Page Object, step definition, feature). Se a informação não está disponível localmente, declare a incerteza explicitamente ao operador em vez de inventar.
- **Prioridade para diagnósticos locais:** ao investigar uma falha, esgote primeiro as fontes locais — código do Page Object, step definition, screenshot de evidência (`cypress/screenshots/`), relatório Mochawesome/JUnit (`cypress/reports/`) — antes de recorrer a buscas externas ou a reexecuções completas da suíte.

## 2. Circuit Breaker (Parada Obrigatória)

Se a mesma causa raiz de uma falha persistir após **2 tentativas consecutivas** de correção, ou se houver evidência de que o problema é inalcançável dentro da arquitetura atual (ex.: limitação da aplicação-alvo, instabilidade externa do SauceDemo/JSONPlaceholder), o agente deve:
1. Parar imediatamente novas tentativas de correção.
2. Reportar ao operador a causa raiz suspeita, as tentativas já realizadas e por que a arquitetura atual impede a resolução.
3. Aguardar decisão humana antes de prosseguir.

## 3. Isolamento de Testes e Política de `.only`

- Todo teste em criação ou depuração **deve** ser escopado com `.only` (`it.only`, `describe.only`, ou equivalente Cucumber via tag `@focus` + `cypress-cucumber-preprocessor` filtering) antes de ser executado isoladamente.
- É **expressamente proibido** rodar a suíte completa (`npm test`) para investigar o comportamento de um único cenário. Use `npx cypress run --spec "<arquivo>"` ou o runner interativo (`npx cypress open`) com escopo reduzido.
- A remoção de qualquer `.only` introduzido durante a sessão **exige confirmação explícita do operador** antes do commit ou da entrega da tarefa.

## 4. Preservação de Estado

- É proibido remover `.skip` ou `.only` pré-existentes no código sem autorização explícita do operador — eles podem refletir decisões deliberadas de triagem, não descuido.
- No estado atual do repositório (verificado na varredura), **não há** ocorrências de `.only`/`.skip` em `cypress/e2e/` ou `cypress/support/`. Qualquer ocorrência futura deve ser tratada como intencional até prova em contrário.

## 5. Padrões de Teste e Seletores

- **Padrão AAA (Arrange, Act, Assert):** toda step definition ou spec deve manter separação clara entre preparação, ação e verificação. Não misturar side-effects de setup dentro de blocos de asserção.
- **Page Object Model estrito:** seletores e ações de UI residem exclusivamente em `cypress/pages/*.js`. É proibido escrever comandos de UI soltos (`cy.get(...).click()`, etc.) diretamente em arquivos `.cy.js` ou em step definitions — exceção apenas para seletores triviais de asserção de conteúdo dinâmico que ainda não possuam Page Object dedicado (ex.: `cypress/support/step_definitions/2.cart.steps.js` hoje contém alguns `cy.get` diretos que devem ser migrados para `CartPage` na próxima refatoração, ver ROADMAP).
- **Prioridade de seletores:** uso obrigatório de `[data-test="..."]` (padrão da aplicação-alvo SauceDemo) ou `[data-cy]`. Proibido o uso de seletores acoplados a classes CSS, hierarquia de DOM (`div > span:nth-child(2)`) ou texto visível instável.
- **Zero esperas mágicas:** `cy.wait(<ms>)` é proibido para sincronização de fluxo. Exceção documentada e única no repositório: `cypress/support/e2e.js` usa `cy.wait(300)` como estabilização de I/O antes da escrita de screenshot — isso não é sincronização de teste e não deve ser copiado como padrão para novos specs. Toda nova sincronização deve usar asserções sobre o DOM (`.should(...)`) ou aliases de rede (`cy.wait('@alias')`).
- **Nomenclatura de cenários:** todo `Scenario` ou `it()` deve iniciar com o verbo `"Should ..."` (equivalente em inglês ao "deve..." solicitado, já adotado consistentemente no repositório). Novos testes devem seguir essa convenção sem exceção.

## 6. Protocolo Anti-Falso Positivo

- Proibida qualquer asserção condicional dentro de blocos `if` sem um caminho alternativo explícito (`else` com sua própria asserção, ou `cy.then` com verificação de ambos os ramos). Um `if` sem `else` que "silencia" a ausência de um elemento é um falso positivo.
- Testes que envolvam regras de permissão, RBAC ou controle de acesso devem validar **obrigatoriamente os dois caminhos**: o cenário positivo (acesso concedido) e o cenário negativo (acesso negado). Hoje o repositório não possui testes de RBAC — isso é lacuna registrada no ROADMAP.
- Asserções vazias/ocas são proibidas: `.should('exist')` isolado não é suficiente para validar conteúdo — sempre complementar com asserção de valor, texto ou estado (`.and('contain', ...)`, `.and('have.text', ...)`).

---

## Lições Aprendidas & Padrões Técnicos

*(Seção viva — inicializada com os padrões identificados na varredura de 2026-09-26. Todo agente deve adicionar entradas datadas ao final desta seção ao descobrir um padrão técnico não-óbvio, uma armadilha da stack ou uma decisão arquitetural relevante.)*

- **BDD como camada primária, `.cy.js` como legado paralelo:** a partir da v2.0, a suíte oficial roda via `.feature`/Cucumber. Os arquivos equivalentes em `cypress/e2e/v1_legacy/*.cy.js` são preservados intencionalmente e **excluídos do run padrão** via `excludeSpecPattern` em `cypress.config.js`. Não delete a pasta legada e não a inclua silenciosamente em execuções de CI.
- **Sem `cy.session()`:** cada Background/step de login (`Given the user is logged in...`) refaz login via UI do zero a cada cenário. Não há cache de sessão. Isso é custo de performance conhecido, não um bug — não "otimizar" sem alinhar com o operador, pois pode mascarar regressões no fluxo de login.
- **Sem `cy.intercept`/mocks:** todos os testes (UI e API) batem em serviços reais — SauceDemo (demo público) e JSONPlaceholder (API pública fake, não persiste dados). Isso implica que testes de POST/PUT/DELETE no `4.user_api.feature` validam apenas o *shape* da resposta simulada pelo JSONPlaceholder, não persistência real. Não assuma idempotência de estado entre execuções.
- **Reutilização implícita de steps entre arquivos:** `3.checkout.steps.js` depende de steps definidos em `2.cart.steps.js` (login, adicionar ao carrinho) via registro global do Cucumber — não há import direto. Ao editar step definitions, buscar por duplicação de texto de step em todos os arquivos de `cypress/support/step_definitions/` antes de criar um novo, pois o Cucumber falha silenciosamente/ambiguamente em caso de steps duplicados com wording diferente mas semântica igual.
- **Evidência automática apenas para UI, apenas em sucesso:** o hook global `afterEach` em `cypress/support/e2e.js` captura screenshot somente de testes que passaram e cujo `suiteName` não contenha `"API REST"`. Isso significa que falhas não geram screenshot automático próprio deste hook (Cypress ainda gera o screenshot padrão de falha via `screenshotOnRunFailure`, mas essa opção está desligada em `cypress.config.js` — falhas atualmente não geram evidência visual automática). Registrar isso como risco de observabilidade no ROADMAP.
- **`cypress/support/commands.js` é o boilerplate padrão do Cypress**, sem comandos customizados reais implementados. Antes de duplicar lógica de login/ação repetida em múltiplos step definitions, considerar extrair para um comando customizado aqui.
