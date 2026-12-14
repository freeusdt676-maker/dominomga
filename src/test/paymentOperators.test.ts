import { describe, expect, it } from "vitest";
import { initialPaymentOperatorBlocks, isPaymentOperatorBlocked } from "@/lib/paymentOperators";

describe("payment operator availability", () => {
  it("blocks only Airtel when the administrator stops Airtel", () => {
    const blocks = { ...initialPaymentOperatorBlocks, airtel: true };
    expect(isPaymentOperatorBlocked(blocks, "airtel")).toBe(true);
    expect(isPaymentOperatorBlocked(blocks, "mvola")).toBe(false);
    expect(isPaymentOperatorBlocked(blocks, "orange")).toBe(false);
  });

  it("blocks only MVola when the administrator stops MVola", () => {
    const blocks = { ...initialPaymentOperatorBlocks, mvola: true };
    expect(isPaymentOperatorBlocked(blocks, "mvola")).toBe(true);
    expect(isPaymentOperatorBlocked(blocks, "airtel")).toBe(false);
    expect(isPaymentOperatorBlocked(blocks, "orange")).toBe(false);
  });

  it("blocks only Orange Money when the administrator stops Orange Money", () => {
    const blocks = { ...initialPaymentOperatorBlocks, orange: true };
    expect(isPaymentOperatorBlocked(blocks, "orange")).toBe(true);
    expect(isPaymentOperatorBlocked(blocks, "mvola")).toBe(false);
    expect(isPaymentOperatorBlocked(blocks, "airtel")).toBe(false);
  });
});
