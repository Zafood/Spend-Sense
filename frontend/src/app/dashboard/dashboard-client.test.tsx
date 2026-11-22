import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import Dashboard from "./dashboard-client";
import { BudgetForm } from "../_components/budget-form";

const { push, refresh } = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));

const saved = {
  id: "550e8400-e29b-41d4-a716-446655440000", name: "New Car",
  targetAmount: 5000, currentAmount: 500, targetDate: "2027-12-31", reminderDays: 7,
};

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.clearAllMocks(); });

describe("authenticated budgets", () => {
  it("retrieves budgets and links to their edit pages", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [saved] } as Response);
    render(<Dashboard mode="track" />);
    expect(await screen.findByRole("heading", { name: "New Car" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Edit budget" })).toHaveAttribute("href", `/budgets/${saved.id}/edit`);
    expect(fetch).toHaveBeenCalledWith("/api/savings-goals", expect.objectContaining({ cache: "no-store" }));
  });

  it("creates a budget through the database API", async () => {
    render(<BudgetForm />);
    fireEvent.change(screen.getByLabelText("Budget name"), { target: { value: "New Car" } });
    fireEvent.change(screen.getByLabelText("Target amount (CAD)"), { target: { value: "5000" } });
    fireEvent.change(screen.getByLabelText("Target date"), { target: { value: "2027-12-31" } });
    fireEvent.click(screen.getByRole("button", { name: "Create budget" }));
    expect(await screen.findByRole("button", { name: "Create budget" })).toBeEnabled();
    expect(fetch).toHaveBeenCalledWith("/api/savings-goals", expect.objectContaining({ method: "POST" }));
    expect(push).toHaveBeenCalledWith("/budgets/track");
  });

  it("edits an existing budget and persists reminder changes", async () => {
    render(<BudgetForm budget={saved} />);
    expect(screen.getByLabelText("In-app reminder")).toHaveValue("7");
    fireEvent.change(screen.getByLabelText("Amount already saved (CAD)"), { target: { value: "700" } });
    fireEvent.change(screen.getByLabelText("In-app reminder"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByRole("button", { name: "Save changes" })).toBeEnabled();
    expect(fetch).toHaveBeenCalledWith(`/api/savings-goals/${saved.id}`, expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({ name: saved.name, targetAmount: 5000, currentAmount: 700, targetDate: saved.targetDate, reminderDays: 0 }),
    }));
  });

  it("shows an overdue reminder only if there is still money left to save", async () => {
    const overdue = { ...saved, targetDate: "2020-12-31" };
    const complete = { ...overdue, id: "complete", name: "Done", currentAmount: 5000 };
    vi.mocked(fetch).mockResolvedValueOnce({ ok: true, json: async () => [overdue, complete] } as Response);
    render(<Dashboard mode="reminders" />);
    expect(await screen.findByText("Overdue")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Done" })).not.toBeInTheDocument();
  });

  it("does not use browser localStorage for private goals", async () => {
    const spy = vi.spyOn(Storage.prototype, "setItem");
    render(<Dashboard />);
    await screen.findByText(/No budgets exist yet/);
    expect(spy).not.toHaveBeenCalled();
  });
});
