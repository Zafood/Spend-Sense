import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, formatMoney } from "@/lib/budget-display";
import { prisma } from "@/lib/server/prisma";
import { listSavingsGoals, savingsGoalIdPattern } from "@/lib/server/savings-goals";
import { Workspace } from "../../_components/workspace";
import { requireAdmin } from "../access";

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!savingsGoalIdPattern.test(id)) notFound();
  const customer = await prisma.user.findUnique({
    where: { id, isAdmin: false }, select: { name: true, email: true },
  });
  if (!customer) notFound();
  const [goals, transactions] = await Promise.all([
    listSavingsGoals(id),
    prisma.transaction.findMany({
      where: { userId: id },
      orderBy: [{ occurredOn: "desc" }, { id: "asc" }],
      take: 50,
      select: { id: true, occurredOn: true, kind: true, category: true, amount: true },
    }),
  ]);
  return <Workspace active="/admin"><main className="page">
    <Link href="/admin" className="back-link">← All customers</Link>
    <header className="page-header"><div><h1>{customer.name || "Customer account"}</h1><p>{customer.email}</p></div></header>
    <section className="panel data-panel"><h2>Budgets</h2>
      {goals.length ? <div className="table-scroll"><table><thead><tr><th scope="col">Budget</th><th scope="col">Target</th><th scope="col">Saved</th><th scope="col">Target date</th></tr></thead><tbody>
        {goals.map(goal => <tr key={goal.id}><td>{goal.name}</td><td>{formatMoney(goal.targetAmount)}</td><td>{formatMoney(goal.currentAmount)}</td><td>{formatDate(goal.targetDate)}</td></tr>)}
      </tbody></table></div> : <p className="muted">No budgets.</p>}
    </section>
    <section className="panel data-panel"><h2>Recent transactions</h2>
      {transactions.length ? <><p className="muted">Up to 50 most recent transactions.</p><div className="table-scroll"><table><thead><tr><th scope="col">Date</th><th scope="col">Type</th><th scope="col">Category</th><th scope="col">Amount</th></tr></thead><tbody>
        {transactions.map(item => <tr key={item.id}><td>{formatDate(item.occurredOn.toISOString())}</td><td>{item.kind === "INCOME" ? "Income" : "Expense"}</td><td>{item.category}</td><td>{formatMoney(Number(item.amount))}</td></tr>)}
      </tbody></table></div></> : <p className="muted">No transactions.</p>}
    </section>
  </main></Workspace>;
}
