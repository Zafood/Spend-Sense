import Dashboard from "./dashboard-client";
import { Workspace } from "../_components/workspace";

export default function DashboardPage() {
  return <Workspace active="/dashboard"><Dashboard /></Workspace>;
}
