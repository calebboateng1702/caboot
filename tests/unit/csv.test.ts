import { describe, expect, it } from "vitest";
import { cell } from "@/features/reports/csv";

describe("CSV cells", () => {
  it("neutralises spreadsheet formulas and escapes quotes", () => {
    expect(cell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(cell("@cmd")).toBe(`"'@cmd"`);
    expect(cell(-5)).toBe('"-5"');
  });
});
