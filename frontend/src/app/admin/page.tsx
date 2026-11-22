import Link from "next/link";
import { prisma } from "@/lib/server/prisma";
import { Workspace } from "../_components/workspace";
import { requireAdmin } from "./access";

const pageSize = 30;

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdmin();
  const requested = Number((await searchParams).page);
  const total = await prisma.user.count({ where: { isAdmin: false } });
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(pages, requested)) : 1;
  const customers = await prisma.user.findMany({
    where: { isAdmin: false },
    select: { id: true, name: true, email: true, _count: { select: { savingsGoals: true, transactions: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
  return <Workspace active="/admin"><main className="page">
    <header className="page-header"><div><h1>Customers</h1><p>Read-only access to customer accounts, budgets, and transactions.</p></div></header>
    <section className="panel data-panel">
      <h2>Customer directory</h2>
      {customers.length ? <div className="table-scroll"><table><thead><tr><th scope="col">Customer</th><th scope="col">Email</th><th scope="col">Budgets</th><th scope="col">Transactions</th></tr></thead><tbody>
        {customers.map(customer => <tr key={customer.id}><td><Link href={`/admin/${customer.id}`}>{customer.name || "View customer"}</Link></td><td>{customer.email}</td><td>{customer._count.savingsGoals}</td><td>{customer._count.transactions}</td></tr>)}
      </tbody></table></div> : <p className="muted">No customer accounts yet.</p>}
      {pages > 1 && <nav className="actions" aria-label="Customer pages">
        {page > 1 && <Link className="button secondary" href={`/admin?page=${page - 1}`}>Previous</Link>}
        <span>Page {page} of {pages}</span>
        {page < pages && <Link className="button secondary" href={`/admin?page=${page + 1}`}>Next</Link>}
      </nav>}
    </section>
  </main></Workspace>;
}
