# Lógica Gamificada

Plataforma web gamificada para o ensino de lógica de programação (TCC — IFPI Campus Picos, ADS).

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # preencha com a URL e a chave publishable do Supabase
npm run dev                  # http://localhost:3000
```

### Banco de dados (Supabase)

1. Crie um projeto no Supabase (plano Free).
2. No **SQL Editor**, para um projeto novo, cole e rode o arquivo único `supabase/setup-completo.sql` (gerado por `npm run db:bundle`). Ou execute, em ordem, os arquivos de `supabase/migrations/` (`0001_init.sql` a `0007_ping.sql`).
3. Em **Authentication → Sign In / Providers → Email**, desative *Confirm email* durante o piloto
   (o envio de e-mails do plano gratuito tem limite baixo por hora).
4. Todo cadastro novo é **aluno**. Para promover um professor, no SQL Editor:

```sql
update public.profiles set role = 'professor'
where id = (select id from auth.users where email = 'professor@exemplo.com');
```

Use somente a chave **publishable**; a `secret`/`service_role` nunca deve ir ao código nem ao navegador.

Outros comandos: `npm run lint`, `npm test`, `npm run build`, `npm run e2e` (testes de fluxo e acessibilidade; veja `e2e/README.md`).

## Estado atual

- Trilha de exercícios em JavaScript organizada em módulos, **carregada do banco** (`modules`/`exercises`). A migration 0003 traz os 17 exercícios iniciais.
- Correção automática no navegador, em Web Worker com limite de 2 s (`src/lib/runner.ts`).
- Feedback imediato por caso de teste.
- Gamificação: XP, níveis e medalhas (`src/lib/gamification.ts`). Cada medalha declara a dificuldade de aprendizagem a que responde.
- Editor com destaque de sintaxe (CodeMirror) e atalho Ctrl+Enter.
- Turmas: o professor cria a turma e recebe um código de 6 caracteres; o aluno entra pelo Perfil. O professor só enxerga alunos das próprias turmas (RLS).
- Área do professor (`/professor`): turmas, código de entrada e tabela de desempenho dos alunos.
- Análise da turma (`/professor/turmas/[id]`): visão geral (alunos ativos, conclusão média, alertas de inatividade e de alunos travados, gráfico de resolvidos por dia), grade aluno × exercício e estatísticas por exercício (taxa de acerto, tentativas, mais difíceis).
- Três tipos de exercício: **código** (testes em JavaScript), **múltipla escolha** e **completar a lacuna**, cada um com mini-explicação opcional ("Antes de começar") e explicação ao acertar.
- **Sequência diária** (streak) e medalhas de constância, em `daily_activity` (migration 0004).
- 31 exercícios extras prontos como **rascunho** (migration 0006), em 7 módulos; as soluções dos de código estão em `docs/gabarito-exercicios-extras.md`.
- Editor de exercícios (`/professor/exercicios`): criar/editar com testes em JSON, validar com uma solução de referência (não salva) antes de publicar, rascunho, despublicar, reordenar e gerenciar módulos.
- Testes automatizados (Vitest): regras de gamificação, políticas de acesso do banco (PGlite) e validação dos exercícios da migration contra soluções de referência.
- Ranking anonimizado (nome abreviado) e página de perfil com estatísticas, medalhas e histórico.
- Cadastro e login (Supabase Auth); progresso por usuário no Postgres com RLS (`supabase/migrations`).

- **Dicas em dois níveis**: "Dica" (do professor) e "Dica do conceito". A dica com IA (Gemini) foi retirada; as colunas e funções do banco dela (migration 0008) ficam sem uso.

- **Modo aprendizado** (inspirado na trilha de conceitos do Exercism): os módulos abrem em ordem, resolvendo 70% de um para liberar o próximo; cada módulo tem um texto de "conceito" (migration 0009, editável pelo professor). O **modo prática** libera tudo; professores nunca têm bloqueio. A regra está em `src/lib/learning.ts`.

- **Base da análise pedagógica (migration 0010, etapa E1 do plano em `docs/plano/`)**: mundos (`worlds`) e lições, conceitos (`concepts`, `exercise_concepts`) e registro de **cada tentativa** em `attempts` (código enviado, testes aprovados, categoria do erro: sintaxe, execução, tempo ou saída incorreta; e, em múltipla escolha, a "confusão" da alternativa marcada). A escrita só ocorre por `record_attempt` (validada no servidor, máx. 60 por minuto) e o professor lê só os alunos das suas turmas.
  - *Tamanho no plano gratuito (500 MB):* cada tentativa ocupa cerca de 1 KB (a resposta é cortada em 4000 caracteres). 100 alunos × 500 tentativas ≈ 50 MB, então há folga para dezenas de milhares de tentativas por turma. Vale conferir o uso do banco no painel do Supabase a cada semestre.
  - As tentativas só existem **a partir da aplicação da migration**: não há histórico anterior.

- **Conteúdo em arquivos** (etapa E2): `content/` guarda mundos, conceitos, lições e exercícios (os 53 atuais, já ligados a conceitos e aos 7 mundos) e `content/solucoes/` as soluções de referência. `npm run content:check` valida tudo e `npm run content:build` gera `supabase/importar-conteudo.sql` (idempotente, colado no SQL Editor). A migration 0011 marca o que veio dos arquivos (`origem = 'arquivo'`) para o importador nunca sobrescrever o que o professor editou no painel. Veja `content/README.md`.

- **Tipos de exercício** (etapa E3): além de código, escolha e lacuna, há **interpretação de código**, **ordenação** (acessível pelo teclado), **corrigir o erro** e **desafio**. Exercícios de código podem ter **entrada simulada** (`lerEntrada()`) e **saída impressa** conferida (`console.log`). O executor roda isolado (sem rede, sem DOM, sem `import`, sem forjar o resultado). **Dicas em três níveis** (professor, conceito, IA) registradas nas tentativas e **solução comentada** liberada pelo banco só depois de acertar (migration 0012).

- **Conteúdo do Mundo 1** (etapa E4): 8 lições e 47 exercícios (algoritmos, sequência, entrada e saída, pseudocódigo, fluxogramas e o desafio final), em `content/mundo-1/`, **como rascunho**. O documento `docs/revisao/mundo-1.md` reúne tudo para o professor revisar; depois da aprovação, `npm run content:publish -- mundo-1` gera o SQL que publica.

- **Conteúdo do Mundo 2** (etapa E5): 14 lições (variáveis, `let` e `const`, string, number, boolean, manipulação de textos, concatenação, template literals, operações, conversão de tipos, entrada e saída, `console.log` e o desafio final) e 99 exercícios, **como rascunho**, em `content/mundo-2/`. Revisão em `docs/revisao/mundo-2.md`; publicação com `npm run content:publish -- mundo-2`. A lição antiga "Textos" (rascunho) ficou no fim do mundo, na posição 290.

- **Conteúdo do Mundo 3** (etapa E6): 7 lições (introdução, aritméticos, atribuição, relacionais, lógicos, precedência e o desafio da calculadora) e 54 exercícios, **como rascunho**, em `content/mundo-3/`. Revisão em `docs/revisao/mundo-3.md`; publicação com `npm run content:publish -- mundo-3`. A lição antiga "Fundamentos" (4 exercícios no ar) ficou no fim do mundo, na posição 390. O `console.log` do executor passou a mostrar `NaN`, `Infinity` e `-0` como o console real (antes mostrava `null`).
- **Conteúdo do Mundo 4** (etapa E7): 10 lições (introdução, revisão dos relacionais e dos lógicos, if, if/else, else if, aninhadas, switch, operador ternário e o desafio do sistema de notas) e 72 exercícios, **como rascunho**, em `content/mundo-4/`. Revisão em `docs/revisao/mundo-4.md`; publicação com `npm run content:publish -- mundo-4`. O **operador ternário** é uma lição **complementar** (`"complementar": true` no arquivo; coluna `modules.optional`, migration 0013): aparece com o selo "Complementar" e não bloqueia a liberação da lição seguinte. A lição antiga "Condicionais" (4 exercícios no ar) ficou no fim do mundo, na posição 490.
- **Conteúdo do Mundo 5** (etapa E12): 10 lições (introdução, for, while, do...while, contadores, acumuladores, break, continue, laços aninhados e o desafio do jogo de adivinhação com tentativas limitadas) e 86 exercícios, **como rascunho**, em `content/mundo-5/`. Revisão em `docs/revisao/mundo-5.md`; publicação com `npm run content:publish -- mundo-5`. A lição antiga "Estruturas de repetição" (exercícios no ar) ficou no fim do mundo, na posição 590.
- **Conteúdo do Mundo 6** (etapa E13): 13 lições (introdução aos vetores, arrays, índices, length, push, pop, shift/unshift, percorrer com for e com while, introdução às matrizes, arrays bidimensionais, percorrer matrizes e o desafio das notas da turma) e 107 exercícios, **como rascunho**, em `content/mundo-6/`. Revisão em `docs/revisao/mundo-6.md`; publicação com `npm run content:publish -- mundo-6`. A lição antiga "Vetores" (exercícios no ar) ficou no fim do mundo, na posição 690.
- **Conteúdo do Mundo 7** (etapa E14): 11 lições (introdução às funções, declaração, chamada, parâmetros, argumentos, retorno com `return`, parâmetros e retornos juntos, escopo global, escopo local, **arrow functions como lição complementar** e o desafio da calculadora em funções) e 89 exercícios, **como rascunho**, em `content/mundo-7/`. Revisão em `docs/revisao/mundo-7.md`; publicação com `npm run content:publish -- mundo-7`. A lição antiga "Funções" (exercícios no ar) ficou no fim do mundo, na posição 790. Com isso, os 7 mundos do currículo estão escritos.
- **Área do aluno** (etapa E8): menu *Início · Mundos · Conquistas · Meu progresso · Ranking · Perfil*. **Início** (saudação, nível, XP, sequência, próxima atividade, mundos, conquistas recentes); **Mundos** (cartões: não iniciado, em andamento, bloqueado, concluído, em breve) e a lista de lições de cada mundo; **página da lição em 7 passos** (introdução, explicação, exemplo, interpretação, prática, desafio, revisão: passos sem conteúdo não aparecem; o passo fica na URL, então dá para voltar e compartilhar); **Meu progresso** (por mundo, **por conceito** com a regra de mínimos de 3 tentativas em 2 exercícios, dias de prática por semana e histórico) e **Conquistas**. O **modo prática** é a aprendizagem livre (tentativas gravadas com `mode = livre`). **Tema** claro/escuro com alternância no cabeçalho (escolha salva > preferência do sistema > escuro). A rota `/exercicio/[id]` continua funcionando. Lógica pura em `src/lib/student.ts` e `src/lib/theme.ts`.
- **Gamificação** (etapa E9, migration 0014): XP **calculado pelo banco** (fácil 20, médio 35, difícil 50, desafio 75, +50% de primeira; XP já gravado não é recalculado e reenviar não rende XP), **missões diárias** (30 XP, uma vez por dia), **bônus de 150 XP por mundo concluído**, conquistas com data (uma por mundo, Superação, Constância...) e **ranking opcional restrito à própria turma**. O XP nunca libera conteúdo. Detalhes e impacto da troca de valores em `docs/gamificacao.md`.
- **Ambiente do professor** (etapa E10, migration 0015): **atividades para casa** (turma → exercícios → título, instruções, disponibilização, prazo, obrigatória ou não) com as tentativas gravadas em `mode = atividade` e `assignment_id`, validadas no servidor; **avaliações com nota** só com tipos corrigidos no banco (escolha, lacuna, interpretação, ordenação): as questões são copiadas **sem a resposta**, o gabarito fica em `assessment_keys` (o aluno não lê), a entrega é única e o prazo é conferido no servidor (`submit_assessment`); regra de resultado escolhida pelo professor (só a nota, nota + gabarito, ou gabarito depois do prazo). **Minhas atividades** para o aluno (prazo e situação, também no Início), acompanhamento por atividade (quem iniciou, concluiu, atrasou; tentativas, tempo, desempenho por exercício e por conceito), perfil do aluno para o professor e **arquivamento de turmas**. Rotas: `/atividades`, `/professor/atividades`.
- **Inteligência pedagógica** (etapa E11, migration 0016): aba **Conceitos** na turma com taxa de erro por conceito, alunos que ainda não demonstraram domínio, erros recorrentes (confusões e tipos de erro), exercícios com mais erros, separação por modalidade, evolução e filtros; **análise individual** por conceito (com as respostas dadas) e **recomendações por regras** com botão de atividade de reforço. Só afirma algo com 3 tentativas em 2 exercícios (aluno) e 5+ alunos (turma). Fórmula e exemplo em `docs/inteligencia-pedagogica.md`.
- **Privacidade e pesquisa** (etapa E15, migration 0017): termo de consentimento no cadastro (com a declaração de maioridade) e política em `/privacidade`; **exportar e excluir** os próprios dados; **desligar a dica com IA** (aviso de que o código vai ao Google); questionários **SUS e Likert** dentro da plataforma (anônimos ou identificados), painel de pesquisa do professor com **exportação em CSV** e comparação agregada do uso da dica com IA. Auditoria de permissões, teste de segurança do executor e navegação por teclado. Detalhes em `docs/privacidade-e-lgpd.md`, `docs/limites-do-plano-gratuito.md`, `docs/tcc/orientacoes.md` (com diagrama ER gerado por `npm run docs:er`) e o relatório em `docs/relatorio-final.md`.

## Próximos passos

1. Questionários SUS e Likert dentro da plataforma e exportação dos dados (CSV) para a avaliação.
2. Verificação de acertos no servidor (hoje a correção roda no navegador e as respostas ficam legíveis).
3. (feito) Rotina diária que mantém o Supabase ativo: `.github/workflows/keep-alive.yml` + migration 0007.
4. (feito) Passada de design e acessibilidade: contraste, foco visível, alvos de toque de 44 px, link "pular para o conteúdo", títulos de página, cabeçalho adaptado ao celular, editor acessível com tema escuro e `prefers-reduced-motion`. Auditoria com axe-core em 60 combinações (telas × celular/computador × claro/escuro) sem violações.

## Backup

Veja [docs/backup.md](docs/backup.md): exportação de CSV por turma, rotina semanal e o que fazer se o Supabase pausar.

Guia de uso para alunos e professores (PDF para distribuir): [docs/guia](docs/guia/Guia-de-uso-Logica-Gamificada.pdf).
