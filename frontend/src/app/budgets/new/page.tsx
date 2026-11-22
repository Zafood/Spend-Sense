import { BudgetForm } from "../../_components/budget-form";
import { Workspace } from "../../_components/workspace";

export default function NewBudgetPage() {
  return <Workspace active="/budgets/new"><main className="page">
    <header className="page-header"><div><h1>Create a budget</h1><p>Choose how much to save and when you want to reach your goal.</p></div></header>
    <BudgetForm />
  </main></Workspace>;
}
