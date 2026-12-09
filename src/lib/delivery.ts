export type DeliveryArea = "dhaka" | "outside";

export const DELIVERY_FEES: Record<DeliveryArea, number> = {
  dhaka: 70,
  outside: 120,
};

export const DELIVERY_LABELS: Record<DeliveryArea, string> = {
  dhaka: "Inside Dhaka",
  outside: "Outside Dhaka",
};

export const isDeliveryArea = (v: unknown): v is DeliveryArea => v === "dhaka" || v === "outside";

export function calcDelivery(area: DeliveryArea, sellerCount: number) {
  const fee = DELIVERY_FEES[area];
  return { fee, total: fee * sellerCount };
}