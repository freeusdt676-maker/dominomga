export const paymentOperatorIds = ["mvola", "airtel", "orange"] as const;

export type PaymentOperator = (typeof paymentOperatorIds)[number];

export const paymentOperatorLabels: Record<PaymentOperator, string> = {
  mvola: "MVola",
  airtel: "Airtel",
  orange: "Orange Money",
};

export const initialPaymentOperatorBlocks: Record<PaymentOperator, boolean> = {
  mvola: false,
  airtel: false,
  orange: false,
};

export function isPaymentOperatorBlocked(
  blocks: Partial<Record<PaymentOperator, boolean>>,
  operator: PaymentOperator,
) {
  return blocks[operator] === true;
}

export function paymentOperatorUnavailableMessage(operator: PaymentOperator) {
  return `Service ${paymentOperatorLabels[operator]} Non Disponible`;
}
