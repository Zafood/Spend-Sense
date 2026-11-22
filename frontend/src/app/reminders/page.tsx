import Dashboard from "../dashboard/dashboard-client";
import { Workspace } from "../_components/workspace";

export default function RemindersPage() {
  return <Workspace active="/reminders"><Dashboard mode="reminders" /></Workspace>;
}
