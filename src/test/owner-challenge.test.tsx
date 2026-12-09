import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OwnerBreachChallenge } from "@/avatar/OwnerBreachChallenge";
import { OWNER_CHALLENGE_QUESTION } from "@/avatar/ownerChallenge";

/**
 * The spoken challenge's panel: the question stands, the
 * answer is carried to the core for judging, and the verdict
 * is spoken back in words. The panel itself judges nothing.
 */

const mocks = vi.hoisted(() => ({
  answer: vi.fn(),
}));

vi.mock("@/avatar/ownerChallenge.server", () => ({
  answerOwnerChallengeFn: mocks.answer,
}));

afterEach(() => {
  vi.clearAllMocks();
});

function renderChallenge(onStoodDown = () => undefined) {
  return render(
    <OwnerBreachChallenge
      accessToken="token"
      challengeId="challenge-test-1"
      question={OWNER_CHALLENGE_QUESTION}
      resurfaced={false}
      onStoodDown={onStoodDown}
    />,
  );
}

describe("Ma'at's challenge panel", () => {
  it("stands with her question and an answer field", () => {
    renderChallenge();
    expect(screen.getByTestId("owner-challenge")).toBeTruthy();
    expect(screen.getByText(OWNER_CHALLENGE_QUESTION)).toBeTruthy();
    expect(screen.getByLabelText("Your answer")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hear her question" })).toBeTruthy();
  });

  it("a wrong answer keeps the alarm standing, in words", async () => {
    mocks.answer.mockResolvedValue({
      authorized: true,
      available: true,
      found: true,
      correct: false,
      status: "flagged",
    });
    renderChallenge();
    fireEvent.change(screen.getByLabelText("Your answer"), {
      target: { value: "some guess" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Answer" }).closest("form")!);
    await waitFor(() => {
      expect(screen.getByText(/The alarm stands/)).toBeTruthy();
    });
    expect(mocks.answer).toHaveBeenCalledWith({
      data: { accessToken: "token", challengeId: "challenge-test-1", answer: "some guess" },
    });
  });

  it("the keys stand the session down and the panel steps aside", async () => {
    mocks.answer.mockResolvedValue({
      authorized: true,
      available: true,
      found: true,
      correct: true,
      status: "stood-down",
    });
    const onStoodDown = vi.fn();
    renderChallenge(onStoodDown);
    fireEvent.change(screen.getByLabelText("Your answer"), {
      target: { value: "the keys, spoken" },
    });
    fireEvent.submit(screen.getByRole("button", { name: "Answer" }).closest("form")!);
    await waitFor(() => {
      expect(screen.getByText(/alarm stands down/)).toBeTruthy();
    });
    await waitFor(() => expect(onStoodDown).toHaveBeenCalled(), { timeout: 3000 });
  });
});
