import type { OfficeLayout } from '../domain/layout';

export function areLayoutsEqual(left: OfficeLayout, right: OfficeLayout): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}
