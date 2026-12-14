import mark from '../../logos/sem-tipografia.svg?raw'

const paper = '#f8f7f2'
const ink = '#101010'

// Bake the actual logo into the low-resolution labels before the very first frame,
// including on devices that only render on demand.
export function logo(c: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const svg = new DOMParser().parseFromString(mark, 'image/svg+xml').documentElement
  const unit = size / Number(svg.getAttribute('viewBox')!.split(' ')[2])
  c.save()
  c.translate(x, y)
  c.scale(unit, unit)
  for (const node of svg.querySelectorAll('rect,path,circle')) {
    const value = (name: string) => Number(node.getAttribute(name))
    c.fillStyle = node.classList.contains('cls-1') ? paper : ink
    if (node.tagName === 'path') c.fill(new Path2D(node.getAttribute('d')!))
    else {
      c.beginPath()
      if (node.tagName === 'circle') c.arc(value('cx'), value('cy'), value('r'), 0, Math.PI * 2)
      else c.roundRect(0, 0, value('width'), value('height'), value('rx'))
      c.fill()
    }
  }
  c.restore()
}
