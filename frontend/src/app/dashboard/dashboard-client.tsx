"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { calculateMonthlySavings, calculateProgress, calculateRemaining, type Budget } from "@/lib/budget";
import { daysUntil, formatDate, formatMoney, localToday, reminderDue } from "@/lib/budget-display";

type Mode = "overview" | "track" | "reminders";

export default function Dashboard({ mode = "overview" }: { mode?: Mode }) {
  const [budgets, setBudgets] = useState<Budget[] | null>(null);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<Budget["id"] | null>(null);
  const [today, setToday] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    function updateDate() { setToday(localToday()); }
    updateDate();
    const timer = window.setInterval(updateDate, 60_000);
    async function load() {
      try {
        const response = await fetch("/api/savings-goals", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error();
        const goals: unknown = await response.json();
        if (!Array.isArray(goals)) throw new Error();
        setBudgets(goals);
      } catch {
        if (!controller.signal.aborted) setError("Could not load budgets. Refresh the page to try again.");
      }
    }
    void load();
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  async function remove(budget: Budget) {
    if (!window.confirm(`Delete “${budget.name}”?`)) return;
    setDeleting(budget.id);
    setError("");
    try {
      const response = await fetch(`/api/savings-goals/${budget.id}`, { method: "DELETE" });
      if (!response.ok) throw new Error();
      setBudgets(previous => previous?.filter(goal => goal.id !== budget.id) ?? null);
    } catch {
      setError("Could not delete budget. Try again.");
    } finally {
      setDeleting(null);
    }
  }

  const goals = budgets ?? [];
  const reminders = goals.filter(goal => goal.reminderDays != null && calculateRemaining(goal) > 0)
    .sort((a, b) => daysUntil(a.targetDate, b.targetDate) - ((a.reminderDays ?? 0) - (b.reminderDays ?? 0)));
  const due = today ? reminders.filter(goal => reminderDue(goal, today)) : [];
  const totals = goals.reduce((sum, goal) => ({
    saved: sum.saved + goal.currentAmount,
    remaining: sum.remaining + calculateRemaining(goal),
    active: sum.active + Number(calculateRemaining(goal) > 0),
  }), { saved: 0, remaining: 0, active: 0 });
  const firstGoals = mode === "overview" ? goals.slice(0, 3) : goals;
  const title = { overview: "Overview", track: "Track budgets", reminders: "Budget reminders" }[mode];
  const description = {
    overview: "See how your savings are adding up.",
    track: "Review your progress and update your savings as you go.",
    reminders: "Keep upcoming and overdue savings goals in view.",
  }[mode];

  return <main className="page">
    <header className="page-header">
      <div><h1>{title}</h1><p>{description}</p></div>
      <Link className="button" href="/budgets/new"><span aria-hidden="true">＋</span> New budget</Link>
    </header>
    {error && <p className="error-notice" role="alert">{error}</p>}
    {!budgets && !error && <p className="panel" role="status">Loading budgets…</p>}
    {budgets && mode === "overview" && <>
      <section className="overview-hero" aria-label="Savings overview">
        <div><p>Total saved <span className="currency">CAD</span></p><strong>{formatMoney(totals.saved)}</strong>
          <Link href="/budgets/track">Track your budgets <span aria-hidden="true">→</span></Link></div>
        <div className="hero-orbit" aria-hidden="true"><span><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19 19 5M8 5h11v11" /></svg></span></div>
      </section>
      <div className="summary-grid">
        <div className="panel stat"><span>Active budgets</span><strong>{totals.active}</strong></div>
        <div className="panel stat"><span>Left to save</span><strong>{formatMoney(totals.remaining)}</strong></div>
        <Link className="panel stat reminder-stat" href="/reminders"><span>Reminders due <span aria-hidden="true">→</span></span><strong>{due.length}</strong></Link>
      </div>
      {due.length > 0 && <Link href="/reminders" className="reminder-banner">
        {due.length === 1 ? `Reminder due for ${due[0].name}` : `${due.length} budget reminders need your attention`} <span aria-hidden="true">→</span>
      </Link>}
    </>}
    {budgets && mode === "reminders" && <section className="panel reminder-list">
      <h2>Scheduled reminders</h2>
      {reminders.length === 0 && <p className="muted">No reminders are scheduled for active budgets. Choose a reminder when creating or editing a budget.</p>}
      {today && reminders.map(goal => {
        const isDue = reminderDue(goal, today);
        const overdue = goal.targetDate < today;
        const start = new Date(Date.parse(goal.targetDate) - (goal.reminderDays ?? 0) * 86_400_000).toISOString();
        return <div className="reminder-row" key={goal.id}>
          <div><h3>{goal.name}</h3><p>Target {formatDate(goal.targetDate)} · {formatMoney(calculateRemaining(goal))} left</p></div>
          <span className={overdue ? "pill overdue" : "pill"}>{overdue ? "Overdue" : isDue ? "Due now" : `Starts ${formatDate(start)}`}</span>
          <Link className="button secondary" href={`/budgets/${goal.id}/edit`}>Edit reminder</Link>
        </div>;
      })}
    </section>}
    {budgets && mode !== "reminders" && <section className="goals-section">
      <div className="section-heading"><h2>Your budgets</h2>{mode === "overview" && <Link href="/budgets/track">View all <span aria-hidden="true">→</span></Link>}</div>
      {goals.length === 0 ? <div className="panel empty-state"><span aria-hidden="true">◎</span><h3>Ready to start saving?</h3><p>No budgets exist yet. Set a savings goal to start tracking your progress.</p><Link className="button" href="/budgets/new">Create your first budget</Link></div> :
        <div className="goal-grid">{firstGoals.map(goal => {
          const progress = calculateProgress(goal);
          const remaining = calculateRemaining(goal);
          const overdue = today && goal.targetDate < today && remaining > 0;
          return <article className="panel goal-card" key={goal.id}>
            <div className="goal-heading"><h3>{goal.name}</h3><span className={overdue ? "pill overdue" : "pill"}>{remaining === 0 ? "Reached" : overdue ? "Overdue" : formatDate(goal.targetDate)}</span></div>
            <p className="goal-money"><strong>{formatMoney(goal.currentAmount)}</strong> <span>of {formatMoney(goal.targetAmount)}</span></p>
            <progress aria-label={`${goal.name} savings progress`} max={100} value={progress} />
            <div className="progress-caption"><span>{Math.round(progress)}% saved</span><span>{formatMoney(remaining)} left</span></div>
            {mode === "track" && today && remaining > 0 && !overdue && <p className="goal-plan">{formatMoney(calculateMonthlySavings(goal, today))} / month to reach target</p>}
            <div className="actions">
              <Link className="button secondary" href={`/budgets/${goal.id}/edit`}>Edit budget</Link>
              {mode === "track" && <button className="danger" disabled={deleting !== null} type="button" onClick={() => remove(goal)}>{deleting === goal.id ? "Deleting…" : "Delete"}</button>}
            </div>
          </article>;
        })}</div>}
    </section>}
  </main>;
}
