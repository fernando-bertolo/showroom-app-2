"use client";

import * as React from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { useForm, type Path } from "react-hook-form";

import { Field } from "@/components/form/Field";
import { keepFieldFocus, useRevalidateOnChange } from "@/components/form/stepForm";
import { singleFlight } from "@/components/form/singleFlight";
import { IconBadge } from "@/design-system/patterns/IconBadge";
import { Button } from "@/design-system/primitives/button";
import { Card } from "@/design-system/primitives/card";
import { Input } from "@/design-system/primitives/input";
import { waHref } from "@/lib/format";
import { NEXT_STEP_LABEL, NEXT_STEP_VALUE, SELL_INTRO, sellSuccess } from "@/lib/requestCopy";
import { cn } from "@/lib/utils";
import {
  SELL_STEP_FIELDS,
  sellFormSchema,
  type SellFormValues,
  type SellOfferPayload,
} from "@/types/sell";

const TOTAL = 4;

const STEP_TITLES = ["Sobre seu veículo", "Versão e uso", "Condições gerais", "Seu contato"];

const ESTADO_LABELS: Record<string, string> = {
  excelente: "Excelente",
  bom: "Bom",
  regular: "Regular",
  ruim: "Precisa de reparos",
};

const DOC_LABELS: Record<string, string> = {
  sim: "em dia",
  parcial: "em parte",
  nao: "com pendências",
};

function StepIndicator({ step }: { step: number }) {
  return (
    <ol className="mb-6 flex items-center gap-2">
      {STEP_TITLES.map((title, idx) => {
        const n = idx + 1;
        const done = step > n;
        const current = step === n;
        return (
          <li key={title} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                done && "border-primary bg-primary text-primary-foreground",
                current && "border-primary text-primary-ink",
                !done && !current && "border-border text-muted-foreground",
              )}
            >
              {done ? <Check className="size-3.5" /> : n}
            </span>
            <span
              className={cn(
                "hidden text-xs font-medium md:block",
                current ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {title}
            </span>
            {n < TOTAL && <span className="ml-1 hidden h-px flex-1 bg-border sm:block" />}
          </li>
        );
      })}
    </ol>
  );
}

interface PillOption {
  value: string;
  label: string;
}

function PillRadio({
  label,
  hint,
  options,
  value,
  error,
  onChange,
}: {
  label: string;
  hint?: string;
  options: PillOption[];
  value?: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              onMouseDown={keepFieldFocus}
              onClick={() => onChange(o.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                on ? "border-primary bg-primary/10 text-primary-ink" : "border-border hover:bg-accent",
              )}
            >
              {on && <Check className="size-3.5" />}
              {o.label}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}

/** Monta o body do POST /showroom/{slug}/sell-offers a partir do wizard. */
export function toPayload(values: SellFormValues): SellOfferPayload {
  const notes = [
    `Câmbio: ${values.cambio}`,
    `Estado geral: ${ESTADO_LABELS[values.estado] ?? values.estado}`,
    `Único dono: ${values.unicoDono === "sim" ? "sim" : "não"}`,
    `Documentação: ${DOC_LABELS[values.docOk] ?? values.docOk}`,
    `Cidade: ${values.cidade}`,
  ].join(" · ");

  const mileage = Number(values.km.replace(/\D/g, ""));
  const askingPrice = values.precoDesejado
    ? Number(values.precoDesejado.replace(/\D/g, ""))
    : undefined;

  return {
    customerName: values.nome,
    customerPhone: values.telefone,
    customerEmail: values.email || undefined,
    brand: values.marca,
    model: values.modelo,
    version: values.versao,
    modelYear: Number(values.ano),
    mileage: Number.isFinite(mileage) ? mileage : undefined,
    askingPrice: askingPrice && askingPrice > 0 ? askingPrice : undefined,
    notes,
    website: values.website ?? "",
  };
}

export function SellCarForm({ whatsapp }: { whatsapp: string | null }) {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [protocol, setProtocol] = React.useState<string | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [once] = React.useState(singleFlight);

  const form = useForm<SellFormValues>({
    resolver: zodResolver(sellFormSchema),
    mode: "onTouched",
    defaultValues: {
      marca: "",
      modelo: "",
      ano: "",
      versao: "",
      km: "",
      precoDesejado: "",
      nome: "",
      telefone: "",
      email: "",
      cidade: "",
      website: "",
    },
  });

  const {
    register,
    handleSubmit,
    trigger,
    setValue,
    watch,
    getValues,
    formState: { errors, isSubmitting },
  } = form;
  useRevalidateOnChange(form);

  const onSubmit = async (values: SellFormValues) => {
    setSubmitError(null);
    try {
      const res = await fetch("/api/sell-offers", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(toPayload(values)),
      });
      if (!res.ok) throw new Error(`Falha ao enviar (${res.status})`);
      const data = (await res.json()) as { protocol: string };
      setProtocol(data.protocol);
      window.scrollTo(0, 0);
    } catch {
      setSubmitError("Não foi possível enviar agora. Tente novamente em instantes.");
    }
  };

  const next = async () => {
    const fields = SELL_STEP_FIELDS[step - 1] as Path<SellFormValues>[];
    const valid = await trigger(fields);
    if (!valid) return;
    if (step < TOTAL) {
      setStep((s) => s + 1);
    } else {
      await handleSubmit(onSubmit)();
    }
  };

  // O segundo clique de um duplo clique cairia no botão do passo seguinte (ou no de enviar).
  const handleNext = (event: React.MouseEvent) => {
    if (event.detail <= 1) void once(next);
  };

  const prev = () => {
    if (step === 1) router.push("/estoque");
    else setStep((s) => s - 1);
  };

  // Tela de confirmação
  if (protocol) {
    const { marca, modelo, ano } = getValues();
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <Card className="items-center gap-0 p-9 text-center">
          <IconBadge variant="status-available" size="lg">
            <Check />
          </IconBadge>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">Recebemos sua solicitação</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {sellSuccess(marca, modelo, ano)}
          </p>

          <div className="mt-6 flex w-full justify-around gap-4 rounded-md bg-muted px-5 py-4 text-sm">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                Protocolo
              </div>
              <div className="num mt-0.5 font-bold">#{protocol}</div>
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                {NEXT_STEP_LABEL}
              </div>
              <div className="mt-0.5 font-bold">{NEXT_STEP_VALUE}</div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="outline" asChild>
              <Link href="/estoque">Ir para o estoque</Link>
            </Button>
            {whatsapp && (
              <Button asChild>
                <a href={waHref(whatsapp)} target="_blank" rel="noreferrer">
                  <MessageCircle /> Falar agora
                </a>
              </Button>
            )}
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <nav
        aria-label="Navegação"
        className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link href="/estoque" className="transition-colors hover:text-foreground">
          Estoque
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">Venda seu carro</span>
      </nav>

      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Venda seu carro com a gente
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {SELL_INTRO}
        </p>
      </header>

      <StepIndicator step={step} />

      <Card className="p-6 sm:p-7">
        <div className="flex flex-col gap-5">
          {/* Honeypot anti-spam: invisível para humanos. */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
            {...register("website")}
          />

          {step === 1 && (
            <>
              <Field label="Marca" htmlFor="sf-marca" error={errors.marca?.message}>
                <Input id="sf-marca" placeholder="Ex.: Honda" {...register("marca")} />
              </Field>
              <Field label="Modelo" htmlFor="sf-modelo" error={errors.modelo?.message}>
                <Input id="sf-modelo" placeholder="Ex.: Civic" {...register("modelo")} />
              </Field>
              <Field label="Ano modelo" htmlFor="sf-ano" error={errors.ano?.message}>
                <Input
                  id="sf-ano"
                  inputMode="numeric"
                  placeholder="Ex.: 2022"
                  className="num"
                  {...register("ano", {
                    onChange: (e) => {
                      e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4);
                    },
                  })}
                />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Versão / acabamento" htmlFor="sf-versao" error={errors.versao?.message}>
                <Input id="sf-versao" placeholder="Ex.: EXL 2.0 Flex" {...register("versao")} />
              </Field>
              <Field label="Quilometragem aproximada" htmlFor="sf-km" error={errors.km?.message}>
                <Input
                  id="sf-km"
                  inputMode="numeric"
                  placeholder="Ex.: 35000"
                  className="num"
                  {...register("km", {
                    onChange: (e) => {
                      e.target.value = e.target.value.replace(/\D/g, "");
                    },
                  })}
                />
              </Field>
              <PillRadio
                label="Câmbio"
                value={watch("cambio")}
                error={errors.cambio?.message}
                onChange={(v) =>
                  setValue("cambio", v as SellFormValues["cambio"], { shouldValidate: true })
                }
                options={[
                  { value: "Manual", label: "Manual" },
                  { value: "Automático", label: "Automático" },
                  { value: "CVT", label: "CVT" },
                  { value: "Automatizado", label: "Automatizado" },
                ]}
              />
            </>
          )}

          {step === 3 && (
            <>
              <PillRadio
                label="Estado geral"
                hint="Como você descreveria a aparência e a mecânica?"
                value={watch("estado")}
                error={errors.estado?.message}
                onChange={(v) =>
                  setValue("estado", v as SellFormValues["estado"], { shouldValidate: true })
                }
                options={[
                  { value: "excelente", label: "Excelente" },
                  { value: "bom", label: "Bom" },
                  { value: "regular", label: "Regular" },
                  { value: "ruim", label: "Precisa de reparos" },
                ]}
              />
              <PillRadio
                label="É único dono?"
                value={watch("unicoDono")}
                error={errors.unicoDono?.message}
                onChange={(v) =>
                  setValue("unicoDono", v as SellFormValues["unicoDono"], { shouldValidate: true })
                }
                options={[
                  { value: "sim", label: "Sim" },
                  { value: "nao", label: "Não" },
                ]}
              />
              <PillRadio
                label="Documentação em dia?"
                hint="IPVA, multas e licenciamento sem pendências"
                value={watch("docOk")}
                error={errors.docOk?.message}
                onChange={(v) =>
                  setValue("docOk", v as SellFormValues["docOk"], { shouldValidate: true })
                }
                options={[
                  { value: "sim", label: "Sim" },
                  { value: "parcial", label: "Em parte" },
                  { value: "nao", label: "Não" },
                ]}
              />
              <Field
                label="Quanto você espera pelo veículo?"
                htmlFor="sf-preco"
                optional
                error={errors.precoDesejado?.message}
              >
                <Input
                  id="sf-preco"
                  inputMode="numeric"
                  placeholder="Ex.: 85000"
                  className="num"
                  {...register("precoDesejado", {
                    onChange: (e) => {
                      e.target.value = e.target.value.replace(/\D/g, "");
                    },
                  })}
                />
              </Field>
            </>
          )}

          {step === 4 && (
            <>
              <Field label="Seu nome" htmlFor="sf-nome" error={errors.nome?.message}>
                <Input id="sf-nome" placeholder="Como devemos te chamar?" {...register("nome")} />
              </Field>
              <Field label="Telefone (WhatsApp)" htmlFor="sf-tel" error={errors.telefone?.message}>
                <Input
                  id="sf-tel"
                  inputMode="tel"
                  placeholder="(11) 99999-9999"
                  {...register("telefone")}
                />
              </Field>
              <Field label="E-mail" htmlFor="sf-mail" optional error={errors.email?.message}>
                <Input
                  id="sf-mail"
                  type="email"
                  placeholder="seuemail@email.com"
                  {...register("email")}
                />
              </Field>
              <Field label="Cidade" htmlFor="sf-cidade" error={errors.cidade?.message}>
                <Input id="sf-cidade" placeholder="Onde está o veículo?" {...register("cidade")} />
              </Field>
            </>
          )}

          {submitError && <p className="text-xs text-destructive">{submitError}</p>}
        </div>
      </Card>

      <div className="mt-5 flex items-center justify-between">
        <Button variant="ghost" onMouseDown={keepFieldFocus} onClick={prev}>
          <ChevronLeft />
          {step === 1 ? "Cancelar" : "Voltar"}
        </Button>
        <span className="num text-xs text-muted-foreground">
          Passo {step} de {TOTAL}
        </span>
        <Button onMouseDown={keepFieldFocus} onClick={handleNext} disabled={isSubmitting}>
          {step === TOTAL ? (isSubmitting ? "Enviando..." : "Enviar solicitação") : "Continuar"}
          {step !== TOTAL && <ChevronRight />}
        </Button>
      </div>
    </main>
  );
}
