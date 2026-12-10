import type { Metadata } from "next";
import Link from "next/link";
import Mascot from "@/components/Mascot";
import { CONTACT_EMAIL } from "@/lib/contact";
import { card } from "@/components/ui";

export const metadata: Metadata = { title: "Ajuda" };

const link = "text-emerald-700 underline dark:text-emerald-400";

function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-5 leading-relaxed">
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ol>
  );
}

export default function AjudaPage() {
  return (
    <article className="space-y-8">
      <header className="flex items-center gap-4">
        <Mascot mood="feliz" size={72} className="shrink-0" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ajuda</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Guia rápido para alunos e professores.
          </p>
        </div>
      </header>

      <section aria-labelledby="alunos" className={`${card} space-y-4 p-5`}>
        <h2 id="alunos" className="text-lg font-semibold">
          Para alunos
        </h2>
        <Steps
          items={[
            <>
              Crie sua conta em{" "}
              <Link href="/entrar" className={link}>
                Entrar
              </Link>{" "}
              e aceite o termo de uso.
            </>,
            <>
              Para entrar na turma do seu professor, abra o{" "}
              <Link href="/perfil" className={link}>
                Perfil
              </Link>
              , digite o<strong> código da turma</strong> (6 letras e números) e
              confirme.
            </>,
            <>
              Em{" "}
              <Link href="/mundos" className={link}>
                Mundos
              </Link>
              , siga a trilha: cada lição tem explicação, exemplo e exercícios.
              Resolva cerca de 70% de uma lição para liberar a próxima.
            </>,
            <>
              Travou? Abra a <strong>Dica</strong> e depois a{" "}
              <strong>Dica do conceito</strong>. Elas ajudam sem entregar a
              resposta.
            </>,
            <>
              Acertou? Ganhe XP, medalhas e estrelas, e use o botão verde para
              seguir ao próximo exercício. Faça as missões do dia na tela de
              início.
            </>,
          ]}
        />
        <h3 className="font-semibold">Perguntas comuns</h3>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="font-medium">A próxima lição está bloqueada.</dt>
            <dd className="text-zinc-600 dark:text-zinc-400">
              Resolva mais exercícios da lição atual (a trilha mostra quantos
              faltam). Lições marcadas como complementares não travam a trilha.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Não consigo arrastar no celular.</dt>
            <dd className="text-zinc-600 dark:text-zinc-400">
              Toque na peça para encaixar na lacuna, ou use &quot;Digitar em vez
              de arrastar&quot;. Na ordenação, use as setas.
            </dd>
          </div>
          <div>
            <dt className="font-medium">Esqueci minha senha.</dt>
            <dd className="text-zinc-600 dark:text-zinc-400">
              Na tela de{" "}
              <Link href="/entrar" className={link}>
                Entrar
              </Link>
              , toque em &quot;Esqueci minha senha&quot;, digite seu e-mail e
              abra o link que chegar (olhe também o spam).
            </dd>
          </div>
          <div>
            <dt className="font-medium">Quero apagar meus dados.</dt>
            <dd className="text-zinc-600 dark:text-zinc-400">
              No{" "}
              <Link href="/perfil" className={link}>
                Perfil
              </Link>{" "}
              você baixa seus dados ou exclui a conta.
            </dd>
          </div>
        </dl>
      </section>

      <section
        aria-labelledby="professores"
        className={`${card} space-y-4 p-5`}
      >
        <h2 id="professores" className="text-lg font-semibold">
          Para professores
        </h2>
        <Steps
          items={[
            <>
              Entre na sua conta de professor e abra{" "}
              <Link href="/professor" className={link}>
                Professor → Turmas
              </Link>
              . Use <strong>Criar turma</strong>: a plataforma gera o código de
              entrada.
            </>,
            <>
              Passe o código aos alunos (ele aparece na turma, com botão de
              copiar).
            </>,
            <>
              Acompanhe a turma: quem resolveu o quê, os conceitos em que a
              turma mais erra e as tentativas de cada aluno. O painel de
              conceitos mostra dados quando há alunos suficientes.
            </>,
            <>
              Em{" "}
              <Link href="/professor/atividades" className={link}>
                Atividades
              </Link>
              , use <strong>Nova atividade</strong> para atribuir exercícios à
              turma, com prazo.
            </>,
            <>
              Em{" "}
              <Link href="/professor/exercicios" className={link}>
                Exercícios
              </Link>{" "}
              dá para criar e editar exercícios próprios. Em{" "}
              <Link href="/professor/pesquisa" className={link}>
                Pesquisa
              </Link>{" "}
              ficam os resumos dos questionários de avaliação (aparecem com 5 ou
              mais respostas).
            </>,
          ]}
        />
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Professores veem só as turmas que criaram. Alunos menores de 18 anos
          precisam de autorização do responsável, colhida pelo professor
          orientador.
        </p>
      </section>

      <section aria-labelledby="suporte" className={`${card} space-y-2 p-5`}>
        <h2 id="suporte" className="text-lg font-semibold">
          Precisa de suporte?
        </h2>
        {CONTACT_EMAIL ? (
          <p>
            Escreva para{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
              {CONTACT_EMAIL}
            </a>
            . Conte o que você estava fazendo e, se der, mande uma captura de
            tela.
          </p>
        ) : (
          <p>
            Fale com o seu professor, que repassa o problema à equipe do
            projeto.
          </p>
        )}
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Veja também a{" "}
          <Link href="/privacidade" className={link}>
            política de privacidade
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
