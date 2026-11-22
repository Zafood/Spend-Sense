import { NextRequest, NextResponse } from "next/server";
import { requireUserId } from "@/lib/server/auth-user";
import { deleteSavingsGoal, savingsGoalIdPattern, updateSavingsGoal } from "@/lib/server/savings-goals";

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const { id } = await context.params;
  if (!savingsGoalIdPattern.test(id)) {
    return NextResponse.json({ error: "Invalid savings goal ID." }, { status: 400 });
  }
  try {
    return (await deleteSavingsGoal(userId, id))
      ? new NextResponse(null, { status: 204 })
      : NextResponse.json({ error: "Savings goal not found." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Could not delete savings goal." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const { id } = await context.params;
  if (!savingsGoalIdPattern.test(id)) {
    return NextResponse.json({ error: "Invalid savings goal ID." }, { status: 400 });
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ error: "Expected JSON." }, { status: 415 });
  }
  const input = await request.json().catch(() => null);
  try {
    const result = await updateSavingsGoal(userId, id, input);
    if (!result) return NextResponse.json({ error: "Budget unavailable. Refresh and try again." }, { status: 404 });
    if ("error" in result) return NextResponse.json(result, { status: 400 });
    return NextResponse.json(result.value, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not update budget." }, { status: 500 });
  }
}
