import { redirect } from "next/navigation";
import { signedInUser } from "@/app/_components/workspace";
export default async function Index() {
  redirect(await signedInUser() ? "/dashboard" : "/login");
}
