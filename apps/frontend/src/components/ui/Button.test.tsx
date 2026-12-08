import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

afterEach(() => {
  cleanup();
});

describe("Button", () => {
  it("renders a primary button and handles clicks", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Button onClick={onClick}>Acheter</Button>);

    const button = screen.getByRole("button", { name: "Acheter" });
    await user.click(button);

    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not fire click when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button disabled onClick={onClick}>
        Acheter
      </Button>,
    );

    await user.click(screen.getByRole("button", { name: "Acheter" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});
