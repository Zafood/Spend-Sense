import { Workspace } from "../_components/workspace";
import TransactionsClient from "./transactions-client";

export default function TransactionsPage() {
  return <Workspace active="/transactions"><main className="page">
    <header className="page-header"><div><h1>Transactions</h1><p>Review your income and expenses in CAD.</p></div></header>
    <TransactionsClient />
  </main></Workspace>;
}
