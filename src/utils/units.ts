export function mmToCm(mm: number): number {
  return mm / 10;
}

export function cmToMm(cm: number): number {
  return cm * 10;
}

export function feetToCm(feet: number): number {
  return feet * 30.48;
}

export function cmToFeet(cm: number): number {
  return Math.round((cm / 30.48) * 100) / 100; // 2 decimal places
}
