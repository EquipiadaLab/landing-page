// Each bit is a wire end, clockwise from the top. Each drawing is a solved board.
const connectors: Record<string, number> = {
  '╵': 1, '╶': 2, '╷': 4, '╴': 8,
  '│': 5, '─': 10, '└': 3, '┌': 6, '┐': 12, '┘': 9,
  '├': 7, '┬': 14, '┤': 13, '┴': 11,
}

export const boards = [
  ['╶─┐', '┌─┘', '└─╴'],
  ['╶┐┌╴', '┌┘├┐', '│╶┤│', '└─┘╵'],
  ['╶┬─┐╷', '╷│╷└┤', '├┘└┐│', '├─╴││', '└─╴└┘'],
].map(rows => ({
  size: rows.length,
  wires: [...rows.join('')].map(char => connectors[char]),
}))

export function fixed(mask: number) {
  return (mask & (mask - 1)) === 0
}

export function rotate(mask: number, turns: number) {
  const n = turns % 4
  return ((mask << n) | (mask >> (4 - n))) & 15
}

export function neighbor(index: number, direction: number, size: number) {
  switch (direction) {
    case 0: return index - size
    case 1: return index % size === size - 1 ? -1 : index + 1
    case 2: return index + size
    default: return index % size === 0 ? -1 : index - 1
  }
}

export function trace(board: typeof boards[number], turns: number[]) {
  const ports = board.wires.map((mask, i) => rotate(mask, turns[i]))
  const powered = new Set([0])
  for (const index of powered) {
    for (let d = 0; d < 4; d++) {
      if (!(ports[index] & (1 << d))) continue
      const next = neighbor(index, d, board.size)
      if (next < 0 || next >= ports.length) continue
      const opposite = 1 << ((d + 2) % 4)
      if (ports[next] & opposite) powered.add(next)
    }
  }
  return { ports, powered }
}

export function scramble(level: number, random = Math.random) {
  // First board teaches the clockwise turn with three moves.
  if (level === 0) return [0, 1, 0, 0, 0, 3, 0, 1, 0]
  const turns = boards[level].wires.map(mask => fixed(mask) ? 0 : Math.floor(random() * 4))
  // The first bend always needs a turn, even with a lucky shuffle.
  turns[1] = 1 + Math.floor(random() * 3)
  return turns
}
