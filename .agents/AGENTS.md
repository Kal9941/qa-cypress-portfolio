# AGENTS.md — Regras Operacionais do Agente · QA Cypress Portfolio (Cypress + Cucumber BDD + k6)

> **Atualizado:** 2026-12-14 · **Template ACF:** v2.3.0, perfil QA · **Contagens canônicas:** `PROJECT_CONTEXT.md` §1 · **Âncoras estáveis:** `[R-*]` = regra, `[F-*]` = fluxo — referencie a âncora, nunca "item N". · **Checklist sempre-verificar:** §0 `[R-CHECK]`.
> **Casa única de cada fato:** regras e lições → este arquivo · sistema, contratos e inventário → `PROJECT_CONTEXT.md` · status e backlog → `ROADMAP.md` · o que já aconteceu → `LOGS.md`.
> **Como ler:** quente até `<!-- fim-quente -->` (a skill `inicia-contexto-projeto` lê só isso); o resto é frio, aberto sob demanda pelo **Mapa** abaixo. Numeração das seções preservada nos dois lados.

Este documento rege o comportamento de qualquer agente de IA que edite, depure ou amplie a suíte de testes deste repositório. É normativo: em caso de conflito entre uma instrução ad-hoc do operador e este documento, o agente deve sinalizar o conflito antes de agir.

## Mapa de leitura sob demanda
> **Quente** = tudo acima de `<!-- fim-quente -->`. **Frio** = seções abaixo do marcador, numeração original; abrir por `Grep '^### <nº>'` → `Read` daquela linha até o próximo cabeçalho. A coluna "Ler quando" é o gatilho: sem gatilho, não ler.

| Seção (frio) | O que responde | Ler quando |
|---|---|---|
| §1.2.1 Técnicas de diagnóstico | fontes locais de evidência (Page Object, step, screenshot, relatórios) antes de reexecutar | ao abrir qualquer investigação; `[F-FALHA]` |
| §1.7 `[R-TOOLS]` | comandos e ferramentas de execução/inspeção do projeto | antes de rodar teste, k6 ou lint em área nova |
| §2.3 Assinaturas de falha | o que cada mensagem/sintoma recorrente significa | `[F-FALHA]`, com o log de falha em mãos |
| §3.3 `[R-MOCK]` | mock só na feature `@mocked`; cache, `res.send`, `cy.request` × intercept | antes de introduzir mock/intercept; falha intermitente de rede/API |
| §3.5 `[R-SEL]` | hierarquia de seletores `data-test`, proibição de espera estática | antes de escolher seletor; "não encontrado"/"não visível"/"detached" |
| §3.6 `[R-AFP]` | asserção que passa sem provar nada (`if` sem `else`, RBAC unidirecional, `should('exist')` isolado) | ao revisar ou escrever asserção |
| §3.7 `[R-BDD]` | registro global de steps, reuso entre arquivos, suíte legada `v1_legacy`, `commands.js` | antes de criar/editar step definition ou `.feature`; erro de step ambíguo/indefinido |
| §4.1 SauceDemo `[R-UI]` | login cacheado por `cy.session` nas features 2/3/5, login sem cache na 1 | a tarefa toca login, carrinho ou checkout |
| §4.2 JSONPlaceholder `[R-UI]` | API fake sem persistência; o que POST/PUT/DELETE provam | a tarefa toca `4.user_api` ou o script k6 |
| §5 `[R-ERR]` | evidência automática (hook `afterEach`), reporters Mochawesome/JUnit | ao ler um relatório de falha; ao mexer em `cypress.config.js`, `e2e.js` ou reporters |
| §7 `[R-README]` | padrão do README público: título, badges, ordem das seções, autor, licença | antes de editar o `README.md`; mudou contagem, versão de ferramenta ou CI |
| `PROJECT_CONTEXT.md` §6+ | contratos da API, performance, inventário por cenário | ver o Mapa daquele arquivo |
| `ROADMAP.md` §5 | corpo integral de cada item do backlog | ao pegar um item da tabela §2 (`Grep "#### <ID>"`) |
| §6.2–§6.3 `[R-SKILL]` | particularidades de `atualiza-context` e `pre-commit` | quando a skill roda (ela abre a própria subseção com `Grep '^### 6.2'` / `'^### 6.3'`) |
| `LOGS.md` (Grep por issue/PR/arquivo/data) | o que já foi validado, como, e o que foi removido de propósito | (1) operador cita issue/PR → conferir antes de agir; (2) `[F-CRIAR]` passo 1; (3) item "validado" quebrando → quando/como foi validado; (4) pergunta sobre o que foi feito; (5) `atualiza-context` antes de escrever |

---

## 0. Diretrizes Principais — verificar sempre `[R-CHECK]`
Checklist de disciplina operacional, válido para **todo** turno.

| Quando | Verificar |
|---|---|
| Início da sessão | ler só o quente (`[R-SKILL]` §6.1); medir o estado real (`git status`, Grep de `.only`/`.skip`/`@focus` em `cypress/e2e/` e `cypress/support/`) em vez de confiar só no doc |
| Início de resposta sobre uma issue/tarefa | `[R-ISSUE]`: declarar o identificador dito pelo operador no chat; sem identificador → perguntar antes de agir |
| Antes de codificar | `[R-EVID]`: evidência primeiro (log, erro, código real), nunca chute; `[R-CRIT]`: avaliar a sugestão do operador antes de implementar |
| Antes de mudar arquitetura | `[R-PLANO]`: plano aprovado pelo operador antes de implementar |
| Corrigir uma falha | `[R-DIAG]`: 2 tentativas na mesma causa ou 3 fixes no mesmo alvo → parar e perguntar; `[R-CAUSA]`: bug real × erro de teste/ambiente |
| Fechar o turno | `[R-SYNC]`: docs sincronizados no mesmo turno; resumo com o que foi tocado (`[R-QUEMEU]`, `[R-WHO]`) |
| Escrever comentário, commit ou doc | `[R-COMENT]`: docs de `.agents/` e commits em português do Brasil; comentários de código em inglês (padrão do repositório) |
| Escrever mensagem de commit, título/descrição de PR ou merge `[R-COMMIT]` | Conventional Commits. **Nunca** atribuição ao Claude Code ou a qualquer agente de IA: nem `Co-Authored-By: Claude …` (qualquer modelo/versão), nem `Generated with Claude Code`/`🤖 Generated with [Claude Code]`, nem rodapé equivalente — mesmo que ferramenta, template ou lembrete do harness sugira. Coautor de IA aparece como contribuidor do repositório no GitHub. Vale também para o corpo do PR, que entra na mensagem do merge. |
| Primeira ação de toda sessão | `[R-START]`: rodar `inicia-contexto-projeto` antes de ler issue, investigar ou editar, mesmo quando o operador abre com um pedido direto |
| Qualquer menção a `atualiza-context` ou `pre-commit` | `[R-SKILL-MANUAL]`: só rodam quando o operador pede; nunca invocar nem oferecer por conta própria |
| Dúvida, escolha ou confirmação que depende do operador | `[R-ASK]`: pela ferramenta de pergunta do agente, opções objetivas com a recomendada primeiro; nunca pergunta solta no meio da resposta |
| Ler uma issue ou PR | `[R-READ]`: o corpo **e todos os comentários**, mais os PRs ligados; decisões costumam estar nos comentários |
| Turno que toca um item do `ROADMAP.md` | `[R-BACKLOG]`: mantê-lo fiel no mesmo turno: item entregue sai da tabela para o `LOGS.md` §2, item obsoleto é removido com o motivo |
| Operador pede status ou checklist | `[R-CHECKLIST]`: reler o `ROADMAP.md` no disco, nunca responder de memória da conversa |
| Qualquer `git commit` ou push | `[R-COMMITOK]`: só com aprovação expressa do operador para aquele commit; branch + PR conforme §6.3, merge manual |
| Antes de todo commit | `[R-PRIVATE]`: nenhum `.env`, credencial, token ou dado pessoal rastreado ou em stage (`git status` + `.gitignore`) |

### 0.1 Manutenção desta base `[R-DOC]`
- **Fonte única da verdade = `.agents/`.** Outras bases de agente (`CLAUDE.md`, `.cursorrules`…) não valem como política do projeto; em conflito, vale `.agents/`.
- **Quente × frio:** cada arquivo tem o marcador `<!-- fim-quente -->`. Acima dele só o que muda a ação do próximo turno para qualquer tarefa; abaixo, consulta por Mapa/Grep, numeração preservada. Lição nova entra **na seção fria do tema** (o Mapa aponta), nunca no quente. Item de backlog = 1 linha na tabela `ROADMAP.md` §2 + corpo em §5. Histórico vai para `LOGS.md`.
- Lição nova = 1 linha na seção dona (sintoma → causa → regra), com data `AAAA-MM-DD` e issue/PR. Regra superada é reescrita no lugar; nunca empilhar "Atualização (data)".
- **Linhas curtas:** a leitura do agente é por linha. `npm run docs:lint` (`scripts/lint-agents.js`, chamado pela skill `pre-commit`) falha com linha acima do teto, quente acima do teto por arquivo ou marcador ausente.
- Nomes de ferramenta genéricos (Grep, Read, Bash, `node`), nunca os de uma IDE específica.
- **Perfis (ACF 2.2.0):** o §0 vale para todo turno; os blocos `<!-- QA -->` (§0.2, §3.3–§3.6) são de suíte de testes, os `<!-- DEV -->` (§0.3, §3.7) de código que vai para produção. Este projeto é QA.
- **`LOGS.md`:** §1 = uma linha datada por evento (validação, homologação, pedido fechado, correção ou regra fora do backlog); §2 = só itens do backlog entregues, ≤ 3 linhas cada; §3 = histórico sem data ou anterior ao ACF. Mais recente primeiro; o lint confere datas, ordem, tamanho e se o item entregue saiu da tabela do backlog.

<!-- QA -->
### 0.2 Perfil QA — verificar sempre `[R-CHECK-QA]`
| Quando | Verificar |
|---|---|
| Criar/alterar cenário ou `it()` | `[R-ONLY]` (§1.3): escopar com `.only`/`@focus` e rodar só o alvo; `[R-POM]`/`[R-NOME]` (§3.1) na escrita |
| Antes de escrever ou mockar um teste | `[R-REAL]`: medir o sistema real (UI, API, dados) primeiro; contrato "sugerido" é medido antes de ser afirmado |
| Escolher um seletor | `[R-SEL]` (§3.5): seguir a hierarquia de seletores de lá; nunca espera estática |
| Escrever uma asserção | `[R-AFP]` (§3.6): ela tem de poder falhar; nenhuma asserção principal só dentro de um `if` |
| Rodar testes | `[R-SCOPE]`: só o que a tarefa toca (cenário/spec isolado); regressão completa só a pedido expresso do operador |
| Um teste acha defeito do produto | `[R-CAUSA]`, `[R-FINDING]`: reportar com evidência; nunca dobrar o teste ao bug nem pular para ficar verde |
| Pedido lista testes a escrever | `[R-TRIAGE]`: triagem (o quê, onde, com que dados) aprovada pelo operador antes de escrever qualquer teste |
| `.only`/`@focus` próprio sem o "ok" do operador | `[R-LOCK]`: sessão travada: nenhum outro teste é escrito ou rodado até esse ser validado ou liberado |
| Precisa de um diagnóstico descartável | `[R-SCRATCH]`: arquivo `zz-*` fora da suíte canônica ou script na pasta de rascunho, apagado antes do fim do turno |
| Teste dependeria de um registro específico | `[R-TIMELESS]`: criar o dado no teste ou descobri-lo em tempo de execução; nunca um registro fixo que pode mudar |
| Teste precisa de nome, usuário ou valor | `[R-DATA]`: dos módulos de dados compartilhados ou do arquivo de ambiente, nunca literal no step |
| Planejar cobertura | `[R-COVERAGE]`: toda funcionalidade do inventário (`PROJECT_CONTEXT.md`) tem teste ou lacuna explícita e datada |
| Citar um teste em resposta, relatório ou doc | `[R-TEST-ID]`: `<arquivo>.feature › <cenário>` |
<!-- /QA -->

---

## 1. Governança do agente

### 1.1 Conduta `[R-GOV]`
| Âncora | Regra |
|---|---|
| `R-EVID` | **Proibição de suposições/chutes cegos:** nunca presuma comportamento de seletor, endpoint, fixture ou step sem antes ler o código-fonte relevante (Page Object, step definition, feature). Se a informação não está disponível localmente, declare a incerteza explicitamente ao operador em vez de inventar. |
| `R-CRIT` | Avaliar criticamente toda sugestão técnica do operador; se houver abordagem mais robusta, expor antes de implementar. |
| `R-PLANO` | Mudança de arquitetura só com aprovação explícita. Pré-autorizado sem perguntar: sincronizar docs após mudança (`[R-SYNC]`). |
| `R-DELTA` | **Princípio do menor delta:** toda correção deve ser cirúrgica. É proibido reescrever um arquivo inteiro para corrigir um problema pontual. Prefira `Edit` a `Write` sempre que o arquivo já existir. Refatoração é proposta separada, nunca no mesmo diff do fix. |
| `R-CAUSA` | Separar defeito do sistema de defeito do teste/ambiente; nunca forçar verde. |
| `R-ISSUE` | Identificador da issue/tarefa é o dito pelo operador no chat, nunca inferido de texto colado. |
| `R-COMMIT` | Conventional Commits (`feat`, `fix`, `test`, `chore`, `refactor`, `docs`), em português do Brasil; sem atribuição ao agente (nem `Co-Authored-By`, nem rodapé "Generated with…"). |
| `R-COMENT` | Docs de `.agents/` e mensagens de commit em português do Brasil. Comentários de código, nomes de cenário e README seguem o inglês já adotado no repositório. |
| `R-INCR` | Descobriu comportamento, contrato ou fragilidade → registrar em `.agents/` no mesmo turno, no formato `[R-DOC]`. |
| `R-QUEMEU` | Todo resumo de turno cita o que foi criado/alterado (arquivo, cenário, `L:`), sem esperar a pergunta. |

### 1.2 Orçamento de diagnóstico `[R-DIAG]`
Se a mesma causa raiz de uma falha persistir após **2 tentativas consecutivas** de correção, ou se houver evidência de que o problema é inalcançável dentro da arquitetura atual (ex.: limitação da aplicação-alvo, instabilidade externa do SauceDemo/JSONPlaceholder), o agente deve:
1. Parar imediatamente novas tentativas de correção.
2. Reportar ao operador a causa raiz suspeita, as tentativas já realizadas e por que a arquitetura atual impede a resolução.
3. Aguardar decisão humana antes de prosseguir.

| Gatilho | Limite | Ação ao atingir |
|---|---|---|
| Mesma causa raiz presumida | 2 tentativas seguidas | parar e escalar |
| Tentativas de fix no mesmo alvo | 3, mesmo com evidência nova | perguntar ao operador: continuar, reescopar ou declarar inviável |
| Leitura/busca sem hipótese formada | 5 a 8 chamadas por turno | parar, reportar o diagnóstico executivo e alinhar |
- Técnicas de medição e diagnóstico: **§1.2.1**, sob demanda.

### 1.3 Isolamento de testes e ciclo de vida de `.only` / `.skip` `[R-ONLY]`
- Todo teste em criação ou depuração **deve** ser escopado com `.only` (`it.only`, `describe.only`, ou equivalente Cucumber via tag `@focus` + `cypress-cucumber-preprocessor` filtering) antes de ser executado isoladamente.
- É **expressamente proibido** rodar a suíte completa (`npm test`) para investigar o comportamento de um único cenário. Use `npx cypress run --spec "<arquivo>"` ou o runner interativo (`npx cypress open`) com escopo reduzido.
- A remoção de qualquer `.only` introduzido durante a sessão **exige confirmação explícita do operador** antes do commit ou da entrega da tarefa.
- **Preservação de estado:** é proibido remover `.skip` ou `.only` pré-existentes no código sem autorização explícita do operador — eles podem refletir decisões deliberadas de triagem, não descuido. Qualquer ocorrência deve ser tratada como intencional até prova em contrário. Estado atual medido: `ROADMAP.md` §1.

### 1.4 Execução `[R-RUN]`
- Suíte BDD: `npm test` (roda `pretest` → `clean:reports`, que apaga `cypress/reports`, `cypress/screenshots` e `cypress/videos`). Alvo único: `npx cypress run --spec "cypress/e2e/<N>.<nome>.feature"`. Performance: `npm run test:performance` (k6 instalado na máquina). Lint de docs: `npm run docs:lint`.
- Nunca editar arquivos de configuração do operador (`.env`, `cypress.config.js` para um diagnóstico pontual); passar flags pela linha de comando (`--env`, `--config`, `--spec`).

### 1.5 Multi-sessão `[R-MULTI]`
- Sessão única: sem registro de rótulo nem `.claude/locks.json`. A tabela `ROADMAP.md` §4 continua valendo para deixar trabalho não commitado documentado quando a sessão fecha sem commit.

### 1.6 Sincronização de documentação `[R-SYNC]`
- Criou/alterou/removeu cenário (`Scenario`) ou `it()` → no mesmo turno: `PROJECT_CONTEXT.md` §1 (contagens), §10.0 (índice) e §10.x (inventário, `L:` por Grep); `ROADMAP.md` §1; README conforme `[R-README]` (§7): linha de resumo, Executive Summary e `## 🧪 Test Distribution`; `### 📁 Project Structure` quando a mudança aparecer lá.
- Item de backlog entregue → sai de `ROADMAP.md` §2/§5 e vira ≤ 3 linhas em `LOGS.md` §2.
- Mudança em skill, hook ou ferramenta de agente → README (`## 🤖 AI Agent Governance`) no mesmo turno.

---

## 2. Fluxos canônicos

### 2.1 Criar ou alterar cenário de teste `[F-CRIAR]`
0. **Consultar o Mapa** e abrir as seções frias do tema antes de qualquer passo (`§3.7 [R-BDD]` sempre que tocar step definition).
1. **Já existe?** Grep no `PROJECT_CONTEXT.md` §10 e em `LOGS.md` (removido/descartado de propósito não é recriado); Grep do texto do step em `cypress/support/step_definitions/` antes de criar um novo.
2. **Contrato/comportamento "sugerido"** → medir no sistema real (SauceDemo/JSONPlaceholder) antes de escrever.
3. **Escrever** seguindo §3, com `.only`/`@focus` (`[R-ONLY]`).
4. **Validar** (`npx cypress run --spec "<arquivo>"`) → docs `[R-SYNC]`.

### 2.2 Corrigir falha `[F-FALHA]`
0. Ler a evidência (saída do runner, relatório em `cypress/reports/html/`, JUnit em `cypress/reports/junit/`, screenshot quando houver). Abrir as seções frias que o Mapa associa ao sintoma antes de propor fix.
1. Classificar: ambiente/infra (serviço público fora do ar) · contrato · lógica · teste/step/Page Object. Primeiro passo de cada categoria em §2.3.
2. Fix mínimo `[R-DELTA]` → validar só o alvo → relatório `[R-REPORT]`.

### 2.4 Relatório de falha ao operador `[R-REPORT]`
Obrigatório: (1) categoria; (2) evidência; (3) causa raiz provável (1 a 3 hipóteses ranqueadas); (4) ação proposta; (5) impacto colateral. Proibido "parece que…".

---

## 3. Padrões de escrita

### 3.1 Estrutura `[R-POM]`
- **Padrão AAA (Arrange, Act, Assert):** toda step definition ou spec deve manter separação clara entre preparação, ação e verificação. Não misturar side-effects de setup dentro de blocos de asserção.
- **Page Object Model estrito:** seletores e ações de UI residem exclusivamente em `cypress/pages/*.js`. É proibido escrever comandos de UI soltos (`cy.get(...).click()`, etc.) diretamente em arquivos `.cy.js` ou em step definitions — exceção apenas para seletores triviais de asserção de conteúdo dinâmico que ainda não possuam Page Object dedicado (ex.: `cypress/support/step_definitions/2.cart.steps.js` hoje contém alguns `cy.get` diretos que devem ser migrados para `CartPage` na próxima refatoração, ver `ROADMAP.md` P1-04).
- **Mapeamento arquivo-a-arquivo:** cada `N.<nome>.feature` corresponde a `N.<nome>.steps.js` e, quando aplicável, a `N.<Nome>Page.js`; preservar a numeração de prefixo ao criar arquivos (`PROJECT_CONTEXT.md` §3).
- **Nomenclatura de cenários `[R-NOME]`:** todo `Scenario` ou `it()` deve iniciar com o verbo `"Should ..."` (equivalente em inglês ao "deve..." solicitado, já adotado consistentemente no repositório). Novos testes devem seguir essa convenção sem exceção.
- Seletores e sincronização: §3.5 `[R-SEL]` (frio). Asserções: §3.6 `[R-AFP]` (frio).

---

## 6. Particularidades deste projeto para as skills `[R-SKILL]`
> As skills `inicia-contexto-projeto`, `atualiza-context` e `pre-commit` (`.agents/skills/`) são genéricas: o que é específico deste repositório vive aqui, e cada skill lê a sua subseção antes de agir.

### 6.1 `inicia-contexto-projeto`
1. Sessão única: sem registro de rótulo, sem locks.
2. Além do quente dos 3 arquivos, ler `PROJECT_CONTEXT.md` §10.0 (índice, marcado `[QUENTE]`).
3. No relatório: estado medido (`git status --short`; `grep -rnE "\.(only|skip)\(|@focus" cypress/e2e cypress/support`), P0/P1 só pelos títulos da tabela `ROADMAP.md` §2.
- §6.2 e §6.3 ficam na parte fria: só a skill dona lê.

---

<!-- fim-quente -->

# Seções sob demanda (frio) — abrir pelo Mapa; numeração original preservada

### 6.2 `atualiza-context` (frio: lido pela própria skill)
- Contagens só em `PROJECT_CONTEXT.md` §1 e `ROADMAP.md` §1; inventário em §10.x (`L:` por Grep de `Scenario`/`it(`); README `## 🧪 Test Distribution` e linha de resumo quando a cobertura mudar (`[R-README]`).
- Homologação/validação → `LOGS.md` §1 (1 linha). Entrega → `LOGS.md` §2 (≤ 3 linhas).
- Antes de encerrar: Grep de `.only`/`@focus` nos arquivos da sessão; linha em `ROADMAP.md` §4 se não houver commit; `npm run docs:lint`.

### 6.3 `pre-commit` (frio: lido pela própria skill)
- Flags de ambiente obrigatórias no commit: nenhuma (o repositório não tem flags de mock); conferir que `.env` não entra no commit.
- Política de branch/PR: branch nova por PR (`<tipo>/<nome-curto>`) a partir de `main`, `git push -u`, `gh pr create --base main`; merge manual do operador.
- Mensagem: Conventional Commits, português do Brasil, sem atribuição ao agente; aspas simples dentro da mensagem.
- Checagens bloqueantes: `npm run docs:lint` verde; nenhum `.only`/`@focus` nas specs; `cypress/e2e/v1_legacy/` não incluído no run padrão (`excludeSpecPattern`).

### 1.2.1 Técnicas de medição e diagnóstico `[R-DIAG]` (frio)
- **Prioridade para diagnósticos locais:** ao investigar uma falha, esgote primeiro as fontes locais — código do Page Object, step definition, screenshot de evidência (`cypress/screenshots/`), relatório Mochawesome/JUnit (`cypress/reports/`) — antes de recorrer a buscas externas ou a reexecuções completas da suíte.

### 1.7 Ferramentas de inspeção `[R-TOOLS]`
| Ferramenta | Uso |
|---|---|
| `npx cypress open` | runner interativo, escopo reduzido a uma feature |
| `npx cypress run --spec "<arquivo>"` | execução headless de um alvo único |
| `npm run test:performance` | k6 contra `GET /users` do JSONPlaceholder (`performance/user_api_load.js`) |
| `npm run docs:lint` | lint quente/frio de `.agents/` (`scripts/lint-agents.js`) |

### 2.3 Assinaturas de falha (Grep no log/erro)
| Sintoma | Causa provável |
|---|---|
| `` `cy.visit()` failed trying to load ... 404: Not Found `` | rota interna do SauceDemo carregada direto: a SPA responde 404 e renderiza mesmo assim → `failOnStatusCode: false` (§4.1) |
| `` `cy.screenshot()` timed out `` no `afterEach` | hang do Electron/Windows (issue 5016 do Cypress), pior com vídeo; desde 2026-12-11 o hook engole o erro e loga `evidence: PASS screenshot skipped` → o teste segue verde (§5) |
| `reading 'id'` no cenário + `Expected there to be a timestamp for current step` no `afterEach` | preprocessor Cucumber perdeu o estado após falha de hook com `retries` no cenário anterior → olhar o hook do cenário de antes, não este (§5) |
| spec ~30 s mais lenta, cenários com tempo normal, nenhuma falha, todos os `PASS-*` gravados | provável `cy.screenshot()` estourando os 30 s e engolido pelo guard do `afterEach` → `ROADMAP.md` P2-11 |
| `Error: * is not a valid URL` e o runner morre ao abrir a 2ª spec (sem cenário falho) | Cypress 15.19 × Chromium 158 (Chrome/Edge), reproduzido até em projeto sem plugin; corrigido no Cypress `15.21.2` (2026-12-11). Reapareceu → conferir a versão do Cypress contra a do navegador antes de olhar o código |

### 3.3 Mocks e intercepts `[R-MOCK]`
- **Mock só em feature `@mocked` (2026-12-11, P2-08.07):** hoje só `8.network.feature`. As features 1–7 batem em serviço real — SauceDemo e JSONPlaceholder (fake, não persiste): POST/PUT/DELETE de `4.user_api` provam só o *shape* da resposta; não assumir estado entre execuções.
- **`cy.request` não passa por `cy.intercept`:** para interceptar API, a chamada tem de sair da página (`win.fetch`), como em `8.network`.
- **Cache HTTP esconde requisição (2026-12-11, P2-12):** imagens do SauceDemo vêm com `max-age=600`; servidas do cache, nunca chegam ao intercept (`No request ever occurred`, flaky) → Chromium: `Before`/`After` `@mocked` limpam e desligam o cache via CDP; Firefox: preferências `browser.cache.disk/memory.enable = false` no `before:browser:launch` (`image.cache.size = 0` trava o Firefox, não usar).
- **`cy.visit` espera o `load` (2026-12-11, P2-12):** no Firefox o `load` só dispara depois das imagens inseridas no carregamento → medir "algo antes da resposta lenta" via navegação interna da SPA (ex.: carrinho → Continue Shopping), nunca logo após `cy.visit`; provar pela rede (respostas entregues), não pela pintura (`naturalWidth`), que o cache de imagens do Firefox mascara.
- **Modificar resposta real (2026-12-11, Cypress 15.19):** `res.body = ...` em `req.continue`/`before:response` é ignorado (4 variantes medidas) → usar `res.send(novoBody)`.
- **`error_user` (medido 2026-12-11):** adicionar Bolt T-Shirt, Fleece Jacket ou T-Shirt (Red) lança `Failed to add item to the cart.` e posta relatório multipart em `submit.backtrace.io`; backpack, bike light e onesie funcionam. Todo login posta telemetria em `events.backtrace.io`.

### 3.5 Seletores e sincronização `[R-SEL]`
- **Prioridade de seletores:** uso obrigatório de `[data-test="..."]` (padrão da aplicação-alvo SauceDemo) ou `[data-cy]`. Proibido o uso de seletores acoplados a classes CSS, hierarquia de DOM (`div > span:nth-child(2)`) ou texto visível instável.
- **Exceção documentada (v4.0):** o menu lateral (react-burger-menu) não tem `data-test` → `#react-burger-menu-btn` e `.bm-menu-wrap`, só dentro de `5.InventoryPage.js`.
- **Zero esperas mágicas:** `cy.wait(<ms>)` é proibido para sincronização de fluxo. Exceção documentada e única no repositório: `cypress/support/e2e.js` usa `cy.wait(300)` como estabilização de I/O antes da escrita de screenshot — isso não é sincronização de teste e não deve ser copiado como padrão para novos specs. Toda nova sincronização deve usar asserções sobre o DOM (`.should(...)`) ou aliases de rede (`cy.wait('@alias')`).

### 3.6 Anti-falso-positivo `[R-AFP]`
- Proibida qualquer asserção condicional dentro de blocos `if` sem um caminho alternativo explícito (`else` com sua própria asserção, ou `cy.then` com verificação de ambos os ramos). Um `if` sem `else` que "silencia" a ausência de um elemento é um falso positivo.
- Testes que envolvam regras de permissão, RBAC ou controle de acesso devem validar **obrigatoriamente os dois caminhos**: o cenário positivo (acesso concedido) e o cenário negativo (acesso negado). Hoje o repositório não possui testes de RBAC — isso é lacuna registrada no `ROADMAP.md` (P1-03).
- Asserções vazias/ocas são proibidas: `.should('exist')` isolado não é suficiente para validar conteúdo — sempre complementar com asserção de valor, texto ou estado (`.and('contain', ...)`, `.and('have.text', ...)`).

### 3.7 Cucumber, steps e suíte legada `[R-BDD]`
- **BDD como camada primária, `.cy.js` como legado paralelo:** a partir da v2.0, a suíte oficial roda via `.feature`/Cucumber. Os arquivos equivalentes em `cypress/e2e/v1_legacy/*.cy.js` são preservados intencionalmente e **excluídos do run padrão** via `excludeSpecPattern` em `cypress.config.js`. Não delete a pasta legada e não a inclua silenciosamente em execuções de CI.
- **Reutilização implícita de steps entre arquivos:** `3.checkout.steps.js` depende de steps definidos em `2.cart.steps.js` (login, adicionar ao carrinho) via registro global do Cucumber — não há import direto. Ao editar step definitions, buscar por duplicação de texto de step em todos os arquivos de `cypress/support/step_definitions/` antes de criar um novo, pois o Cucumber falha silenciosamente/ambiguamente em caso de steps duplicados com wording diferente mas semântica igual.
- **Comandos customizados (`cypress/support/commands.js`, 2026-12-11, P2-08.01):** `cy.getByTestId` (query via `addQuery`, com retry), `.texts()` (child, `innerText` trimado), `cy.login` (parent, delega ao `LoginPage`), overwrite do `type` com `{ sensitive: true }` (mascara no log). Comando novo só entra se um Page Object/step usar; seletor continua no Page Object (`[R-POM]`).
- **Config do preprocessor (2026-12-11, P2-08.02):** sintoma: `filterSpecs`/`omitFiltered` sem efeito (filtrados viram pending) → causa: o cosmiconfig do `@badeball` procura `.cypress-cucumber-preprocessorrc.json` (ou chave no `package.json`), nunca `.cucumberrc.json` → regra: config do preprocessor só nesse arquivo; filtrar por tag com `--env tags="<expr>"`. Detalhe: `PROJECT_CONTEXT.md` §4.

## 4. Heurísticas do sistema `[R-UI]`
### 4.1 SauceDemo (UI)
- **`cy.session` só no Background (2026-12-11, P2-08.04):** `cy.loginBySession` (`commands.js`) cacheia o login das features 2/3/5 (`validate` = cookie `session-username` igual ao usuário; `cacheAcrossSpecs`); 16 cenários 36 s → 23 s. `1.login.feature` nunca usa o cache (não mascara regressão de autenticação). O carrinho não vaza: a sessão é gravada com carrinho vazio e o `testIsolation` limpa o storage antes de restaurá-la.

- **Rota interna responde 404 (2026-12-10, v4.0):** `cy.visit('/inventory.html')` sem sessão falha com `404: Not Found` porque o SauceDemo é SPA; a app renderiza e aplica o guard. Usar `loginPage.visitProtected(path)` (`failOnStatusCode: false`); nunca limpar cookies para "provar" logout — só `visitWithoutSession` limpa, e só no teste de acesso direto.
- **Menu lateral (react-burger-menu):** a lib aplica `hidden` no menu fechado alguns ms após o load; clicar antes pode deixar o menu oculto (medido no Playwright/WebKit). `InventoryPage.logout()` espera `.bm-menu-wrap` com `hidden` antes do clique — asserção de estado, não espera fixa.
- **Oráculo de catálogo:** `cypress/fixtures/products.json` (nome, preço, `taxRate`) é a fonte dos valores esperados de catálogo, ordenação e totais; cálculo em centavos. Produto novo no SauceDemo → atualizar a fixture, nunca ler o valor esperado da tela.

### 4.2 JSONPlaceholder (API)
- API fake sem persistência: ver §3.3 `[R-MOCK]` e `PROJECT_CONTEXT.md` §8.

## 5. Relatórios, runner e diagnóstico `[R-ERR]`
- **Evidência (2026-12-11, P2-08.03):** sucesso → `afterEach` (`e2e.js`) grava `PASS-*` só em run headless e fora de spec de API (caminho exato `4.user_api.(feature|cy.js)`); falha → screenshot nativo (`screenshotOnRunFailure` default) + `cypress/reports/failures/<teste>.txt` (`failureDiagnostics.js`: erro, URL, DOM).
- **Hook de evidência nunca derruba teste (2026-12-11, P2-07/P2-10):** falha no `afterEach` + `retries` corrompe o preprocessor → regra: o `PASS-*` roda sob `cy.once('fail')` que engole só erro de `cy.screenshot()`; qualquer outro erro do hook continua falhando.
- **Vídeo desligado por padrão (2026-12-11, P2-07):** gravar no Electron/Windows multiplica o hang do `cy.screenshot()` (2/3 rodadas vermelhas com vídeo, 3/3 verdes sem) → ligar só por `--config video=true`; o `after:spec` apaga o vídeo de spec sem falha.
- **Um handler por evento Node (2026-12-11, P2-08.03):** o Cypress guarda só o último `on('before:run'|'after:spec'|'after:run')`; cucumber e mochawesome já ouvem esses eventos → regra: `setupNodeEvents` envolve o `on` com `cypress-on-fix` antes de registrar qualquer handler; conferir que o relatório HTML ainda é gerado.
- Reporters: `cypress-multi-reporters` → Mochawesome (`cypress/reports/html/`, `report_[datetime]`) + JUnit (`cypress/reports/junit/results-[hash].xml`). `npm test` apaga os relatórios anteriores no `pretest`.

---

## 7. Padrão do README público `[R-README]`
> Decisão do operador em 2026-12-11. Um padrão único para os 7 repositórios do portfólio (`cypress-enterprise-suite`, `qa-cypress-portfolio`, `playwright-e2e-portfolio`, `selenium-java-cucumber-suite`, `mobile-appium-cucumber-suite`, `desktop-appium-delphi-suite`, `agents-context-framework`) e para o README de perfil `Kal9941/Kal9941`. Mudar o padrão = mudar em todos os repositórios na mesma rodada de PRs, nunca em um só.

- **Idioma:** o README é em inglês (os títulos de seção abaixo ficam em inglês). Código em pt-BR → a "Language Note" de uma linha logo depois da linha de resumo.
- **Título:** `# <emoji> <Nome do projeto> — <escopo em uma linha>`. Sem versão no título: versão fica no Roadmap.
- **Badges** (`style=for-the-badge`, um por linha, nesta ordem): (1) status do CI ao vivo, `img.shields.io/github/actions/workflow/status/Kal9941/<repo>/<workflow>.yml?branch=main&label=CI`, só quando o CI roda em runner hospedado do GitHub (nunca badge estático que pareça status); (2) ferramenta principal com a versão do `package.json`/`pom.xml`; (3) linguagem ou runtime; (4) no máximo 2 diferenciais; (5) `AI Governance-ACF` por último, com link para `#-ai-agent-governance-agents` (quando existe `.agents/`).
- **Linha de resumo** abaixo dos badges: `> **<N> tests · <M> executions** · <alvos> · <uma frase de escopo>`. N = contagem canônica (`PROJECT_CONTEXT.md` §1); M só quando a suíte roda em mais de um navegador ou dispositivo. Nunca "CI verde" em texto: o badge mostra.
- **Seções em ordem fixa** (as opcionais podem faltar, nunca trocar de lugar): `⚡ Executive Summary` → `🔍 Code Tour` → `🏗️ Architecture` → `🧪 Test Distribution` → `🩺 Failure Diagnostics` (opcional) → `⚙️ Getting Started` → `🔄 CI/CD` → `🤖 AI Agent Governance (`.agents/`)` (quando existe `.agents/`) → `🔮 Roadmap` (opcional) → `👤 Author`. Qualquer outro conteúdo entra como `###` dentro da seção mais próxima.
- **Executive Summary:** tabela `| Capability | Implementation | Result |`, de 5 a 8 linhas. Result = fato medido (contagem, antes → depois, limite) com a fonte em `.agents/` ou no CI. Número sem medição não entra.
- **Tom:** fatos no lugar de adjetivos. Nunca "production-grade", "enterprise-grade", "state-of-the-art", "world-class", "rarest", "comprehensive", "zero <x>", "self-healing", "ROI".
- **Test Distribution:** uma linha por spec/feature com a contagem; a linha **Total** é igual ao `PROJECT_CONTEXT.md` §1. O inventário teste a teste fica no `PROJECT_CONTEXT.md`, não no README.
- **AI Agent Governance:** um parágrafo + a tabela dos 4 arquivos (`AGENTS.md`, `PROJECT_CONTEXT.md`, `ROADMAP.md`, `LOGS.md`) + as skills e o comando do lint de docs.
- **Author** (idêntico em todos os repositórios, caractere a caractere):
  ```
  **Klismam Monteiro** — QA Automation Engineer
  * **LinkedIn:** [klismam-monteiro](https://www.linkedin.com/in/klismam-monteiro-17bb37201)
  * **GitHub:** [@Kal9941](https://github.com/Kal9941)
  * **Email:** [klismammonteiro1994@gmail.com](mailto:klismammonteiro1994@gmail.com)
  ```
  Depois, uma linha de licença: repositórios com alvo público `**License:** distributed under the MIT License — see [LICENSE](LICENSE).`; repositórios que testam sistemas reais e licenciados (`cypress-enterprise-suite`, `mobile-appium-cucumber-suite`, `desktop-appium-delphi-suite`) `**License:** published for portfolio review only; no license is granted to reuse this code.` e nenhum arquivo `LICENSE`.
- **Privacidade:** nenhum nome de empresa, cliente ou produto do sistema real, nenhuma URL, host, credencial ou dado pessoal real, nenhum print com dado real.
- **Sincronização (`[R-SYNC]`):** mudou a contagem → linha de resumo, Executive Summary e total da Test Distribution no mesmo turno, e o resumo do turno avisa o operador que a tabela "Production Implementations" do `agents-context-framework` e o README de perfil `Kal9941/Kal9941` precisam do número novo (outros repositórios: nunca editados daqui). Subiu a versão da ferramenta → badge. Mudou o CI → seção CI/CD e badge.
