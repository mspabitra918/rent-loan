export const DEFAULT_ANGLE = "default";

export type AngleCopy = { headline: string; subline: string };

/** Headline shown for each `?angle=` value used in the ads. */
export const ANGLES = {
  default: {
    headline: "Personal loans for rent from a direct lender",
    subline:
      "Apply in three short steps. Someone on our team speaks with you before any decision is made.",
  },
  payday: {
    headline: "Rent due before payday? Personal loans from a direct lender",
    subline:
      "Tell us what you need and when you are paid. We go through it with you by phone before any decision.",
  },
  deposit: {
    headline: "Personal loans for a security deposit, from a direct lender",
    subline:
      "Apply for the amount your landlord is asking for. We go through it with you by phone before any decision.",
  },
  newplace: {
    headline: "Moving to a new place? Personal loans from a direct lender",
    subline:
      "First month, deposit or moving costs: apply once, then speak with our team before any decision.",
  },
  check: {
    headline: "Rent check to cover? Personal loans from a direct lender",
    subline:
      "Apply here, then speak with our team about the amount and the repayment dates before any decision.",
  },
  steps: {
    headline: "Apply for a personal loan in 3 steps with a direct lender",
    subline:
      "Your loan, your income, your contact details. Then we call you before any decision is made.",
  },
} satisfies Record<string, AngleCopy>;

export type Angle = keyof typeof ANGLES;

export const ANGLE_KEYS = Object.keys(ANGLES) as Angle[];

export function resolveAngle(value: string | string[] | undefined): Angle {
  const key = (Array.isArray(value) ? value[0] : value)?.trim().toLowerCase();
  return ANGLE_KEYS.find((angle) => angle === key) ?? DEFAULT_ANGLE;
}
