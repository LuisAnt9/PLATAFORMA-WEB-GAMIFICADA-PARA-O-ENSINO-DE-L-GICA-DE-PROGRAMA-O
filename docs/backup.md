# Guia de backup e recuperação

O plano gratuito do Supabase **não oferece backups restauráveis**. Por isso, a
cópia de segurança dos dados da pesquisa é feita por exportação, por você.

## O que guardar e onde clicar

| O quê | Onde | Arquivo |
| --- | --- | --- |
| Progresso por aluno e exercício | Turma → aba **Configurações** → *Exportar dados da turma* → **Baixar progresso (CSV)** | `turma-progresso-AAAA-MM-DD.csv` |
| Todas as tentativas (resposta, erro, dica, tempo) | Mesma tela → **Baixar tentativas (CSV)** | `turma-tentativas-AAAA-MM-DD.csv` |
| Respostas do questionário | Painel de **Pesquisa** → **Baixar respostas (CSV)** | CSV do questionário |

A caixa **Anonimizar alunos** vem marcada: nomes e identificadores viram códigos
(A01, A02...). Para backup interno, desmarque se precisar saber quem é quem; para
compartilhar com orientador ou em publicações, mantenha marcada. As respostas
digitadas pelos alunos continuam no arquivo e podem conter nomes.

Os arquivos abrem direto no Excel/LibreOffice (separador `;`, acentos corretos).

## Rotina sugerida

1. **Toda sexta-feira** (ou após cada aula com uso do sistema): exportar progresso
   e tentativas de cada turma.
2. Guardar em uma pasta com a data, em dois lugares (computador + Google Drive
   pessoal ou pen drive).
3. **No fim do semestre**: exportar tudo uma última vez, antes de arquivar turmas.

> Os CSVs têm dados de alunos. Guarde em local privado, não envie por e-mail
> aberto e não suba para o GitHub.

## Conteúdo (exercícios)

Os exercícios ficam versionados no repositório (pasta `content/` e arquivos
`supabase/importar-conteudo*.sql`). Se o banco for perdido, o conteúdo pode ser
recriado rodando esses SQLs no *SQL Editor* do Supabase.
Alterações feitas no editor do professor sobre exercícios `origem = 'manual'`
**não** estão no repositório: exporte-as ou anote-as.

## Se o projeto Supabase pausar

O plano gratuito pausa projetos inativos. Sintoma: cadastro/login com
"Não foi possível conectar ao servidor".

1. Entre em supabase.com → seu projeto → **Restore project**.
2. Aguarde alguns minutos; os dados são mantidos.
3. Teste entrar no site.

O workflow `keep-alive` (GitHub Actions) faz uma chamada diária para reduzir o
risco, mas **não garante**. Antes de dias de aula, abra o site e confirme que
funciona. Projetos pausados por muito tempo (mais de 90 dias) podem não ser
restauráveis, por isso mantenha os CSVs em dia.

## Backup completo do banco (opcional, avançado)

No Supabase: **SQL Editor** → rode `select * from public.attempts;` (ou
`profiles`, `classes`, `class_members`, `exercise_progress`) → **Download CSV**
(ajuste o limite de linhas no seletor ao lado de *Run*). Faça isso só se precisar
de uma cópia crua; os CSVs da turma já cobrem a pesquisa.
