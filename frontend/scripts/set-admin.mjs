import { PrismaClient } from "@prisma/client";

const [action, email] = process.argv.slice(2);
if (!["grant", "revoke"].includes(action) || !email) {
  console.error("Usage: npm run admin -- grant|revoke email@example.com");
  process.exit(1);
}

const prisma = new PrismaClient();
try {
  const { count } = await prisma.user.updateMany({
    where: { email: email.trim().toLowerCase() },
    data: { isAdmin: action === "grant" },
  });
  if (!count) throw new Error("No matching account. Register it first.");
  console.log(action === "grant" ? "Admin access granted." : "Admin access revoked.");
} catch (error) {
  console.error(error instanceof Error ? error.message : "Could not update admin access.");
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
