import { AuthShell } from "../_components/auth-shell";
import { redirect } from "next/navigation";
import { signedInUser } from "@/app/_components/workspace";
import { LoginForm } from "./login-form";
export default async function LoginPage() {
  if (await signedInUser()) redirect("/dashboard");
  return <AuthShell><LoginForm /></AuthShell>;
}
