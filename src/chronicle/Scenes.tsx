import './scenes.css'

import { useMemo } from 'react'

// A small shared palette, from deep indigo shadows through brand violet to warm white.
const colors: Record<string, string> = {
  k: '#160f25', i: '#2a1b42', v: '#462670', p: '#5e358f', b: '#6528C7',
  c: '#7e36e8', r: '#9747FF', t: '#bd7cff', s: '#e8a4e6', a: '#f5d2b8',
  o: '#f98432', y: '#ffb828', l: '#ffe674', w: '#fff5d4',
}

// Paint on an integer grid and join runs of the same color into SVG paths.
// A whole plate costs at most one DOM element per color.
class Plate {
  rows = Array.from({ length: 120 }, () => Array<string>(160).fill(''))
  constructor(public effect?: string) {}

  box(x: number, y: number, w: number, h: number, color: string) {
    if (x + w <= 0 || x >= 160) return
    for (let j = Math.max(0, y); j < Math.min(120, y + h); j++) {
      this.rows[j].fill(color, Math.max(0, x), x + w)
    }
  }

  disk(x: number, y: number, radius: number, color: string) {
    for (let dy = -radius; dy <= radius; dy++) {
      const dx = Math.round(Math.sqrt(radius ** 2 - dy ** 2))
      this.box(x - dx, y + dy, 1 + dx * 2, 1, color)
    }
  }

  line(x: number, y: number, endX: number, endY: number, color: string) {
    const dx = endX - x, dy = endY - y
    const n = Math.max(1, Math.abs(dx), Math.abs(dy))
    for (let j = 0; j <= n; j++) this.box(x + Math.round(dx*j/n), y + Math.round(dy*j/n), 1, 1, color)
  }

  stamp(x: number, y: number, glyph: string[]) {
    glyph.forEach((row, j) => {
      for (let col = 0; col < row.length; col++) {
        if (row[col] !== '.') this.box(x + col, y + j, 1, 1, row[col])
      }
    })
  }

  render(key: number) {
    const paths: Record<string, string> = {}
    this.rows.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        let end = x + 1
        while (end < row.length && row[end] === row[x]) end++
        if (row[x]) paths[row[x]] = (paths[row[x]] ?? '') + `M${x} ${y}h${end-x}v1H${x}Z`
        x = end
      }
    })
    return <g key={key} className={this.effect}>
      {Object.entries(paths).map(([color, d]) => <path key={color} d={d} fill={colors[color]}/>)}
    </g>
  }
}

function sunset() {
  const sky = new Plate()
  const clouds = new Plate('memories-clouds')
  const birds = new Plate('memories-birds')
  const horizon = ['c', 'r', 't', 's', 'a', 'l']
  horizon.forEach((color, i) => sky.box(0, [0, 9, 20, 32, 44, 54][i], 160, 120, color))
  sky.disk(120, 32, 16, 't')
  sky.disk(120, 32, 14, 's')
  sky.disk(120, 32, 12, 'a')
  sky.disk(120, 32, 11, 'w')
  sky.box(105, 36, 30, 1, 'a')
  sky.box(107, 39, 28, 1, 'a')
  for (const [x, y, w] of [[3, 32, 39], [34, 17, 21], [1, 15, 17], [135, 29, 32], [110, 11, 21], [64, 37, 47]]) {
    const unit = Math.floor(w/10)
    clouds.box(x - 5, y, w + 7, 1, 'a')
    clouds.box(x, y - 2, w - 2, 2, 's')
    clouds.box(x + unit * 2, y - 4, unit * 5, 2, 'a')
    clouds.box(x + unit * 3, y - 6, unit * 3, 3, 'a')
    clouds.box(x + unit * 4, y - 7, unit * 2, 1, 'w')
    clouds.box(x + unit * 6, y - 5, unit, 1, 'w')
    clouds.box(x + unit * 7, y - 3, unit * 2, 1, 'a')
    clouds.box(x - 1, y + 3, unit * 4, 1, 's')
    clouds.box(x + w, y + 3, 4, 1, 'a')
  }
  birds.stamp(42, 24, ['kk...kk', '..k.k', '...k'])
  birds.stamp(53, 19, ['k...k', '.k.k', '..k'])
  birds.stamp(34, 21, ['k.k', '.k'])
  return [sky, clouds, birds]
}

function windows(scene: Plate, x: number, y: number, count: number) {
  for (let i = 0; i < count; i++, x += 9) {
    scene.box(x, y, 7, 10, 'b')
    scene.box(x + 1, y, 6, 9, 'i')
    scene.box(x + 1, y + 2, 5, 6, i % 3 === 0 ? 'p' : 'v')
    scene.box(x + 3, y + 4, 3, 4, 's')
    scene.box(x + 4, y + 6, 2, 2, 'l')
    scene.box(x + 3, y + 1, 1, 7, 'i')
    scene.box(x, y + 9, 7, 1, 'w')
  }
}

function tree(scene: Plate, x: number, y: number) {
  scene.box(x - 2, y, 5, 31, 'k')
  scene.line(x - 2, y + 20, x + 11, y + 7, 'i')
  scene.line(x + 2, y + 13, x - 8, y + 4, 'i')
  for (const [dx, dy, size] of [[-5, -3, 8], [3, -6, 7], [9, 0, 6], [0, 3, 9], [-8, 4, 6]]) {
    scene.disk(x + dx, y + dy - 1, size, 'r')
    scene.disk(x + dx, y + dy + 1, size, 'v')
    scene.disk(x + dx - 1, y + dy + 3, size, 'i')
    scene.stamp(x + dx, y + dy - size + 1, ['tt...', '...b.', 'bb..v'])
  }
}

function student(scene: Plate, x: number, y: number, style: number) {
  const pack = ['c','b','v','c'][style]
  const rim = ['t','r','p','t'][style]
  // Jacket, straps and the seam on the pouch.
  scene.box(x - 9, y + 17, 19, 28, 'k')
  scene.box(x - 7, y + 15, 15, 5, 'k')
  scene.box(x - 10, y + 21, 21, 16, 'k')
  scene.box(x - 10, y + 23, 1, 9, 'v')
  scene.box(x + 9, y + 19, 1, 8, 'b')
  scene.box(x + 10, y + 23, 1, 5, 'r')
  scene.box(x - 6, y + 16, 13, 2, 'p')
  scene.box(x - 7, y + 20, 15, 15, 'i')
  scene.box(x - 5, y + 18, 11, 2, rim)
  scene.box(x - 6, y + 20, 12, 13, pack)
  scene.box(x - 6, y + 20, 2, 4, rim)
  scene.box(x - 6, y + 29, 12, 4, 'v')
  scene.box(x - 5, y + 26, 10, 6, rim)
  scene.box(x - 5, y + 27, 10, 5, pack)
  scene.box(x - 3, y + 29, 6, 1, 'i')
  scene.box(x + 2, y + 29, 1, 2, 'a')
  scene.box(x - 2, y + 21, 4, 2, 'a')
  // Four different silhouettes, lit by the last rays of sun.
  scene.box(x - 3, y + 11, 7, 5, 'b')
  scene.box(x - 6, y + 8, 13, 4, 's')
  scene.disk(x, y + 6, 6, 't')
  scene.disk(x, y + 7, 6, 'k')
  scene.box(x - 4, y + 9, 9, 5, 'i')
  scene.box(x - 5, y + 7, 11, 4, 'k')
  if (style === 0) {
    scene.stamp(x - 7, y - 1, ['......tk...tkk.', '..tkk.ikkkiik.', 'k.iikkkkkkkkr.', '.kkkkkkkkkkki.', '..ikikkkkkkiik'])
    scene.box(x - 4, y + 4, 2, 1, 'i')
  } else if (style === 1) {
    scene.disk(x - 2, y + 3, 6, 't')
    scene.disk(x - 2, y + 4, 6, 'k')
    scene.disk(x + 3, y + 5, 5, 'k')
    scene.box(x - 8, y + 6, 5, 10, 'k')
    scene.box(x + 5, y + 6, 3, 10, 'k')
    scene.box(x - 6, y + 5, 2, 6, 'i')
    scene.box(x - 2, y + 6, 1, 5, 'i')
    scene.box(x + 2, y + 13, 2, 2, 'k')
  } else if (style === 2) {
    scene.box(x - 7, y + 4, 15, 3, 'b')
    scene.box(x - 6, y + 2, 12, 3, 't')
    scene.box(x - 4, y, 9, 6, 'r')
    scene.box(x - 6, y + 2, 7, 4, 'c')
    scene.box(x - 2, y + 4, 5, 2, 'i')
    scene.box(x + 5, y + 6, 6, 1, 'r')
  } else {
    for (const dx of [-5, 5, -3, 3, 0]) {
      scene.disk(x + dx, y + Math.abs(dx) - 1, 3, 't')
      scene.disk(x + dx, y + Math.abs(dx), 3, 'k')
    }
    scene.box(x - 6, y + 3, 13, 6, 'k')
    scene.box(x - 3, y + 1, 7, 2, 'k')
    scene.box(x + 2, y + 2, 3, 1, 'i')
    scene.box(x - 5, y + 4, 2, 2, 'i')
  }
}

function school() {
  const scene = new Plate()
  // Receding paving, long shadows, and the two rows of classrooms.
  scene.box(0, 79, 160, 41, 'p')
  scene.box(0, 82, 160, 4, 't')
  for (let y = 0; y < 32; y++) scene.box(62 - y, 88 + y, 36 + 2 * y, 1, 's')
  for (const y of [91, 96, 104, 116]) scene.box(0, y, 160, 1, 'p')
  for (const x of [20, 49, 80, 111, 140]) scene.line(80 + Math.round((x - 80)/3), 87, x, 119, 'p')
  scene.box(17, 44, 126, 38, 'b')
  scene.box(20, 45, 120, 35, 's')
  scene.box(20, 63, 120, 3, 't')
  scene.box(15, 42, 130, 4, 'i')
  scene.box(19, 37, 122, 5, 'v')
  scene.box(19, 37, 122, 1, 'p')
  scene.box(16, 41, 128, 1, 'a')
  scene.box(18, 46, 124, 2, 'c')
  scene.box(18, 61, 124, 2, 'b')
  scene.box(18, 61, 124, 1, 'w')
  for (const x of [26, 100]) {
    windows(scene, x, 49, 4)
    windows(scene, x, 66, 4)
  }
  // Clock tower and the double doors below.
  scene.box(61, 39, 38, 44, 'v')
  scene.box(63, 36, 34, 47, 'a')
  scene.box(66, 39, 28, 41, 't')
  scene.box(67, 39, 26, 20, 's')
  for (const x of [63, 94]) scene.box(x, 39, 1, 41, 'w')
  scene.box(79, 8, 1, 16, 'i')
  scene.box(80, 9, 8, 5, 'v')
  scene.box(80, 9, 2, 5, 'i')
  scene.box(87, 10, 4, 4, 'p')
  scene.stamp(82, 10, ['.w.w.', '.www.', '..w..'])
  for (let i = 0; i < 11; i++) {
    scene.box(78 - 2*i, 21 + i, 4 + 4*i, 5, 'k')
    scene.box(78 - 2*i, 22 + i, 4 + 4*i, 2, 'v')
    scene.box(79 - 2*i, 27 + i, 2 + 4*i, 6, 's')
  }
  scene.box(79, 30, 3, 6, 'k')
  scene.disk(80, 43, 11, 'b')
  scene.disk(80, 42, 11, 'i')
  scene.disk(80, 42, 9, 'w')
  for (const [x, y] of [[80, 34], [80, 50], [72, 42], [88, 42]]) scene.box(x, y, 1, 1, 'p')
  scene.line(80, 42, 80, 36, 'k')
  scene.line(80, 42, 84, 45, 'k')
  scene.disk(80, 42, 1, 'r')
  scene.box(58, 57, 44, 4, 'b')
  scene.box(58, 56, 44, 2, 'a')
  scene.box(58, 55, 44, 1, 'w')
  scene.box(68, 61, 24, 21, 'i')
  scene.box(70, 63, 20, 3, 's')
  for (const x of [70, 81]) {
    scene.box(x, 68, 9, 13, 'v')
    scene.box(x + 1, 69, 7, 9, 't')
    scene.box(x + 2, 69, 6, 5, 's')
    scene.box(x + 4, 69, 1, 9, 'p')
    scene.box(x + 1, 73, 7, 1, 'p')
  }
  for (let i = 0; i < 4; i++) {
    scene.box(64 - i*2, 81 + i*2, 32 + i*4, 2, 'b')
    scene.box(64 - i*2, 81 + i*2, 32 + i*4, 1, 'a')
  }
  for (const x of [8, 152]) {
    tree(scene, x, 51)
    tree(scene, x < 80 ? 14 : 146, 62)
  }
  for (const x of [0, 128]) {
    scene.box(x, 77, 32, 13, 'i')
    scene.box(x, 76, 32, 2, 'k')
    for (let i = 0; i < 32; i += 4) scene.box(x + i, 72, 1, 18, 'k')
    scene.box(x, 73, 32, 1, 'v')
    scene.box(x, 89, 32, 3, 'v')
    scene.box(x, 89, 32, 1, 't')
    for (const [px, py] of [[2, 95], [22, 96], [10, 103], [18, 107], [3, 119], [14, 94], [23, 115]]) {
      scene.stamp(x + px, py, ['..t.', 's..b', '.p.'])
      scene.box(x + px - 3, py + 3, 7, 1, 'v')
    }
    scene.box(x + 15, 62, 2, 27, 'k')
    scene.stamp(x + 12, 52, ['...kk...', '.kkkkkk.', 'kkkkkkkk', '.kwwwwk.', '.kwwwwk.', '.kwwwwk.', '.kallak.', '..kkkk..', '..kkkk..', '...kk...'])
  }
  for (const [i, x] of [39, 66, 94, 121].entries()) student(scene, x, [76, 71, 73, 75][i], i)
  for (const [i, x] of [25, 52, 80, 108, 135].entries()) student(scene, x, [88, 91, 87, 90, 88][i], [1, 2, 3, 0, 2][i])
  return [...sunset(), scene]
}

function city() {
  const scene = new Plate()
  const lights = new Plate('memories-lights')
  const horizon = ['i', 'v', 'p', 'c', 'r', 't', 's', 'a']
  horizon.forEach((color, i) => scene.box(0, 10*i, 160, 120, color))
  scene.disk(81, 56, 22, 's')
  scene.disk(81, 56, 20, 'a')
  scene.disk(81, 56, 19, 'w')
  for (const y of [53, 57, 62, 68]) scene.box(60, y, 42, Math.floor((y-48)/5), 's')
  for (const x of [32, 61, 89, 122, 104, 52]) {
    const y = 9 + x % 17
    scene.stamp(x, y, ['.a.', 'awa', '.a.'])
    scene.box(x + 6, y - 7, 1, 1, 'a')
  }
  for (const [x, y] of [[6, 17], [42, 31], [91, 29], [81, 67]]) {
    scene.box(x, y, 33, 1, 't')
    scene.box(x + 7, y - 1, 24, 1, 't')
    scene.box(x + 12, y - 2, 9, 1, 's')
  }
  // Two bands of silhouettes recede toward the avenue.
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 24; j++) {
      const x = 2*i + j*7
      const y = Math.round(58 + 6*i - Math.abs(81-x)/2 + (j*19 % 11))
      scene.box(x, y, 7, 25, i ? 'v' : 'p')
      scene.box(x + 4, y - 3, 1, 3, 'p')
      if (j % 3) {
        for (let row = 0; row < 4; row++) scene.box(x + 1, y + 2 + 4*row, 3, 1, i ? 'r' : 't')
      }
    }
  }
  // Campus facade.
  scene.box(0, 41, 54, 40, 'p')
  scene.box(1, 45, 50, 32, 'i')
  for (let i = 0; i < 15; i++) {
    scene.box(26 - 2*i, 24 + i, 4 + 4*i, 5, 'a')
  }
  for (let i = 0; i < 11; i++) {
    scene.box(26 - 2*i, 28 + i, 4 + 4*i, 3, 'p')
    scene.box(26 - 2*i, 30 + i, 4 + 4*i, 2, 'b')
  }
  scene.stamp(20, 31, [
    '......wwww', '...wwwwwwwwww', 'wwwwwwwwwwwwwwww', '...wwwwwwwwww.w',
    '....wwwwwwww..w', '....wawwwwaw..w', '.....aaaaaa...w',
  ])
  scene.box(0, 42, 56, 3, 'a')
  scene.box(0, 46, 54, 2, 's')
  scene.box(0, 77, 54, 3, 's')
  for (const x of [3, 13, 23, 33, 43]) {
    scene.box(x + 1, 48, 5, 28, 'b')
    scene.box(x + 4, 48, 2, 28, 's')
    scene.box(x + 5, 48, 1, 28, 'a')
    for (const y of [49, 75]) scene.box(x, y, 7, 2, 't')
  }
  for (let i = 0; i < 3; i++) scene.box(0, 80 + 2*i, 55 + 3*i, 1, 'p')
  // Offices, windows lit in small groups.
  for (const [x, y, cols] of [[123, 20, 5], [146, 36, 3], [102, 34, 4], [133, 53, 4]]) {
    scene.box(x, y, cols*5 + 2, 81 - y, 'i')
    scene.box(x - 4, y + 3, 4, 78 - y, 'p')
    scene.box(x - 4, y + 3, 1, 78 - y, 't')
    scene.box(x + 2, y - 3, 6, 3, 'i')
    scene.box(x + 3, y - 7, 1, 5, 'i')
    lights.box(x + 3, y - 8, 1, 1, 'r')
    for (let col = 0; col < cols; col++) {
      for (let row = 0; row < Math.floor((80-y)/5); row++) {
        const n = (row*7 + col*3 + row*col + y) % 12
        const fill = n <= 3 ? 'v' : n < 6 ? 't' : n < 8 ? 'a' : 'p'
        scene.box(x + 2 + 5*col, y + 2 + 5*row, 3, 3, fill)
      }
    }
  }
  scene.box(57, 71, 41, 5, 'k')
  scene.box(57, 71, 41, 1, 'r')
  scene.box(57, 73, 41, 1, 'a')
  scene.box(62, 73, 2, 8, 'k')
  scene.box(94, 73, 2, 8, 'k')
  scene.box(0, 83, 160, 37, 'v')
  for (let i = 0; i < 42; i++) {
    const reach = i*2 + 12
    scene.box(80 - reach, 78 + i, 2*reach, 1, 'k')
    scene.box(80 - reach, 78 + i, 3, 1, 't')
    scene.box(77 + reach, 78 + i, 3, 1, 't')
    if ((i+1) % 7 < 3) scene.box(80 - Math.floor(i/14), 78 + i, Math.max(1, Math.ceil(i/7)), 1, 's')
    if (i >= 14 && i <= 23) {
      for (let j = -3; j <= 3; j++) scene.box(76 + Math.round((11 + i/5)*j), 78 + i, 9, 1, 'a')
    }
  }
  for (const x of [59, 98]) {
    scene.box(x, 55, 2, 31, 'k')
    scene.box(x - 2, 50, 6, 12, 'k')
    scene.box(x, 51, 2, 2, 'r')
    scene.box(x, 55, 2, 2, 'v')
    scene.box(x, 59, 2, 2, 'v')
    lights.box(x, 51, 2, 2, 'a')
  }
  for (const [i, x] of [32, 54, 105, 128].entries()) student(scene, x, [74, 77, 76, 73][i], i)
  for (const [i, x] of [21, 43, 65, 116, 139].entries()) student(scene, x, [92, 88, 91, 90, 88][i], [2, 3, 0, 1, 2][i])
  return [scene, lights]
}

function spark(plate: Plate, x: number, y: number) {
  plate.stamp(x - 4, y - 4, [
    '....l....', '....w....', '...lwl...', '..lwwwl..', 'lwwwwwwwl',
    '..lwwwl..', '...lwl...', '....w....', '....l....',
  ])
}

function pixelHeart(plate: Plate, x: number, y: number) {
  plate.stamp(x, y, [
    '..rrr...rrr..', '.rrrrr.rrrrr.', 'rrwwrrrrrrrrb', 'rrwrrrrrrrrrb', 'rrrrrrrrrrrrb',
    '.rrrrrrrrrrb.', '..rrrrrrrrb..', '...rrrrrrb...', '....rrrrb....', '.....rrb.....', '......b......',
  ])
}

function laptop(scene: Plate, x: number, y: number) {
  scene.box(x, y, 48, 31, 'k')
  scene.box(x + 1, y + 1, 46, 28, 'p')
  scene.box(x + 2, y + 2, 44, 26, 'i')
  scene.box(x + 3, y + 3, 42, 2, 'v')
  scene.box(x + 4, y + 3, 2, 1, 'r')
  scene.box(x + 7, y + 3, 2, 1, 'l')
  scene.box(x + 10, y + 3, 2, 1, 'a')
  scene.box(x + 3, y + 6, 6, 21, 'k')
  for (let row = 0; row < 7; row++) {
    const left = x + 11 + (row % 3 * 3)
    const top = y + 7 + 3*row
    scene.box(x + 5, top, 2, 1, 'v')
    scene.box(left, top, 4 + row % 3, 1, 'r')
    scene.box(left + 7, top, 8 - row % 4, 1, 's')
    if (row % 2 === 0) scene.box(left + 17, top, 5 + row % 3, 1, 'l')
  }
  for (let row = 0; row < 5; row++) {
    scene.box(x - row, y + 31 + row, 48 + row*2, 1, 's')
    scene.box(x - row + 3, y + 31 + row, 42 + row*2, 1, 'v')
  }
  scene.box(x - 4, y + 36, 56, 2, 't')
  scene.box(x - 4, y + 38, 56, 2, 'i')
  scene.box(x + 20, y + 36, 8, 1, 'p')
}

function win() {
  const scene = new Plate()
  const cup = new Plate('memories-float')
  const sparkles = new Plate('memories-spark')
  const confetti = new Plate('memories-confetti')
  scene.box(0, 0, 160, 120, 'i')
  for (let ray = 0; ray < 14; ray++) {
    for (let step = 0; step < 12; step++) {
      const angle = 2 * Math.PI * (ray + step/30) / 14
      scene.line(80, 54, 80 + Math.round(110*Math.cos(angle)), 54 + Math.round(110*Math.sin(angle)), 'v')
    }
  }
  scene.disk(80, 54, 46, 'b')
  scene.disk(80, 54, 43, 'c')
  scene.disk(80, 54, 39, 'r')
  scene.box(0, 88, 160, 32, 'p')
  scene.box(0, 89, 160, 7, 'b')
  scene.box(0, 96, 160, 24, 'v')
  laptop(scene, -3, 66)
  laptop(scene, 115, 66)
  scene.box(55, 101, 50, 2, 'p')
  scene.box(61, 100, 38, 3, 'i')
  // Reflected highlights on each loop of the handles.
  for (const x of [43, 101]) {
    cup.box(x, 29, 17, 16, 'l')
    cup.box(x + 1, 31, 14, 15, 'y')
    cup.box(x + 2, 33, 15, 14, 'o')
    cup.box(x + 4, 34, 9, 8, 'r')
    cup.box(x + 5, 35, 7, 6, 'c')
    cup.box(x + 2, 29, 9, 1, 'w')
    cup.box(x + 2, 39, 2, 5, 'l')
    cup.box(x + 4, 45, 8, 1, 'l')
  }
  for (let row = 0; row < 34; row++) {
    const dx = row < 13 ? 24 : Math.round(24 * Math.sqrt(1-((row-13)/21)**2))
    const y = 30 + row
    cup.box(80-dx, y, 2*dx + 1, 1, 'o')
    cup.box(80-dx + 1, y, dx*2 - 6, 1, 'y')
    cup.box(80-dx + 3, y, 4, 1, 'l')
    cup.box(80-dx + 6, y, 2, 1, 'w')
    cup.box(80-dx + 9, y, 2, 1, 'l')
    cup.box(69 + Math.floor(row/2), y, 6, 1, 'l')
    cup.box(80+dx - 4, y, 3, 1, 'l')
  }
  cup.box(53, 24, 55, 6, 'y')
  cup.box(53, 24, 55, 2, 'w')
  cup.box(55, 27, 5, 3, 'l')
  cup.box(62, 27, 2, 3, 'w')
  cup.box(55, 30, 51, 2, 'o')
  cup.disk(80, 45, 10, 'o')
  cup.disk(80, 46, 9, 'l')
  cup.disk(80, 46, 8, 'w')
  pixelHeart(cup, 74, 41)
  cup.box(75, 62, 11, 12, 'o')
  cup.box(77, 62, 4, 12, 'w')
  cup.box(81, 63, 3, 11, 'y')
  cup.box(73, 64, 15, 3, 'y')
  cup.box(73, 64, 15, 1, 'l')
  cup.box(70, 73, 21, 3, 'l')
  cup.box(66, 75, 29, 3, 'y')
  cup.box(66, 77, 29, 1, 'o')
  cup.box(62, 78, 37, 17, 'k')
  cup.box(64, 79, 33, 11, 'i')
  cup.box(68, 80, 25, 10, 'o')
  cup.box(68, 80, 24, 9, 'l')
  cup.stamp(76, 81, ['....o....', '...ooo...', 'ooooooooo', '.ooooooo.', '..ooooo..', '..oo.oo..', '.o.....o.'])
  cup.box(59, 92, 43, 4, 'k')
  cup.box(59, 92, 43, 1, 'v')
  for (const [x, y] of [[55, 23], [39, 53], [114, 17], [103, 66], [69, 89]]) spark(sparkles, x, y)
  for (let i = 0; i < 34; i++) {
    const x = (i % 2 === 0 ? 2 : 120) + (i*13) % 36
    const y = i*47 % 91
    confetti.box(x, y, 2 + i % 3, 2, ['r','t','a','w','l'][i % 5])
  }
  return [scene, confetti, cup, sparkles]
}

function mascot(figure: Plate) {
  // Rubber-hose arms and legs.
  for (const [cx, cy, radius] of [[49, 55, 15], [109, 42, 14], [78, 81, 19], [101, 72, 15]]) {
    figure.disk(cx, cy, radius, 'k')
    figure.disk(cx, cy, radius - 6, '')
  }
  figure.box(42, 51, 25, 20, '')
  figure.box(30, 58, 20, 12, '')
  figure.box(97, 26, 30, 15, '')
  figure.box(74, 66, 29, 39, '')
  figure.box(46, 82, 69, 23, '')
  figure.box(103, 60, 16, 16, '')
  for (let i = 0; i < 6; i++) figure.line(90 + i, 63, 103 + i, 81, 'k')
  figure.box(95, 65, 3, 2, 'k')
  // Cube, rim light, and offset two-pixel bevel.
  figure.box(52, 23, 56, 37, 'k')
  figure.box(56, 20, 49, 43, 'k')
  figure.box(59, 17, 40, 48, 'k')
  figure.box(56, 23, 55, 38, 'i')
  figure.box(57, 27, 56, 31, 'i')
  figure.box(61, 50, 47, 14, 'i')
  figure.box(63, 63, 42, 3, 'i')
  figure.box(61, 60, 34, 2, 'a')
  figure.box(97, 55, 4, 6, 'w')
  figure.box(101, 26, 1, 31, 'w')
  figure.box(53, 22, 46, 35, 'k')
  figure.box(55, 21, 46, 35, 'k')
  figure.box(57, 20, 40, 39, 'k')
  figure.box(60, 18, 36, 44, 'k')
  figure.stamp(55, 19, ['.....wwwwwwwwww..ww', '...ww', '..w', '.w', '.w', 'w', 'w'])
  figure.stamp(105, 25, ['w', '.w', '..w', '..w'])
  figure.stamp(105, 45, ['...v', '..v', '.v.v', '..v', '.v'])
  // Eyes have different shapes, just like the original brand mark.
  figure.stamp(60, 24, [
    '.....www.....', '...wwwwwww...', '..wwwwwwwww..', '.wwwwwwwwww..', '.wwwwwwwwwww.',
    'wwwwwwwwwwww.', 'wwwwwwwwwwwww', 'wwwwwwwwwwwww','wwwwwwwwwwwww','wwwwwwwwwwwww',
    'wwwwwwwwwwww.', '...wwwwwwwww.', '......wwwww..', '........ww...',
  ])
  figure.stamp(76, 21, [
    '.....wwww.....', '....wwwwww....', '...wwwwwwww...', '..wwwwwwwwww..', '..wwwwwwwwww..',
    '.wwwwwwwwwwww.', '.wwwwwwwwwwww.', '.wwwwwwwwwwwww', 'wwwwwwwwwwwwww','wwwwwwwwwwwwww',
    'wwwwwwwwwwwwww', 'wwwwwwwwwwwwww', 'wwwwwwwwwwww..', '.wwwwwwwww....', '.wwwwwww......',
    '..wwww........', '...ww.........',
  ])
  for (const x of [66, 80]) {
    figure.stamp(x, 29, ['.kkk.', 'kwkkk', 'kkkkk', 'kkkkk', 'kkkkk', 'kkkkk', '.kkk.'])
  }
  figure.stamp(56, 38, [
    '.ww...................................ww.',
    'w..ww...............................ww..w',
    '..wwwww..........................wwwwww..',
    '..wwwwwwww....................wwwwwwwww..',
    '...wwwkwwwwwwww...........wwwwwwwwkwww...',
    '...wwwkwwwwwkwwwwwwwwwwwwwwkwwwwwwkwww...',
    '...wwwkwwwwwkwwwwwwwkwwwwwwkwwwwwwkwww...',
    '....wwkwwwwwkwwwwwwwkwwwwwwkwwwwwwkww....',
    '....wwwkwwwwkwwwwwwwkwwwwwwkwwwwwkwww....',
    '.....wwkwwwwkwwwwwwwkwwwwwwkwwwwwkww.....',
    '......kkkkwwwkwwwwwwkwwwwwkwwwkkkkk......',
    '.......wwkkkkkkkkkkkkkkkkkkkkkkkkw.......',
    '........wwkwwwkkkkkkkkkkkkkwwwkww........',
    '.........wkwwwwwkwwwkwwwkwwwwwkw.........',
    '...........wwwwwkwwwkwwwkwwwww...........',
    '.............wwwkwwwkwwwkwww.............',
    '................kwwwkwwwk................',
  ])
  // Gloves and high-tops at different angles.
  figure.stamp(25, 52, [
    '.....kkkkkkkkk...', '...kkwwwwwwwwwkk.', '..kwwwaawwwwwwwwk', '.kwwwwwwwwwwwwwwk',
    'kwwaaawwwaakwwwwk', 'kwwwwwwwaawwkwwak', 'kwwwwwaawwwwkwwak', 'kwwwwawwwkwakaaak',
    'kwaaakwwwkwakkkk.', '.kaaaawwakakk....', '..kkkaaaakk......', '.....kkkk........',
  ])
  figure.stamp(111, 20, [
    '...kk.........kk.', '..kwwk.......kwwk', '..kwwk.......kwwk', '..kwwk......kwwk.',
    '..kwwk......kwwk.', '..kwwk......kwwk.', '..kwwk.kkkk.kwwk.', '..kwwkkwwwwkkwwk.',
    '..kwwkwawkwwkwwk.', '..kwwkwawkwwkwwk.', '.kwwwwwakaaakwwk.', 'kwwwwwwwkkkkwwwk.',
    'kwwwawwwwwwwwwak.', 'kwawwaakwwwwwwak.', '.kwwwwwwkwwwwak..', '..kwwwwwwwwwak...',
    '...kkaaaaaakk....', '.....kkkkkk......', '....kwwwwwwk.....', '....kaaaaaak.....', '.....kkkkkk......',
  ])
  figure.stamp(43, 79, [
    '..............kkkkkkkk...', '.............kwwwwwwwwk..', '............krraaaaarrk..',
    '...........krrrwwrrrrrk..', '.........kkrrwwrrrrrrrk..', '.......kkrrwwrrrrrkrrrk..',
    '.....kkttwwrrrrrrkrrrck..', '...kkrrrrrrrrrrrkrrrcck..', '..krrrrrrrrrrrcccccccck..',
    '.kwwwwwwwwwwwwwwwwwwwwk..', '.kaaaaaaaaaaaaaaaaaaaak..', '..kkkkkkkkkkkkkkkkkkkk...',
  ])
  figure.stamp(93, 80, [
    '...kkkkkkk.............', '..kwwwwwwwk............', '..krraaaarrk...........',
    '..krrrrrwwrrk..........', '..krrrrrrrwwrkk........', '..krrrkrrrrrwwrkk......',
    '..kcrrrkrrrrrrwwtkk....', '..kccrrrkrrrrrrrrrrkk..', '..kccccccccrrrrrrrrrrk.',
    '..kwwwwwwwwwwwwwwwwwwk.', '..kaaaaaaaaaaaaaaaaaak.', '...kkkkkkkkkkkkkkkkkk..',
  ])
}

function studio() {
  const scene = new Plate()
  const figure = new Plate('memories-float')
  const sparkles = new Plate('memories-spark')
  scene.box(0, 0, 160, 120, 'b')
  scene.disk(80, 56, 72, 'c')
  scene.disk(80, 56, 62, 'r')
  scene.disk(80, 56, 46, 't')
  for (const [x, y] of [[20, 29], [129, 26], [36, 77], [121, 82]]) {
    scene.line(79, 57, x, y, 's')
    scene.line(79, 57, x + 4, y - 3, 's')
  }
  scene.box(0, 84, 160, 36, 'i')
  scene.box(0, 84, 160, 8, 'p')
  scene.box(0, 84, 160, 1, 'a')
  laptop(scene, -11, 61)
  // A compact keyboard with a line of pads above the keys.
  scene.box(114, 72, 46, 27, 'k')
  scene.box(115, 73, 45, 22, 'v')
  for (let i = 0; i < 10; i++) {
    const left = 117 + i*4
    scene.box(left, 82, 3, 11, 'w')
    scene.box(left, 92, 3, 2, 'a')
    if (i % 3 !== 0) scene.box(left + 2, 82, 2, 6, 'k')
    scene.box(left, 77, 3, 3, i % 2 ? 'r' : 't')
    if (i % 4 === 0) sparkles.box(left, 77, 3, 3, 'l')
  }
  scene.box(42, 94, 76, 2, 'k')
  // The wired pad rests on the desk.
  scene.box(66, 93, 28, 13, 'k')
  scene.box(64, 96, 32, 12, 'k')
  scene.box(65, 96, 30, 8, 's')
  scene.box(65, 97, 30, 5, 'r')
  scene.box(66, 97, 8, 9, 'r')
  scene.box(86, 97, 8, 9, 'r')
  scene.box(68, 99, 5, 2, 'k')
  scene.box(70, 97, 1, 6, 'k')
  scene.disk(87, 101, 1, 'w')
  scene.disk(91, 99, 1, 'y')
  scene.box(73, 104, 14, 5, 'i')
  scene.box(79, 105, 2, 16, 'k')
  scene.disk(32, 22, 10, 'i')
  pixelHeart(scene, 26, 17)
  for (const [x, y] of [[43, 32], [115, 66], [137, 42], [21, 50]]) spark(sparkles, x, y)
  mascot(figure)
  return [scene, figure, sparkles]
}

// The paper and the playable version share the same maze, including the gap on the edge.
function maze(digital: boolean) {
  const scene = new Plate()
  scene.box(0, 0, 160, 120, digital ? 'i' : 'p')
  for (let i = 0; i < 10; i++) {
    scene.box(0, i * 13, 160, 1, 'v')
    scene.box(21 * i, 0, 1, 120, 'v')
  }
  if (digital) {
    scene.box(0, 90, 160, 30, 'b')
    scene.box(0, 90, 160, 2, 't')
    scene.box(23, 15, 114, 81, 'k')
    scene.box(25, 13, 110, 80, 'p')
    scene.box(26, 14, 108, 78, 'v')
    scene.box(29, 18, 102, 70, 'k')
    for (let i = 0; i < 13; i++) {
      scene.box(23 - i, 96 + i, 114 + i * 2, 1, 'a')
      if (i < 9) scene.box(29 - i, 96 + i, 102 + i * 2, 1, i % 3 ? 'v' : 'k')
    }
    scene.box(10, 109, 140, 4, 'c')
    scene.box(70, 109, 20, 2, 'w')
  } else {
    scene.box(34, 1, 104, 120, 'i')
    scene.box(29, 0, 104, 116, 'a')
    scene.box(28, 0, 104, 113, 'w')
    for (let i = 1; i < 14; i++) {
      scene.box(28, i * 8, 104, 1, 'a')
      scene.disk(31, i * 8, 1, 'p')
    }
    scene.box(37, 0, 1, 113, 's')
    for (let i = 0; i < 9; i++) scene.line(116 + i, 100, 147 + i, 35, ['k','r','t','l','l','y','o','b','k'][i])
    scene.stamp(113, 101, ['..kaaaak.', '..kaaak..','.kaaaak..','.kaaak...', 'kkkk.....','kkk......','k........'])
  }
  for (const [x,y,w,h] of [[0,0,78,2],[0,10,2,43],[76,0,2,44],[0,52,78,2],[12,1,2,21],[0,21,24,2],
    [23,11,2,32],[23,11,32,2],[42,12,2,10],[33,21,32,2],[33,21,2,13],[54,22,2,19],[44,31,2,22],
    [12,32,2,12],[34,42,11,2],[65,10,2,13],[65,31,12,2],[65,42,2,11]]) {
    scene.box(42 + x, 26 + y, w, h, digital ? 'r' : 'i')
  }
  scene.disk(48, 32, 3, digital ? 'w' : 'r')
  scene.stamp(111, 69, ['..l..','..w..','lwwwl','..w..','..l..'])
  pixelHeart(scene, 14, 9)
  spark(scene, 140, 90)
  return [scene]
}

function workbench() {
  const [scene] = sunset()
  scene.box(0, 48, 160, 72, 'i')
  for (let i = 0; i < 6; i++) {
    scene.box(0, 55 + i * 12, 160, 11, 'p')
    for (let j = i % 2; j < 14; j += 2) scene.box(j * 12, 55 + i * 12, 12, 11, 'v')
  }
  laptop(scene, 8, 52)
  laptop(scene, 104, 52)
  scene.box(53, 11, 54, 13, 'k')
  scene.box(37, 16, 86, 80, 'k')
  scene.box(39, 18, 82, 74, 'w')
  scene.box(41, 20, 78, 70, 'r')
  scene.box(41, 80, 78, 10, 'b')
  scene.box(71, 12, 18, 2, 'r')
  const knight = ['...k.........', '...kwkkk.....', '..kwwwwakk...', '.kwwkwwwaik..', 'kwwwwkwwaik..',
    'kwkik.kwaikk.', '.kk..kwwaik..', '....kwwwaikk.', '...kwwwwaik..', '...kkkkkkk...', '..kwwwwwwak..',
    '..kkkkkkkkk..', '.kwwwwwwwaak.', '.kkkkkkkkkkk.']
  knight.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '.') scene.box(55 + x * 4, 28 + y * 4, 4, 4, c)
  }))
  pixelHeart(scene, 74, 101)
  spark(scene, 50, 31)
  spark(scene, 108, 60)
  return [scene]
}

function flight() {
  const scene = new Plate()
  scene.box(0, 0, 160, 120, 'k')
  for (let i = 1; i < 95; i++) scene.box(i * 47 % 159, i * i % 119, 1, 1, i % 3 ? 'p' : 'w')
  scene.disk(32, 96, 39, 'b')
  scene.disk(28, 93, 36, 'r')
  for (let i = 0; i < 5; i++) scene.box(0, 62 + 8*i, 48 + i*3, 3, 'b')
  scene.line(0, 104, 84, 81, 'l')
  for (let i = 0; i < 8; i++) scene.line(0, 102, 77, 56 + i, i > 5 ? 'l' : 't')
  // Fill the wings and canopy along the pixel grid.
  function wedge(x: number, y: number, endX: number, endY: number, height: number, color: string) {
    for (let col = x; col < endX; col++) {
      const t = (col - x) / (endX - x)
      scene.box(col, Math.round(y + (endY - y) * t), 1, Math.ceil(height * (1 - t)), color)
    }
  }
  wedge(50, 46, 116, 34, 7, 'r')
  wedge(62, 47, 116, 34, 6, 'w')
  wedge(85, 55, 118, 36, 35, 'b')
  wedge(90, 55, 115, 43, 21, 't')
  wedge(72, 50, 130, 26, 14, 'r')
  wedge(79, 47, 130, 26, 21, 'a')
  wedge(67, 50, 130, 26, 7, 'w')
  wedge(76, 47, 130, 26, 12, 'w')
  wedge(90, 45, 112, 37, 9, 'v')
  wedge(86, 46, 112, 37, 6, 'k')
  scene.line(88, 46, 98, 43, 't')
  for (const [x, y] of [[31, 32], [78, 17], [135, 76], [113, 101]]) spark(scene, x, y)
  return [scene]
}

const illustrations = { school, city, win, studio, paper: () => maze(false), prototype: () => maze(true), workbench, flight }
export type Illustration = keyof typeof illustrations

export default function Scenes({ name }: { name: Illustration }) {
  const layers = useMemo(() => illustrations[name]().map((layer, i) => layer.render(i)), [name])
  return <svg viewBox="0 0 160 120" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"
    shapeRendering="crispEdges" aria-hidden="true">{layers}</svg>
}
