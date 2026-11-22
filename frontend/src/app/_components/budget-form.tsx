"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Budget } from "@/lib/budget";

export function BudgetForm({ budget }: { budget?: Budget }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const reminder = data.get("reminderDays");
    setError("");
    setBusy(true);
    try {
      const response = await fetch(budget ? `/api/savings-goals/${budget.id}` : "/api/savings-goals", {
        method: budget ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          targetAmount: Number(data.get("targetAmount")),
          currentAmount: Number(data.get("currentAmount")),
          targetDate: data.get("targetDate"),
          reminderDays: reminder === "" ? null : Number(reminder),
        }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(result?.error ?? "Could not save budget. Try again.");
        return;
      }
      router.push("/budgets/track");
      router.refresh();
    } catch {
      setError("Could not save budget. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="panel budget-form" onSubmit={save}>
    <fieldset disabled={busy}>
      <label className="wide">Budget name
        <input name="name" placeholder="e.g. Emergency fund" required maxLength={120} defaultValue={budget?.name} />
      </label>
      <label>Target amount (CAD)
        <input name="targetAmount" type="number" min="0.01" max="9999999999.99" step="0.01" required defaultValue={budget?.targetAmount} />
      </label>
      <label>Amount already saved (CAD)
        <input name="currentAmount" type="number" min="0" max="9999999999.99" step="0.01" required defaultValue={budget?.currentAmount ?? 0} />
      </label>
      <label>Target date
        <input name="targetDate" type="date" required defaultValue={budget?.targetDate} />
      </label>
      <label>In-app reminder
        <select name="reminderDays" defaultValue={budget?.reminderDays ?? ""} aria-describedby="reminder-help">
          <option value="">Off</option>
          <option value="0">On the target date</option>
          {Array.from({ length: 30 }, (_, index) => index + 1).map(days =>
            <option key={days} value={days}>{days} {days === 1 ? "day" : "days"} before</option>)}
        </select>
      </label>
      <p className="muted wide" id="reminder-help">Reminders appear in the app until you reach your goal or turn them off.</p>
    </fieldset>
    {error && <p className="error-notice" role="alert">{error}</p>}
    <div className="actions">
      <button type="submit" disabled={busy}>{busy ? "Saving…" : budget ? "Save changes" : "Create budget"}</button>
      <Link className="button secondary" href="/budgets/track">Cancel</Link>
    </div>
  </form>;
}
