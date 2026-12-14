export function readNumber(key: string) {
  try {
    return Number(localStorage.getItem('equipiada-' + key)) || 0
  } catch {
    return 0
  }
}

export function saveNumber(key: string, value: number) {
  try {
    localStorage.setItem('equipiada-' + key, String(value))
  } catch {
    // The current session keeps working with persistent storage disabled.
  }
}
