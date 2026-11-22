import "server-only";
import { prisma } from "./prisma";
import { parseNewSavingsGoal } from "../savings-goal-input";

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function serialize(goal: {
  id: string;
  name: string;
  targetAmount: { toString(): string };
  currentAmount: { toString(): string };
  targetDate: Date;
  reminderDays: number | null;
}) {
  return {
    id: goal.id,
    name: goal.name,
    targetAmount: Number(goal.targetAmount.toString()),
    currentAmount: Number(goal.currentAmount.toString()),
    targetDate: formatDate(goal.targetDate),
    reminderDays: goal.reminderDays,
  };
}

export async function listSavingsGoals(userId: string) {
  const goals = await prisma.savingsGoal.findMany({
    where: { userId }, orderBy: { createdAt: "asc" },
  });
  return goals.map(serialize);
}


export async function createSavingsGoal(userId: string, raw: unknown) {
  const parsed = parseNewSavingsGoal(raw);
  if ("error" in parsed) return parsed;
  const goal = await prisma.savingsGoal.create({ data: { ...parsed.value, userId } });
  return { value: serialize(goal) } as const;
}

export async function deleteSavingsGoal(userId: string, id: string) {
  const result = await prisma.savingsGoal.deleteMany({ where: { id, userId } });
  return result.count > 0;
}

export const savingsGoalIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getSavingsGoal(userId: string, id: string) {
  if (!savingsGoalIdPattern.test(id)) return null;
  const goal = await prisma.savingsGoal.findFirst({ where: { id, userId } });
  return goal ? serialize(goal) : null;
}

export async function updateSavingsGoal(userId: string, id: string, raw: unknown) {
  const existing = await getSavingsGoal(userId, id);
  if (!existing) return null;
  const parsed = parseNewSavingsGoal(raw, undefined, existing.targetDate);
  if ("error" in parsed) return parsed;
  const [goal] = await prisma.savingsGoal.updateManyAndReturn({
    where: { id, userId, targetDate: new Date(existing.targetDate) },
    data: parsed.value,
  });
  return goal ? { value: serialize(goal) } as const : null;
}
