import { describe, expect, it } from "vitest";
import {
  breakevenDetentionShare,
  computeUnitEconomics,
  computeValueModel,
  DEFAULT_VALUE_MODEL,
  qualifyProspect,
} from "./valueModel.js";

describe("computeValueModel — base case reproduces the workbook", () => {
  it("matches the ValueModel headline numbers", () => {
    const o = computeValueModel(DEFAULT_VALUE_MODEL);
    expect(o.detentionEventsPerYear).toBe(910); // 35*5*52*0.1
    expect(o.billableDetentionValuePerYearUsd).toBeCloseTo(76440, 5);
    expect(o.billableDetentionValuePerMonthUsd).toBeCloseTo(6370, 5);
    expect(o.collectedPerMonthTodayUsd).toBeCloseTo(2548, 5);
    expect(o.collectedPerMonthWithDwellUsd).toBeCloseTo(4459, 5);
    expect(o.incrementalRecoveryPerMonthUsd).toBeCloseTo(1911, 5);
    expect(o.roiMultiple).toBeCloseTo(1911 / 800, 5); // 2.38875
  });

  it("sensitivity: a 5% share roughly breaks even at base price", () => {
    const o = computeValueModel({ ...DEFAULT_VALUE_MODEL, billableDetentionShare: 0.05 });
    expect(o.incrementalRecoveryPerMonthUsd).toBeCloseTo(955.5, 4); // $1,911 * 0.5
    expect(o.roiMultiple).toBeCloseTo(955.5 / 800, 4); // ~1.19
  });
});

describe("breakevenDetentionShare", () => {
  it("finds the share at which recovery equals the price", () => {
    const b = breakevenDetentionShare(DEFAULT_VALUE_MODEL);
    // priceAnnual / (annualValue * shareGap) = 9600 / (76440/0.1 * 0.3)
    const expected = 9600 / (764400 * 0.3);
    expect(b).toBeCloseTo(expected, 8);
    expect(b).toBeCloseTo(0.04186, 4); // ~4.2%
  });

  it("returns Infinity when there is no collection lift", () => {
    expect(breakevenDetentionShare({ ...DEFAULT_VALUE_MODEL, collectedWithDwellShare: 0.4 })).toBe(Infinity);
  });
});

describe("qualifyProspect", () => {
  it("qualifies a strong prospect and flags a weak one", () => {
    expect(qualifyProspect(DEFAULT_VALUE_MODEL).viable).toBe(true);
    const weak = qualifyProspect({ ...DEFAULT_VALUE_MODEL, billableDetentionShare: 0.02 });
    expect(weak.viable).toBe(false);
    expect(weak.breakevenShare).toBeGreaterThan(0.02);
  });
});

describe("computeUnitEconomics", () => {
  it("computes the ≈92% base-case gross margin", () => {
    const o = computeUnitEconomics({
      arpaUsd: 800,
      trucks: 35,
      aiCostPerCustomerUsd: 5,
      eldDataCostPerTruckUsd: 1, // placeholder
      otherVariableInfraPerCustomerUsd: 5,
      paymentFeeFraction: 0.02,
    });
    // variable = 5 + 35 + 5 + 16 = 61 => margin (800-61)/800
    expect(o.variableCostsUsd).toBeCloseTo(61, 4);
    expect(o.grossMargin).toBeCloseTo((800 - 61) / 800, 4); // ~0.92375
  });

  it("margin falls when ELD data is more expensive", () => {
    const o = computeUnitEconomics({
      arpaUsd: 800,
      trucks: 35,
      aiCostPerCustomerUsd: 5,
      eldDataCostPerTruckUsd: 5, // $5/truck -> $175
      otherVariableInfraPerCustomerUsd: 5,
      paymentFeeFraction: 0.02,
    });
    expect(o.grossMargin).toBeCloseTo((800 - 201) / 800, 4); // ~0.7488
  });
});