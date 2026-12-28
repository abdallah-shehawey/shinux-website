import { describe, it, expect } from "vitest";
import { ilikePattern } from "../src/lib/postgrest";

describe("ilikePattern", () => {
  it("matches anywhere by default, or from the start", () => {
    expect(ilikePattern("grub")).toBe('"%grub%"');
    expect(ilikePattern("grub", { prefix: true })).toBe('"grub%"');
  });

  it("keeps filter syntax inside the quotes", () => {
    expect(ilikePattern("fork(), exec()")).toBe('"%fork(), exec()%"');
  });

  it("treats LIKE wildcards as ordinary characters", () => {
    // Escaped once for LIKE, and that backslash once more for PostgREST.
    expect(ilikePattern("update_every")).toBe('"%update\\\\_every%"');
    expect(ilikePattern("100%")).toBe('"%100\\\\%%"');
  });

  it("cannot be closed early by a quote or a trailing backslash", () => {
    expect(ilikePattern('a"b')).toBe('"%a\\"b%"');
    expect(ilikePattern("C:\\")).toBe('"%C:\\\\\\\\%"');
  });
});
