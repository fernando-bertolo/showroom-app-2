import * as React from "react";

import type { FieldValues, UseFormReturn } from "react-hook-form";

/**
 * Nos formulários em passos, o aviso de erro entra e sai do fluxo da página. Se ele
 * mudar no blur, o botão se desloca entre o apertar e o soltar e o clique se perde.
 * As duas funções abaixo impedem isso.
 */

/** Para o onMouseDown dos botões: o campo em edição não perde o foco (sem blur). */
export function keepFieldFocus(event: React.MouseEvent) {
  event.preventDefault();
}

/** Um campo com erro é validado de novo enquanto a pessoa digita, sem esperar o blur. */
export function useRevalidateOnChange<T extends FieldValues>(form: UseFormReturn<T>) {
  const { watch, trigger, getFieldState } = form;
  React.useEffect(() => {
    const subscription = watch((_values, { name, type }) => {
      if (type === "change" && name && getFieldState(name).invalid) void trigger(name);
    });
    return () => subscription.unsubscribe();
  }, [watch, trigger, getFieldState]);
}
