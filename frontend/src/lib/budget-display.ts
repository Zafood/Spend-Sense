import { calculateRemaining, type Budget } from "./budget";

export function localToday(): string {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

const money = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
export const formatMoney = (amount: number) => money.format(amount);
const date = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
export const formatDate = (value: string) => date.format(new Date(value));

export function daysUntil(target: string, today: string) {
  return (Date.parse(target) - Date.parse(today)) / 86_400_000;
}

export function reminderDue(budget: Budget, today: string) {
  return budget.reminderDays != null && calculateRemaining(budget) > 0 &&
    daysUntil(budget.targetDate, today) <= budget.reminderDays;
}
