/**
 * Trava do envio: enquanto um pedido não termina, os cliques seguintes são ignorados.
 * O `disabled` do botão só vale depois do próximo render, e dois cliques quase
 * simultâneos chegavam antes disso, gravando dois pedidos.
 *
 * No componente: `const [once] = React.useState(singleFlight)`.
 */
export function singleFlight() {
  let busy = false;
  return async (task: () => Promise<unknown>): Promise<void> => {
    if (busy) return;
    busy = true;
    try {
      await task();
    } finally {
      busy = false;
    }
  };
}
