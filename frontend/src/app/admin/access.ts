import "server-only";
import { notFound } from "next/navigation";
import { currentUser } from "../_components/workspace";

export async function requireAdmin() {
  if (!(await currentUser()).isAdmin) notFound();
}
