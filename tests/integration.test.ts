import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    slot: { findUnique: vi.fn(), update: vi.fn() },
    service: { findUnique: vi.fn() },
    user: { findUnique: vi.fn(), update: vi.fn() },
    booking: { count: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

import { POST as calculatePricePOST } from "@/app/api/calculate-price/route";
import { POST as bookPOST } from "@/app/api/book/route";
import { processDemoPayment } from "@/lib/demo/payment";

describe("POST /api/calculate-price", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calculates price with 15% tip and Ontario 13% HST for a serviceId", async () => {
    mockPrisma.service.findUnique.mockResolvedValue({
      id: "svc-1",
      nameEn: "Deep Tissue Massage",
      basePrice: 120,
    });

    const req = new Request("http://localhost/api/calculate-price", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId: "svc-1", province: "ON", tipPercent: 0.15 }),
    });

    const res = await calculatePricePOST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual({
      service_name: "Deep Tissue Massage",
      base_price: 120,
      tax_rate: 0.13,
      tax: 15.6,
      tax_label: "HST 13%",
      suggested_tip: 18,
      tip_percent: 0.15,
      tip: 18,
      total: 153.6,
    });
  });

  it("uses active flash-sale discounted price for a slotId", async () => {
    const future = new Date(Date.now() + 3600_000);
    mockPrisma.slot.findUnique.mockResolvedValue({
      id: "slot-1",
      price: 120,
      service: { nameEn: "Hot Stone Massage" },
      promotion: { isActive: true, discountedPrice: 90, endTime: future },
    });

    const req = new Request("http://localhost/api/calculate-price", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: "slot-1", province: "AB", tipPercent: 0 }),
    });

    const res = await calculatePricePOST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.base_price).toBe(90);
    expect(data.tax).toBe(4.5);
    expect(data.total).toBe(94.5);
    expect(data.suggested_tip).toBe(13.5);
  });

  it("returns 404 when slotId is not found", async () => {
    mockPrisma.slot.findUnique.mockResolvedValue(null);

    const req = new Request("http://localhost/api/calculate-price", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: "missing-slot" }),
    });

    const res = await calculatePricePOST(req);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "slot not found" });
  });

  it("returns 404 when serviceId is not found", async () => {
    mockPrisma.service.findUnique.mockResolvedValue(null);

    const req = new Request("http://localhost/api/calculate-price", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId: "missing-svc" }),
    });

    const res = await calculatePricePOST(req);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "service not found" });
  });

  it("handles malformed JSON body gracefully with $0 breakdown", async () => {
    const req = new Request("http://localhost/api/calculate-price", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });

    const res = await calculatePricePOST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.base_price).toBe(0);
    expect(data.total).toBe(0);
  });
});

describe("lib/demo/payment & POST /api/book", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("declines card ending in 0002 and succeeds for 4242", async () => {
    const declined = await processDemoPayment({ amount: 135.6, cardLast4: "0002" });
    expect(declined.status).toBe("failed");
    expect(declined.reason).toBe("insufficient_funds");

    const ok = await processDemoPayment({ amount: 135.6, cardLast4: "4242" });
    expect(ok.status).toBe("succeeded");
    expect(ok.provider).toBe("stripe-demo");
  });

  it("returns 400 when slotId or userId is missing", async () => {
    const req = new Request("http://localhost/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: "slot-1" }),
    });

    const res = await bookPOST(req);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "slotId and userId required" });
  });

  it("returns 409 when slot is already booked", async () => {
    mockPrisma.slot.findUnique.mockResolvedValue({
      id: "slot-1",
      isBooked: true,
      price: 120,
      service: { nameEn: "Massage", nameFr: "Massage", nameUk: "Масаж" },
      therapist: { name: "Elena", gender: "F" },
      promotion: null,
    });

    const req = new Request("http://localhost/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slotId: "slot-1", userId: "user-1" }),
    });

    const res = await bookPOST(req);
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({ error: "slot already booked" });
  });
});
