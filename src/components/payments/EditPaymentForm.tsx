"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { formatCurrencyDefault, parseAmountToCents } from "@/lib/utils/currency";
import type { Payment } from "@/types";

export interface EditPaymentFormValues {
  amount: number;
  date: string;
  note: string;
}

interface EditPaymentFormProps {
  payment: Payment;
  loading?: boolean;
  error?: string;
  onSubmit: (values: EditPaymentFormValues) => void;
  onCancel: () => void;
}

export function EditPaymentForm({ payment, loading = false, error = "", onSubmit, onCancel }: EditPaymentFormProps) {
  const [amount, setAmount] = useState((payment.amount / 100).toFixed(2));
  const [date, setDate] = useState(() => {
    const date = payment.date;
    if (date && typeof date.toDate === "function") {
      const d = date.toDate();
      const offset = d.getTimezoneOffset() * 60000;
      return new Date(d.getTime() - offset).toISOString().slice(0, 10);
    }
    return "";
  });
  const [note, setNote] = useState(payment.note || "");
  const [validationError, setValidationError] = useState("");
  const submitLock = useRef(false);

  useEffect(() => {
    if (!loading) submitLock.current = false;
  }, [loading]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || submitLock.current) return;
    setValidationError("");

    const amountCents = parseAmountToCents(amount);
    if (!amountCents) {
      setValidationError("Ingresa un monto válido mayor a cero.");
      return;
    }
    if (!date) {
      setValidationError("Selecciona la fecha del pago.");
      return;
    }

    submitLock.current = true;
    onSubmit({ amount: amountCents, date, note });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-zinc-500">Monto actual</span>
          <span className="font-semibold">{formatCurrencyDefault(payment.amount)}</span>
        </div>
        {payment.debtLabel && (
          <div className="mt-1 flex justify-between">
            <span className="text-zinc-500">Deuda</span>
            <span>{payment.debtLabel}</span>
          </div>
        )}
      </div>

      <div>
        <label htmlFor="edit-payment-amount" className="mb-1 block text-sm font-medium">Monto</label>
        <input
          id="edit-payment-amount"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className="w-full rounded-2xl border border-white/10 bg-black/60 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/70 focus:ring-4 focus:ring-emerald-400/10"
          placeholder="250.00"
          required
        />
      </div>
      <div>
        <label htmlFor="edit-payment-date" className="mb-1 block text-sm font-medium">Fecha del pago</label>
        <input
          id="edit-payment-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="w-full rounded-2xl border border-white/10 bg-black/60 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/70 focus:ring-4 focus:ring-emerald-400/10"
          required
        />
      </div>
      <div>
        <label htmlFor="edit-payment-note" className="mb-1 block text-sm font-medium">Nota</label>
        <textarea
          id="edit-payment-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          className="w-full rounded-2xl border border-white/10 bg-black/60 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-emerald-400/70 focus:ring-4 focus:ring-emerald-400/10"
          placeholder="Opcional"
        />
      </div>

      {(validationError || error) && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {validationError || error}
        </p>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-2xl border border-white/10 px-4 py-3.5 text-sm font-semibold text-zinc-300 transition hover:border-white/20 hover:text-white"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-2xl bg-emerald-400 px-4 py-3.5 text-sm font-bold text-black transition hover:bg-emerald-300 disabled:opacity-60"
        >
          {loading ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
