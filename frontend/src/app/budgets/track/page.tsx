import Dashboard from "../../dashboard/dashboard-client";
import { Workspace } from "../../_components/workspace";

export default function TrackBudgetsPage() {
  return <Workspace active="/budgets/track"><Dashboard mode="track" /></Workspace>;
}
