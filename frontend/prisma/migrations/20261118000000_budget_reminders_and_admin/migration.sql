ALTER TABLE "users" ADD COLUMN "is_admin" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "savings_goals" ADD COLUMN "reminder_days" INTEGER;
ALTER TABLE "savings_goals" ADD CONSTRAINT "savings_goals_reminder_days_range"
  CHECK ("reminder_days" BETWEEN 0 AND 30);
