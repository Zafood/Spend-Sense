import { notFound } from "next/navigation";
import { getSavingsGoal } from "@/lib/server/savings-goals";
import { BudgetForm } from "../../../_components/budget-form";
import { currentUser, Workspace } from "../../../_components/workspace";

export default async function EditBudgetPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  const budget = await getSavingsGoal(user.id, (await params).id);
  if (!budget) notFound();

  return <Workspace active="/budgets/track"><main className="page">
    <header className="page-header"><div><h1>Edit budget</h1><p>Update the savings progress, target date, or reminder for {budget.name}.</p></div></header>
    <BudgetForm budget={budget} />
  </main></Workspace>;
}
