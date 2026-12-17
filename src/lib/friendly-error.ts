/** Erros de rede/servidor fora do ar costumam chegar como "Failed to fetch", "Load failed", "NetworkError"... */
export function isConnectionError(message: string): boolean {
  return /fetch|network|load failed|timeout|timed out|connection|ECONN|502|503|504|unavailable/i.test(
    message,
  );
}

export function friendlyErrorText(message: string): {
  title: string;
  text: string;
} {
  return isConnectionError(message)
    ? {
        title: "Não conseguimos falar com o servidor",
        text: "Pode ser a sua internet ou uma instabilidade do sistema. Seu progresso já salvo não foi perdido. Confira a conexão e tente de novo em instantes.",
      }
    : {
        title: "Não foi possível carregar",
        text: "Algo deu errado ao buscar seus dados. Seu progresso já salvo não foi perdido. Tente de novo; se continuar, avise o professor.",
      };
}
