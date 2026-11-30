const BD_PHONE_RE = /^(?:\+?88)?01[3-9]\d{8}$/

export function isValidBdPhone(value: string): boolean {
  return BD_PHONE_RE.test(value.trim())
}

export function normalizeBdPhone(value: string): string {
  const digits = value.trim().replace(/^\+?88/, '')
  return digits
}
