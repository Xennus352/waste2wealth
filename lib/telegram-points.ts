/**
 * Points-for-MMK configuration for the Telegram top-up flow.
 *
 * The price is intentionally a single, editable rate: change
 * TELEGRAM_POINTS_RATE_MMK in .env.local (default 1 MMK per point) and the
 * bot and the in-app "Buy points" card update together. At the default rate,
 * 1,000 points costs 1,000 MMK.
 */

export type PointPackage = {
  id: string;
  points: number;
  mmk: number;
  label: string;
};

export const PACKAGE_POINTS = [100, 250, 500, 1000] as const;

export function pointsRateMmk(): number {
  const raw = Number(process.env.TELEGRAM_POINTS_RATE_MMK);
  return Number.isFinite(raw) && raw > 0 ? raw : 1;
}

export function pointPackages(): PointPackage[] {
  const rate = pointsRateMmk();
  return PACKAGE_POINTS.map((points) => ({
    id: `p${points}`,
    points,
    mmk: points * rate,
    label: `${points.toLocaleString("en-US")} points`,
  }));
}

export function packageById(id: string): PointPackage | null {
  return pointPackages().find((item) => item.id === id) || null;
}

export function formatMmk(amount: number): string {
  return `${amount.toLocaleString("en-US")} MMK`;
}
