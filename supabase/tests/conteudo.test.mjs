import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  buildImportSql,
  buildPublishSql,
  loadContent,
  splitImportSql,
  validateContent,
} from "../../scripts/content-lib.mjs";
import { createDb } from "./helpers";

// Etapa E2: o SQL gerado a partir de content/ reproduz os exercícios atuais sem alterar ids,
// é idempotente e respeita o que o professor editou no painel.

const root = path.resolve(import.meta.dirname, "../../content");
const content = () => structuredClone(loadContent(root));
const COLS =
  "id, module_id, kind, title, difficulty, statement, lesson, function_name, starter_code, tests, config, hint, position, published";

let db, prof, snapshot;

async function as(uid, sql) {
  await db.exec(
    `set role authenticated; select set_config('request.jwt.claim.sub','${uid}',false);`,
  );
  try {
    return { ok: true, rows: (await db.query(sql)).rows };
  } catch (e) {
    return { ok: false, error: e.message, rows: [] };
  } finally {
    await db.exec("reset role;");
  }
}
const rows = async (sql) => (await db.query(sql)).rows;
// Os 53 exercícios que já existiam antes do conteúdo em arquivos (o resto é conteúdo novo).
const LICOES_MUNDO_2 = [
  "introducao-as-variaveis",
  "declaracao-de-variaveis",
  "let-e-const",
  "tipo-string",
  "tipo-number",
  "tipo-boolean",
  "manipulacao-de-textos",
  "concatenacao",
  "template-literals",
  "operacoes-com-numeros",
  "conversao-de-tipos",
  "entrada-e-saida-de-informacoes",
  "uso-do-console-log",
  "desafio-do-mundo-2",
];
const LICOES_MUNDO_3 = [
  "introducao-aos-operadores",
  "operadores-aritmeticos",
  "operadores-de-atribuicao",
  "operadores-relacionais",
  "operadores-logicos",
  "precedencia-dos-operadores",
  "desafio-do-mundo-3",
];
const LICOES_MUNDO_4 = [
  "introducao-as-condicionais",
  "revisao-dos-relacionais",
  "revisao-dos-logicos",
  "estrutura-if",
  "estrutura-if-else",
  "estrutura-else-if",
  "condicionais-aninhadas",
  "estrutura-switch",
  "operador-ternario",
  "desafio-do-mundo-4",
];
const LICOES_MUNDO_5 = [
  "introducao-as-repeticoes",
  "estrutura-for",
  "estrutura-while",
  "estrutura-do-while",
  "contadores",
  "acumuladores",
  "comando-break",
  "comando-continue",
  "lacos-aninhados",
  "desafio-do-mundo-5",
];
const LICOES_MUNDO_6 = [
  "introducao-aos-vetores",
  "arrays-em-javascript",
  "indices-e-posicoes",
  "propriedade-length",
  "insercao-com-push",
  "remocao-com-pop",
  "shift-e-unshift",
  "percorrer-arrays-com-for",
  "percorrer-arrays-com-while",
  "introducao-as-matrizes",
  "arrays-bidimensionais",
  "percorrer-matrizes",
  "desafio-do-mundo-6",
];
const LICOES_MUNDO_7 = [
  "introducao-as-funcoes",
  "declaracao-de-funcoes",
  "chamada-de-funcoes",
  "parametros",
  "argumentos",
  "retorno-com-return",
  "funcoes-com-parametros-e-retornos",
  "escopo-global",
  "escopo-local",
  "arrow-functions",
  "desafio-do-mundo-7",
];
let idsOriginais = null;
const exercises = () =>
  idsOriginais
    ? db
        .query(
          `select ${COLS} from public.exercises where id = any($1) order by id`,
          [idsOriginais],
        )
        .then((r) => r.rows)
    : rows(`select ${COLS} from public.exercises order by id`);
const one = async (sql) => (await db.query(sql)).rows[0];

beforeAll(async () => {
  db = await createDb();
  const r = await db.query(
    "insert into auth.users(email, raw_user_meta_data) values ('prof@x.com', '{\"name\":\"Prof\"}') returning id",
  );
  prof = r.rows[0].id;
  await db.exec(
    `update public.profiles set role = 'professor' where id = '${prof}'`,
  );
  snapshot = await exercises();
  idsOriginais = snapshot.map((e) => e.id);
}, 60_000);

describe("origem do conteúdo (0011)", () => {
  it("exercícios e lições das migrations já vêm como 'arquivo'", async () => {
    expect(
      (
        await one(
          "select count(*)::int as n from public.exercises where origem = 'arquivo'",
        )
      ).n,
    ).toBe(53);
    expect(
      (
        await one(
          "select count(*)::int as n from public.modules where origem = 'arquivo'",
        )
      ).n,
    ).toBe(7);
  });
  it("editar pelo painel marca a linha como 'painel'; publicar e reordenar não", async () => {
    const ex = "soma";
    expect(
      (
        await as(
          prof,
          `update public.exercises set published = false where id = '${ex}'`,
        )
      ).ok,
    ).toBe(true);
    expect(
      (
        await as(
          prof,
          `update public.exercises set position = position + 100 where id = '${ex}'`,
        )
      ).ok,
    ).toBe(true);
    expect(
      (await one(`select origem from public.exercises where id = '${ex}'`))
        .origem,
    ).toBe("arquivo");
    expect(
      (
        await as(
          prof,
          `update public.exercises set title = 'Somar (editado)' where id = '${ex}'`,
        )
      ).ok,
    ).toBe(true);
    expect(
      (await one(`select origem from public.exercises where id = '${ex}'`))
        .origem,
    ).toBe("painel");
    await db.exec(
      `update public.exercises set title = 'Somar dois números', published = true, position = 1, origem = 'arquivo' where id = '${ex}'`,
    );
  });
  it("migrations e SQL Editor (outro papel) não marcam como 'painel'", async () => {
    await db.exec(
      "update public.exercises set title = 'Somar dois números!' where id = 'soma'",
    );
    expect(
      (await one("select origem from public.exercises where id = 'soma'"))
        .origem,
    ).toBe("arquivo");
    await db.exec(
      "update public.exercises set title = 'Somar dois números' where id = 'soma'",
    );
  });
});

describe("importação do conteúdo", () => {
  it("o arquivo supabase/importar-conteudo.sql está em dia com content/", () => {
    const committed = fs.readFileSync(
      path.resolve(import.meta.dirname, "../importar-conteudo.sql"),
      "utf8",
    );
    expect(committed).toBe(buildImportSql(loadContent(root)));
  });

  it("reproduz os 53 exercícios sem alterar nenhum campo nem id", async () => {
    await db.exec(buildImportSql(content()));
    const depois = await exercises();
    expect(depois).toHaveLength(53);
    expect(depois.map((e) => e.id)).toEqual(snapshot.map((e) => e.id));
    for (let i = 0; i < depois.length; i++)
      expect(depois[i], depois[i].id).toEqual(snapshot[i]);
  });

  it("é idempotente (rodar de novo não muda nada)", async () => {
    await db.exec(buildImportSql(content()));
    expect(await exercises()).toEqual(snapshot);
    expect(
      (await one("select count(*)::int as n from public.exercise_concepts")).n,
    ).toBe(
      (
        await one(
          "select count(*)::int as n from (select distinct exercise_id, concept_id from public.exercise_concepts) x",
        )
      ).n,
    );
  });

  it("cria 7 mundos, 66 conceitos e liga as lições aos mundos", async () => {
    expect(
      (
        await one(
          "select count(*)::int as n from public.worlds where id like 'mundo-%'",
        )
      ).n,
    ).toBe(7);
    expect(
      (await one("select count(*)::int as n from public.concepts")).n,
    ).toBe(66);
    const l = await rows(
      "select id, world_id from public.modules order by position",
    );
    // posições: mundo * 100 + n (primeiros-passos 100; as 8 lições novas do Mundo 1 vão de 101 a 108)
    expect(l.map((m) => m.id)).toEqual([
      "primeiros-passos",
      "o-que-e-programacao",
      "o-que-e-logica",
      "o-que-sao-algoritmos",
      "sequencia-logica",
      "entrada-processamento-saida",
      "pseudocodigo",
      "fluxogramas",
      "desafio-do-mundo-1",
      ...LICOES_MUNDO_2,
      "textos",
      ...LICOES_MUNDO_3,
      "fundamentos",
      ...LICOES_MUNDO_4,
      "condicionais",
      ...LICOES_MUNDO_5,
      "repeticao",
      ...LICOES_MUNDO_6,
      "vetores",
      ...LICOES_MUNDO_7,
      "funcoes",
      "exemplos-dos-tipos",
    ]);
    expect(l.map((m) => m.world_id)).toEqual([
      ...Array(9).fill("mundo-1"),
      ...Array(LICOES_MUNDO_2.length).fill("mundo-2"),
      "mundo-2", // a lição antiga "textos" (posição 290)
      ...Array(LICOES_MUNDO_3.length).fill("mundo-3"),
      "mundo-3", // a lição antiga "fundamentos" (posição 390)
      ...Array(LICOES_MUNDO_4.length).fill("mundo-4"),
      "mundo-4", // a lição antiga "condicionais" (posição 490)
      ...Array(LICOES_MUNDO_5.length).fill("mundo-5"),
      "mundo-5", // a lição antiga "repeticao" (posição 590)
      ...Array(LICOES_MUNDO_6.length).fill("mundo-6"),
      "mundo-6", // a lição antiga "vetores" (posição 690)
      ...Array(LICOES_MUNDO_7.length).fill("mundo-7"),
      "mundo-7", // a lição antiga "funcoes" (posição 790)
      "mundo-1",
    ]);
  });

  it("importa os exemplos dos tipos novos como rascunho, com a configuração certa", async () => {
    const e = Object.fromEntries(
      (
        await rows(
          "select id, kind, published, function_name, tests, config from public.exercises where id like 'exemplo-%'",
        )
      ).map((r) => [r.id, r]),
    );
    expect(Object.keys(e).sort()).toEqual([
      "exemplo-corrigir",
      "exemplo-entrada-saida",
      "exemplo-interpretacao",
      "exemplo-ordenacao",
    ]);
    expect(Object.values(e).every((x) => x.published === false)).toBe(true);
    expect(e["exemplo-interpretacao"].kind).toBe("interpretation");
    expect(e["exemplo-interpretacao"].config.code).toContain("console.log(x)");
    expect(e["exemplo-interpretacao"].config.options[0]).toEqual({
      text: "4",
      misconception: "ignora a linha que muda o valor da variável",
    });
    expect(e["exemplo-ordenacao"].config.items).toHaveLength(4);
    expect(e["exemplo-corrigir"].kind).toBe("fix");
    expect(e["exemplo-entrada-saida"].kind).toBe("challenge");
    expect(e["exemplo-entrada-saida"].tests[0]).toEqual({
      args: [],
      inputs: ["Ana"],
      output: ["Olá, Ana!"],
    });
    expect("expected" in e["exemplo-entrada-saida"].tests[0]).toBe(false);
  });

  it("importa as soluções dos exercícios de código (33 + 2 exemplos + 2 do Mundo 1 + 19 do Mundo 2 + 12 do Mundo 3 + 23 do Mundo 4 + 33 do Mundo 5 + 43 do Mundo 6 + 28 do Mundo 7), com o comentário", async () => {
    expect(
      (await one("select count(*)::int as n from public.exercise_solutions")).n,
    ).toBe(195);
    const s = await one(
      "select solution, commentary from public.exercise_solutions where exercise_id = 'exemplo-corrigir'",
    );
    expect(s.solution).toContain("return n * 2");
    expect(s.commentary).toContain("operador");
    const soma = await one(
      "select solution from public.exercise_solutions where exercise_id = 'soma'",
    );
    expect(soma.solution).toContain("return a + b");
  });

  it("todo exercício tem pelo menos um conceito", async () => {
    const sem = await rows(
      "select e.id from public.exercises e where not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)",
    );
    expect(sem).toEqual([]);
    const v = await one(
      "select count(*)::int as n from public.exercise_concepts where exercise_id = 'soma'",
    );
    expect(v.n).toBe(2);
  });

  it("atualiza o que o arquivo mudou, enquanto ninguém editou no painel", async () => {
    const c = content();
    const l = c.lessons.find((x) => x.data.id === "fundamentos").data;
    l.exercicios.find((e) => e.id === "soma").enunciado =
      "Enunciado novo vindo do arquivo.";
    await db.exec(buildImportSql(c));
    expect(
      (await one("select statement from public.exercises where id = 'soma'"))
        .statement,
    ).toBe("Enunciado novo vindo do arquivo.");
    await db.exec(buildImportSql(content())); // volta ao original
    expect(await exercises()).toEqual(snapshot);
  });

  it("não sobrescreve exercício editado no painel, mas mantém o vínculo de conceitos dele", async () => {
    await as(
      prof,
      "update public.exercises set statement = 'Texto do professor' where id = 'media'",
    );
    await as(
      prof,
      "insert into public.exercise_concepts (exercise_id, concept_id, weight) values ('media', 'm1-logica', 1)",
    );
    const c = content();
    c.lessons
      .find((x) => x.data.id === "fundamentos")
      .data.exercicios.find((e) => e.id === "media").enunciado = "Do arquivo";
    await db.exec(buildImportSql(c));
    expect(
      await one(
        "select statement, origem from public.exercises where id = 'media'",
      ),
    ).toEqual({
      statement: "Texto do professor",
      origem: "painel",
    });
    const cs = (
      await rows(
        "select concept_id from public.exercise_concepts where exercise_id = 'media' order by 1",
      )
    ).map((r) => r.concept_id);
    expect(cs).toContain("m1-logica");
  });

  it("não altera 'published' nem 'position' de exercícios que já existem", async () => {
    await db.exec(
      "update public.exercises set published = true, position = 77 where id = 'quadrado'",
    ); // rascunho no arquivo
    await db.exec(buildImportSql(content()));
    expect(
      await one(
        "select published, position from public.exercises where id = 'quadrado'",
      ),
    ).toEqual({ published: true, position: 77 });
    await db.exec(
      "update public.exercises set published = false, position = (select position from public.exercises where id = 'media-ponderada') where id = 'quadrado'",
    );
  });

  it("não sobrescreve lição editada no painel", async () => {
    await as(
      prof,
      "update public.modules set title = 'Título do professor' where id = 'vetores'",
    );
    await db.exec(buildImportSql(content()));
    expect(
      await one(
        "select title, origem from public.modules where id = 'vetores'",
      ),
    ).toEqual({ title: "Título do professor", origem: "painel" });
  });

  it("lição e exercício novos entram como o arquivo manda, com origem 'arquivo' e conceitos", async () => {
    const c = content();
    c.lessons.push({
      file: "mundo-2/licao-99-teste.json",
      data: {
        id: "licao-teste",
        mundo: "mundo-2",
        titulo: "Lição de teste",
        foco: "",
        posicao: 50,
        intro: "Intro",
        exemplo: "",
        revisao: "",
        exercicios: [
          {
            id: "teste-novo",
            tipo: "escolha",
            titulo: "Novo",
            dificuldade: "facil",
            publicado: false,
            posicao: 1,
            conceitos: [{ id: "m2-string", peso: 3 }],
            enunciado: "Qual?",
            opcoes: ["a", { texto: "b", confusao: "confunde x com y" }],
            correta: 0,
          },
        ],
      },
    });
    await db.exec(buildImportSql(c));
    const e = await one(
      "select published, origem, config, module_id from public.exercises where id = 'teste-novo'",
    );
    expect(e.published).toBe(false);
    expect(e.origem).toBe("arquivo");
    expect(e.module_id).toBe("licao-teste");
    expect(e.config.options).toEqual([
      { text: "a" },
      { text: "b", misconception: "confunde x com y" },
    ]);
    expect(
      await one(
        "select weight from public.exercise_concepts where exercise_id = 'teste-novo' and concept_id = 'm2-string'",
      ),
    ).toEqual({ weight: 3 });
  });
});

describe("Mundo 1 (E4): importação, rascunho e publicação", () => {
  const novos = async () =>
    (
      await rows(
        "select e.id from public.exercises e join public.modules m on m.id = e.module_id where m.id in ('o-que-e-programacao','o-que-e-logica','o-que-sao-algoritmos','sequencia-logica','entrada-processamento-saida','pseudocodigo','fluxogramas','desafio-do-mundo-1') order by e.id",
      )
    ).map((r) => r.id);

  it("importa as 8 lições e os 47 exercícios, todos como rascunho e com conceitos", async () => {
    await db.exec(buildImportSql(content()));
    expect(await novos()).toHaveLength(47);
    const pub = await one(
      "select count(*)::int as n from public.exercises e join public.modules m on m.id = e.module_id where m.world_id = 'mundo-1' and m.id <> 'primeiros-passos' and m.id <> 'exemplos-dos-tipos' and e.published",
    );
    expect(pub.n).toBe(0);
    const semConceito = await rows(
      "select e.id from public.exercises e join public.modules m on m.id = e.module_id where m.world_id = 'mundo-1' and not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)",
    );
    expect(semConceito).toEqual([]);
  });

  it("as alternativas erradas guardam a confusão e a posição da correta varia", async () => {
    const r = await rows(
      "select config from public.exercises where id like 'prog-%' and kind in ('choice','interpretation')",
    );
    for (const x of r) {
      const erradas = x.config.options.filter((_, i) => i !== x.config.correct);
      expect(
        erradas.every((o) => typeof o === "object" && o.misconception),
      ).toBe(true);
    }
    const todas = await rows(
      "select (config ->> 'correct')::int as c from public.exercises e join public.modules m on m.id = e.module_id where m.world_id = 'mundo-1' and kind in ('choice','interpretation') and e.id not in (select id from public.exercises where id like 'exemplo-%') and m.id not in ('primeiros-passos')",
    );
    expect(new Set(todas.map((x) => x.c)).size).toBe(4);
  });

  it("o SQL de publicação publica só o Mundo 1 novo e o de despublicação desfaz", async () => {
    await db.exec(buildPublishSql(content(), "mundo-1"));
    const pub = await rows(
      "select e.id from public.exercises e where e.published and e.module_id in ('o-que-e-programacao','o-que-e-logica','o-que-sao-algoritmos','sequencia-logica','entrada-processamento-saida','pseudocodigo','fluxogramas','desafio-do-mundo-1')",
    );
    expect(pub).toHaveLength(47);
    // exercícios de outros mundos e os exemplos continuam como estavam
    expect(
      (
        await one(
          "select published from public.exercises where id = 'exemplo-ordenacao'",
        )
      ).published,
    ).toBe(false);
    expect(
      (
        await one(
          "select published from public.exercises where id = 'quadrado'",
        )
      ).published,
    ).toBe(false);
    expect(
      (await one("select published from public.exercises where id = 'soma'"))
        .published,
    ).toBe(true);
    await db.exec(buildPublishSql(content(), "mundo-1", { publish: false }));
    expect(
      (
        await one(
          "select count(*)::int as n from public.exercises where published and module_id = 'pseudocodigo'",
        )
      ).n,
    ).toBe(0);
  });

  it("publicação parcial: só as lições pedidas", async () => {
    await db.exec(
      buildPublishSql(content(), "mundo-1", { lessonIds: ["fluxogramas"] }),
    );
    expect(
      (
        await one(
          "select count(*)::int as n from public.exercises where published and module_id = 'fluxogramas'",
        )
      ).n,
    ).toBe(6);
    expect(
      (
        await one(
          "select count(*)::int as n from public.exercises where published and module_id = 'pseudocodigo'",
        )
      ).n,
    ).toBe(0);
    await db.exec(
      buildPublishSql(content(), "mundo-1", {
        lessonIds: ["fluxogramas"],
        publish: false,
      }),
    );
  });

  it("os exercícios de entrada e saída do Mundo 1 são importados com entradas simuladas e saída", async () => {
    const e = await one(
      "select tests, kind from public.exercises where id = 'eps-dobro'",
    );
    expect(e.kind).toBe("code");
    expect(e.tests[0]).toEqual({ args: [], inputs: [4], output: ["8"] });
  });
});

describe("Mundo 2 (E5): importação, rascunho e publicação", () => {
  const lista = LICOES_MUNDO_2.map((l) => `'${l}'`).join(",");
  const doMundo2 = () =>
    rows(
      `select e.* from public.exercises e where e.module_id in (${lista}) order by e.id`,
    );

  it("importa as 14 lições e os 104 exercícios, todos como rascunho e com conceitos", async () => {
    await db.exec(buildImportSql(content()));
    const ex = await doMundo2();
    expect(ex).toHaveLength(104);
    expect(ex.every((e) => e.published === false)).toBe(true);
    const sem = await rows(
      `select e.id from public.exercises e where e.module_id in (${lista}) and not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)`,
    );
    expect(sem).toEqual([]);
    const conceitos = await rows(
      `select distinct c.concept_id from public.exercise_concepts c join public.exercises e on e.id = c.exercise_id where e.module_id in (${lista}) and c.concept_id like 'm2-%' order by 1`,
    );
    expect(conceitos).toHaveLength(13); // todos os conceitos do mundo são avaliados
  });

  it("toda alternativa errada das questões de escolha traz a confusão", async () => {
    const q = await doMundo2();
    const escolha = q.filter(
      (e) => e.kind === "choice" || e.kind === "interpretation",
    );
    expect(escolha.length).toBeGreaterThan(50);
    for (const e of escolha) {
      const erradas = e.config.options.filter((_, i) => i !== e.config.correct);
      expect(
        erradas.every((o) => typeof o === "object" && o.misconception),
        e.id,
      ).toBe(true);
    }
    expect(new Set(escolha.map((e) => e.config.correct)).size).toBe(4);
  });

  it("os exercícios de entrada e saída chegam com entradas simuladas e saída esperada", async () => {
    const e = await one(
      "select tests, kind from public.exercises where id = 'desafio2-ficha-da-pessoa'",
    );
    expect(e.kind).toBe("challenge");
    expect(e.tests[0].inputs).toEqual(["Ana", "20", "1.75"]);
    expect(e.tests[0].output).toHaveLength(4);
    expect("expected" in e.tests[0]).toBe(false);
  });

  it("publicar o Mundo 2 publica só as lições novas (a lição antiga de textos continua rascunho)", async () => {
    await db.exec(buildPublishSql(content(), "mundo-2"));
    expect((await doMundo2()).every((e) => e.published)).toBe(true);
    expect(
      (
        await one(
          "select count(*)::int as n from public.exercises where module_id = 'textos' and published",
        )
      ).n,
    ).toBe(0);
    await db.exec(buildPublishSql(content(), "mundo-2", { publish: false }));
    expect((await doMundo2()).some((e) => e.published)).toBe(false);
  });
});

describe("Mundo 3 (E6): importação, rascunho e publicação", () => {
  const lista = LICOES_MUNDO_3.map((l) => `'${l}'`).join(",");
  const doMundo3 = () =>
    rows(
      `select e.* from public.exercises e where e.module_id in (${lista}) order by e.id`,
    );

  it("importa as 7 lições e os 59 exercícios, todos como rascunho e com conceitos", async () => {
    await db.exec(buildImportSql(content()));
    const ex = await doMundo3();
    expect(ex).toHaveLength(59);
    expect(ex.every((e) => e.published === false)).toBe(true);
    const sem = await rows(
      `select e.id from public.exercises e where e.module_id in (${lista}) and not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)`,
    );
    expect(sem).toEqual([]);
    const conceitos = await rows(
      `select distinct c.concept_id from public.exercise_concepts c join public.exercises e on e.id = c.exercise_id where e.module_id in (${lista}) and c.concept_id like 'm3-%' order by 1`,
    );
    expect(conceitos).toHaveLength(6); // todos os conceitos do mundo são avaliados
  });

  it("toda alternativa errada das questões de escolha traz a confusão", async () => {
    const escolha = (await doMundo3()).filter(
      (e) => e.kind === "choice" || e.kind === "interpretation",
    );
    expect(escolha.length).toBeGreaterThan(25);
    for (const e of escolha) {
      const erradas = e.config.options.filter((_, i) => i !== e.config.correct);
      expect(
        erradas.every((o) => typeof o === "object" && o.misconception),
        e.id,
      ).toBe(true);
    }
    expect(new Set(escolha.map((e) => e.config.correct)).size).toBe(4);
  });

  it("a calculadora tem teste de divisão por zero com saída Infinity e NaN", async () => {
    const e = await one(
      "select tests from public.exercises where id = 'desafio3-calculadora'",
    );
    const zero = e.tests.find((t) => t.inputs[1] === "0");
    expect(zero.output).toContain("Divisão: Infinity");
    expect(zero.output).toContain("Resto: NaN");
  });

  it("publicar o Mundo 3 não mexe na lição antiga (que continua com seus exercícios publicados)", async () => {
    await db.exec(buildPublishSql(content(), "mundo-3"));
    expect((await doMundo3()).every((e) => e.published)).toBe(true);
    expect(
      (await one("select published from public.exercises where id = 'soma'"))
        .published,
    ).toBe(true);
    await db.exec(buildPublishSql(content(), "mundo-3", { publish: false }));
    expect((await doMundo3()).some((e) => e.published)).toBe(false);
    expect(
      (await one("select published from public.exercises where id = 'soma'"))
        .published,
    ).toBe(true);
  });
});

describe("Mundo 4 (E7): importação, rascunho, publicação e lição complementar", () => {
  const lista = LICOES_MUNDO_4.map((l) => `'${l}'`).join(",");
  const doMundo4 = () =>
    rows(
      `select e.* from public.exercises e where e.module_id in (${lista}) order by e.id`,
    );

  it("importa as 10 lições e os 77 exercícios, todos como rascunho e com conceitos", async () => {
    await db.exec(buildImportSql(content()));
    const ex = await doMundo4();
    expect(ex).toHaveLength(77);
    expect(ex.every((e) => e.published === false)).toBe(true);
    const sem = await rows(
      `select e.id from public.exercises e where e.module_id in (${lista}) and not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)`,
    );
    expect(sem).toEqual([]);
    const conceitos = await rows(
      `select distinct c.concept_id from public.exercise_concepts c join public.exercises e on e.id = c.exercise_id where e.module_id in (${lista}) and c.concept_id like 'm4-%' order by 1`,
    );
    expect(conceitos).toHaveLength(9); // todos os conceitos do mundo são avaliados
  });

  it("só as lições complementares (ternário e arrow functions) têm o selo", async () => {
    await db.exec(buildImportSql(content()));
    const comp = await rows(
      "select id from public.modules where optional order by id",
    );
    expect(comp.map((m) => m.id)).toEqual(["arrow-functions", "operador-ternario"]);
  });

  it("toda alternativa errada das questões de escolha traz a confusão", async () => {
    const escolha = (await doMundo4()).filter(
      (e) => e.kind === "choice" || e.kind === "interpretation",
    );
    expect(escolha.length).toBeGreaterThan(25);
    for (const e of escolha) {
      const erradas = e.config.options.filter((_, i) => i !== e.config.correct);
      expect(
        erradas.every((o) => typeof o === "object" && o.misconception),
        e.id,
      ).toBe(true);
    }
    expect(new Set(escolha.map((e) => e.config.correct)).size).toBe(4);
  });

  it("o sistema de notas testa os limites 7 e 5 da média", async () => {
    const e = await one(
      "select tests from public.exercises where id = 'desafio4-sistema-de-notas'",
    );
    const saidas = e.tests.map((t) => t.output.join("|"));
    expect(saidas).toContain("Média: 7|Situação: Aprovado");
    expect(saidas).toContain("Média: 5|Situação: Recuperação");
  });

  it("publicar o Mundo 4 não mexe na lição antiga (que continua com seus exercícios publicados)", async () => {
    await db.exec(buildPublishSql(content(), "mundo-4"));
    expect((await doMundo4()).every((e) => e.published)).toBe(true);
    await db.exec(buildPublishSql(content(), "mundo-4", { publish: false }));
    expect((await doMundo4()).some((e) => e.published)).toBe(false);
  });
});

describe("Mundo 5 (E12): importação, rascunho e publicação", () => {
  const lista = LICOES_MUNDO_5.map((l) => `'${l}'`).join(",");
  const doMundo5 = () =>
    rows(
      `select e.* from public.exercises e where e.module_id in (${lista}) order by e.id`,
    );

  it("importa as 10 lições e os 91 exercícios, todos como rascunho e com conceitos", async () => {
    await db.exec(buildImportSql(content()));
    const ex = await doMundo5();
    expect(ex).toHaveLength(91);
    expect(ex.every((e) => e.published === false)).toBe(true);
    const sem = await rows(
      `select e.id from public.exercises e where e.module_id in (${lista}) and not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)`,
    );
    expect(sem).toEqual([]);
    const conceitos = await rows(
      `select distinct c.concept_id from public.exercise_concepts c join public.exercises e on e.id = c.exercise_id where e.module_id in (${lista}) and c.concept_id like 'm5-%' order by 1`,
    );
    expect(conceitos).toHaveLength(9); // todos os conceitos do mundo são avaliados
  });

  it("toda alternativa errada das questões de escolha traz a confusão", async () => {
    const escolha = (await doMundo5()).filter(
      (e) => e.kind === "choice" || e.kind === "interpretation",
    );
    expect(escolha.length).toBeGreaterThan(30);
    for (const e of escolha) {
      const erradas = e.config.options.filter((_, i) => i !== e.config.correct);
      expect(
        erradas.every((o) => typeof o === "object" && o.misconception),
        e.id,
      ).toBe(true);
    }
    expect(new Set(escolha.map((e) => e.config.correct)).size).toBe(4);
  });

  it("o jogo de adivinhação cobre acerto de primeira, acerto na última e fim de jogo", async () => {
    const e = await one(
      "select tests from public.exercises where id = 'desafio5-adivinhacao'",
    );
    const saidas = e.tests.map((t) => t.output.join("|"));
    expect(saidas).toContain("Acertou! Tentativas: 1");
    expect(saidas.some((s) => s.endsWith("Acertou! Tentativas: 3"))).toBe(true);
    expect(saidas.some((s) => s.includes("Fim de jogo! O número era 7"))).toBe(true);
  });

  it("publicar o Mundo 5 não mexe na lição antiga e é reversível", async () => {
    await db.exec(buildPublishSql(content(), "mundo-5"));
    expect((await doMundo5()).every((e) => e.published)).toBe(true);
    await db.exec(buildPublishSql(content(), "mundo-5", { publish: false }));
    expect((await doMundo5()).some((e) => e.published)).toBe(false);
  });
});

describe("Mundo 6 (E13): importação, rascunho e publicação", () => {
  const lista = LICOES_MUNDO_6.map((l) => `'${l}'`).join(",");
  const doMundo6 = () =>
    rows(
      `select e.* from public.exercises e where e.module_id in (${lista}) order by e.id`,
    );

  it("importa as 13 lições e os 112 exercícios, todos como rascunho e com conceitos", async () => {
    await db.exec(buildImportSql(content()));
    const ex = await doMundo6();
    expect(ex).toHaveLength(112);
    expect(ex.every((e) => e.published === false)).toBe(true);
    const sem = await rows(
      `select e.id from public.exercises e where e.module_id in (${lista}) and not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)`,
    );
    expect(sem).toEqual([]);
    const conceitos = await rows(
      `select distinct c.concept_id from public.exercise_concepts c join public.exercises e on e.id = c.exercise_id where e.module_id in (${lista}) and c.concept_id like 'm6-%' order by 1`,
    );
    expect(conceitos).toHaveLength(12); // todos os conceitos do mundo são avaliados
  });

  it("toda alternativa errada das questões de escolha traz a confusão", async () => {
    const escolha = (await doMundo6()).filter(
      (e) => e.kind === "choice" || e.kind === "interpretation",
    );
    expect(escolha.length).toBeGreaterThan(40);
    for (const e of escolha) {
      const erradas = e.config.options.filter((_, i) => i !== e.config.correct);
      expect(
        erradas.every((o) => typeof o === "object" && o.misconception),
        e.id,
      ).toBe(true);
    }
    expect(new Set(escolha.map((e) => e.config.correct)).size).toBe(4);
  });

  it("o desafio das notas lê as notas e testa média, maior nota e acima da média", async () => {
    const e = await one(
      "select tests from public.exercises where id = 'desafio6-notas-da-turma'",
    );
    expect(e.tests.length).toBeGreaterThanOrEqual(5);
    const saidas = e.tests.map((t) => t.output.join("|"));
    expect(saidas).toContain("Média: 5.5|Maior nota: 6|Acima da média: 1");
    expect(saidas).toContain("Média: 5|Maior nota: 5|Acima da média: 0");
  });

  it("publicar o Mundo 6 não mexe na lição antiga e é reversível", async () => {
    await db.exec(buildPublishSql(content(), "mundo-6"));
    expect((await doMundo6()).every((e) => e.published)).toBe(true);
    await db.exec(buildPublishSql(content(), "mundo-6", { publish: false }));
    expect((await doMundo6()).some((e) => e.published)).toBe(false);
  });
});

describe("Mundo 7 (E14): importação, rascunho e publicação", () => {
  const lista = LICOES_MUNDO_7.map((l) => `'${l}'`).join(",");
  const doMundo7 = () =>
    rows(
      `select e.* from public.exercises e where e.module_id in (${lista}) order by e.id`,
    );

  it("importa as 11 lições e os 94 exercícios, todos como rascunho e com conceitos", async () => {
    await db.exec(buildImportSql(content()));
    const ex = await doMundo7();
    expect(ex).toHaveLength(94);
    expect(ex.every((e) => e.published === false)).toBe(true);
    const sem = await rows(
      `select e.id from public.exercises e where e.module_id in (${lista}) and not exists (select 1 from public.exercise_concepts c where c.exercise_id = e.id)`,
    );
    expect(sem).toEqual([]);
    const conceitos = await rows(
      `select distinct c.concept_id from public.exercise_concepts c join public.exercises e on e.id = c.exercise_id where e.module_id in (${lista}) and c.concept_id like 'm7-%' order by 1`,
    );
    expect(conceitos).toHaveLength(10); // todos os conceitos do mundo são avaliados
  });

  it("toda alternativa errada das questões de escolha traz a confusão", async () => {
    const escolha = (await doMundo7()).filter(
      (e) => e.kind === "choice" || e.kind === "interpretation",
    );
    expect(escolha.length).toBeGreaterThan(40);
    for (const e of escolha) {
      const erradas = e.config.options.filter((_, i) => i !== e.config.correct);
      expect(
        erradas.every((o) => typeof o === "object" && o.misconception),
        e.id,
      ).toBe(true);
    }
    expect(new Set(escolha.map((e) => e.config.correct)).size).toBe(4);
  });

  it("o desafio da calculadora testa as quatro operações, a divisão por zero e a operação inválida", async () => {
    const e = await one(
      "select tests from public.exercises where id = 'desafio7-calculadora'",
    );
    const esperados = e.tests.map((t) => t.expected);
    expect(esperados).toEqual(expect.arrayContaining([5, -1, 20, 2.5, "Divisão por zero", "Operação inválida"]));
  });

  it("publicar o Mundo 7 não mexe na lição antiga e é reversível", async () => {
    await db.exec(buildPublishSql(content(), "mundo-7"));
    expect((await doMundo7()).every((e) => e.published)).toBe(true);
    await db.exec(buildPublishSql(content(), "mundo-7", { publish: false }));
    expect((await doMundo7()).some((e) => e.published)).toBe(false);
  });
});

describe("importação em 4 partes (para colar no SQL Editor)", () => {
  it("as partes, em ordem, deixam o banco igual ao SQL completo", async () => {
    const sql = buildImportSql(content());
    const partes = splitImportSql(sql);
    expect(partes).toHaveLength(4);
    expect(partes.join("")).toBe(sql);
    const outro = await createDb();
    for (const p of partes) await outro.exec(p);
    const conta = async (d) =>
      (
        await d.query(
          `select (select count(*) from public.modules)::int m, (select count(*) from public.exercises)::int e,
                  (select count(*) from public.exercise_solutions)::int s, (select count(*) from public.exercise_concepts)::int c`,
        )
      ).rows[0];
    const completo = await createDb();
    await completo.exec(sql);
    expect(await conta(outro)).toEqual(await conta(completo));
    // o mundo provisório da migration 0010 some depois da importação (não vira cartão vazio no site)
    const provisorio = await completo.query("select count(*)::int as n from public.worlds where id = 'trilha-atual'");
    expect(provisorio.rows[0].n).toBe(0);
    const mundos = await completo.query("select count(*)::int as n from public.worlds");
    expect(mundos.rows[0].n).toBe(7);
    // e as partes arquivadas no repositório são as geradas agora
    const dir = path.resolve(import.meta.dirname, "../");
    partes.forEach((p, i) => {
      const f = fs.readFileSync(path.join(dir, `importar-conteudo-parte-${i + 1}.sql`), "utf8");
      expect(f.endsWith(p), `parte ${i + 1} desatualizada: rode npm run content:build`).toBe(true);
    });
  }, 60_000);
});

describe("Atividades sem código (lacunas de ligar e de acompanhar valores)", () => {
  const dados = content();

  it("cada mundo de 2 a 7 ganhou 5 atividades de lacuna, todas como rascunho", () => {
    for (let m = 2; m <= 7; m++) {
      const novos = dados.lessons
        .filter(({ data }) => data.mundo === `mundo-${m}`)
        .flatMap(({ data }) => data.exercicios)
        .filter((e) => /^m\d-(ligue|rastreie)-/.test(e.id));
      expect(novos, `mundo ${m}`).toHaveLength(5);
      expect(novos.every((e) => e.tipo === "lacuna" && e.publicado === false)).toBe(true);
    }
  });

  it("as respostas cabem como peça do banco (até 28 caracteres) e os distratores não repetem respostas", () => {
    const novos = dados.lessons
      .flatMap(({ data }) => data.exercicios)
      .filter((e) => /^m\d-(ligue|rastreie)-/.test(e.id));
    for (const e of novos) {
      const aceitas = new Set(e.lacunas.flatMap((l) => l.respostas));
      for (const a of aceitas) expect(a.length, e.id).toBeLessThanOrEqual(28);
      for (const d of e.distratores ?? []) expect(aceitas.has(d), e.id).toBe(false);
    }
  });

  it("o validador recusa distrator igual a uma resposta aceita ou muito longo", { timeout: 60000 }, () => {
    const base = {
      id: "x-teste", tipo: "lacuna", titulo: "t", dificuldade: "facil", publicado: false, posicao: 1,
      conceitos: [{ id: "m2-string", peso: 1 }], enunciado: "e", modelo: "{{1}}", lacunas: [{ respostas: ["a"] }],
    };
    const roda = (extra) => {
      const c = content();
      const l = c.lessons.find(({ data }) => data.mundo === "mundo-2");
      l.data.exercicios.push({ ...base, ...extra });
      return validateContent(c).errors;
    };
    expect(roda({ distratores: ["b"] })).toEqual([]);
    expect(roda({ distratores: ["a"] }).join(" ")).toContain("resposta aceita");
    expect(roda({ distratores: ["x".repeat(30)] }).join(" ")).toContain("distratores");
  });
});
