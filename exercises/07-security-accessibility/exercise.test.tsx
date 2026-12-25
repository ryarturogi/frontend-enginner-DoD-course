import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmailField, safeReturnPath } from "#work/07-security-accessibility";

describe("EmailField", () => {
  it("has a name and a hint that a screen reader can find", () => {
    render(<EmailField />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAccessibleDescription("We only use it for the receipt");
    expect(input).toBeValid();
  });

  it("helps the browser fill it in and show the right keyboard", () => {
    render(<EmailField />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("autocomplete", "email");
  });

  it("is marked as wrong, and says why, after a failed submit", () => {
    render(<EmailField error="Enter your email" />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription(/receipt.*Enter your email/);
  });
});

describe("safeReturnPath", () => {
  it.each(["/cart", "/orders/1?from=mail#items"])("keeps %s", (path) => {
    expect(safeReturnPath(path)).toBe(path);
  });

  it.each([
    null,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "javascript:alert(1)",
    "cart",
  ])("sends %j to the start page", (next) => {
    expect(safeReturnPath(next)).toBe("/");
  });
});
