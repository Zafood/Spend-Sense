import { AuthShell } from "../_components/auth-shell";
import { redirect } from "next/navigation";
import { signedInUser } from "@/app/_components/workspace";
import { RegisterForm } from "./register-form";
export default async function RegisterPage() {
  if (await signedInUser()) redirect("/dashboard");
  return <AuthShell><RegisterForm /></AuthShell>;
}
