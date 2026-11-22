import Link from "next/link";
import { redirect } from "next/navigation";
import { cache, type ReactNode } from "react";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/server/prisma";

export const signedInUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, isAdmin: true },
  });
});

export async function currentUser() {
  const user = await signedInUser();
  if (!user) redirect("/login");
  return user;
}

export const links = [
  { href: "/dashboard", label: "Overview", icon: "grid" },
  { href: "/budgets/track", label: "Track budgets", icon: "chart" },
  { href: "/budgets/new", label: "Create budget", icon: "plus" },
  { href: "/transactions", label: "Transactions", icon: "arrows" },
  { href: "/reminders", label: "Reminders", icon: "bell" },
  { href: "/settings/accounts", label: "Connected accounts", icon: "person" },
];

const icons: Record<string, string> = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  chart: "M4 4v16h16 M8 15l4-5 3 2 5-6",
  plus: "M12 5v14 M5 12h14",
  arrows: "M4 8h15l-4-4 M20 16H5l4 4",
  bell: "M6 9a6 6 0 1 1 12 0v5l2 3H4l2-3z M10 21h4",
  person: "M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0 M4 21v-2a8 8 0 0 1 16 0v2",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4",
};

export function Icon({ name, size = 19 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>;
}

export function Brand() {
  return <span className="brand"><span className="brand-mark"><Icon name="chart" size={21} /></span>Spend<span>Sense</span></span>;
}

export async function Workspace({ active, children }: { active: string; children: ReactNode }) {
  const user = await currentUser();
  const navigation = user.isAdmin ? [...links, { href: "/admin", label: "Admin", icon: "shield" }] : links;
  return <div className="workspace">
    <aside className="sidebar">
      <Link href="/dashboard" aria-label="Spend Sense overview"><Brand /></Link>
      <nav aria-label="Workspace">
        {navigation.map(item => <Link key={item.href} href={item.href} aria-current={item.href === active ? "page" : undefined}>
          <Icon name={item.icon} />{item.label}
        </Link>)}
      </nav>
      <div className="profile">
        <span className="avatar" aria-hidden="true">{(user.name || user.email).slice(0, 1).toUpperCase()}</span>
        <div><strong>{user.name || user.email}</strong><span>{user.isAdmin ? "Administrator" : "Personal account"}</span></div>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/login" }); }}>
          <button className="sign-out" type="submit">Sign out</button>
        </form>
      </div>
    </aside>
    <div className="workspace-body">{children}</div>
  </div>;
}
