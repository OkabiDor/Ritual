import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HabitForm } from "@/components/HabitForm";
import type { Habit } from "@/lib/habits";

const pages: Habit = {
  id: "h1", question: "Pages read?", time: "21:30", days: [1, 3, 5], answerType: "number",
  goal: { kind: "number", target: 20, direction: "atLeast" }, createdAt: 123, active: false,
};

describe("HabitForm: editing a ritual", () => {
  it("starts filled in with the ritual's current values", () => {
    render(<HabitForm initial={pages} onSubmit={() => {}} />);
    expect(screen.getByDisplayValue("Pages read?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Time 1 21:30" })).toBeInTheDocument();
    expect(screen.getByLabelText("Goal target")).toHaveValue(20);
    expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();
    const pressed = screen.getAllByRole("button", { pressed: true }).map((b) => b.textContent);
    expect(pressed).toEqual(["M", "W", "F"]);
  });

  it("saves changes but keeps the id, start date and paused state", () => {
    const onSubmit = vi.fn();
    render(<HabitForm initial={pages} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByDisplayValue("Pages read?"), { target: { value: "Pages today?" } });
    fireEvent.change(screen.getByLabelText("Goal target"), { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "Sunday" }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    const saved = onSubmit.mock.calls[0]![0] as Habit;
    expect(saved).toMatchObject({ id: "h1", createdAt: 123, active: false, question: "Pages today?", time: "21:30" });
    expect(saved.goal).toEqual({ kind: "number", target: 30, direction: "atLeast" });
    expect(saved.days).toEqual([0, 1, 3, 5]);
  });

  it("switching to Text drops the old goal", () => {
    const onSubmit = vi.fn();
    render(<HabitForm initial={pages} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByRole("combobox", { name: "Answer" }), { target: { value: "text" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    const saved = onSubmit.mock.calls[0]![0] as Habit;
    expect(saved.answerType).toBe("text");
    expect(saved.goal).toBeUndefined();
  });

  it("locks the answer type once the ritual has answers", () => {
    render(<HabitForm initial={pages} lockType onSubmit={() => {}} />);
    expect(screen.getByRole("combobox", { name: "Answer" })).toBeDisabled();
  });

  it("Cancel calls onCancel without saving", () => {
    const onSubmit = vi.fn();
    const onCancel = vi.fn();
    render(<HabitForm initial={pages} onSubmit={onSubmit} onCancel={onCancel} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe("HabitForm: new ritual", () => {
  it("creates a new ritual and clears the question", () => {
    const onSubmit = vi.fn();
    render(<HabitForm onSubmit={onSubmit} />);
    const q = screen.getByPlaceholderText(/How many pages/);
    fireEvent.change(q, { target: { value: "Meditated?" } });
    fireEvent.click(screen.getByRole("button", { name: "Schedule" }));
    const saved = onSubmit.mock.calls[0]![0] as Habit;
    expect(saved).toMatchObject({ question: "Meditated?", answerType: "yesno", active: true, goal: { kind: "yesno", want: true } });
    expect(saved.id).toBeTruthy();
    expect(q).toHaveValue("");
  });
});
