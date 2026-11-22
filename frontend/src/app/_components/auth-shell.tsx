import type { ReactNode } from "react";
import { Brand } from "./workspace";

export function AuthShell({ children }: { children: ReactNode }) {
  return <div className="auth-page">
    <div className="auth-banner"><Brand /><h2>Track spending. <span>Save toward your goals.</span></h2></div>
    <div className="auth-content">{children}</div>
  </div>;
}
