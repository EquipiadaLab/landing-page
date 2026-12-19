import { memo, useId } from 'react';

export function Spark({ x, y, size, color = '#f8f7f2', angle = 0 }: { x: number; y: number; size: number; color?: string; angle?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size / 100})`}>
      <path className="spark" d="M0 -62Q2 -8 46 0Q3 6 0 62Q-4 6 -46 0Q-4 -6 0 -62Z" fill={color} />
    </g>
  )
}

// A deterministic screen print. Vary the density, not the layout on each render.
function flecks(count: number, outer: boolean) {
  let seed = 59
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  let d = ''
  for (let i = 0; i < count; i++) {
    const a = random() * Math.PI * 2
    const r = outer ? 251 + Math.pow(random(), 3) * 98 : 184 + random() * 82
    const x = Math.round(370 + Math.cos(a) * r)
    const y = Math.round(316 + Math.sin(a) * r * .95)
    const w = (.36 + 2.8 * Math.pow(random(), 6)).toFixed(1)
    d += `M${x} ${y}l${w} 0 0 ${w} -${w} 0Z`
  }
  return d
}

const redFlecks = flecks(660, true)
const inkFlecks = flecks(850, false)

export const Backdrop = memo(function Backdrop() {
  const uid = useId()
  return (
    <>
      <defs>
        <pattern id={uid+'tone'} x="0" y="0" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="4.5" cy="4.5" r="3.1" fill="#101010" />
        </pattern>
        <pattern id={uid+'red-tone'} x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="4" cy="4" r="2.3" fill="#9747FF"/>
        </pattern>
        <linearGradient id={uid+'fade'} x1="0" y1="0" x2="0.88" y2="1">
          <stop stopColor="#fff"/>
          <stop offset=".4" stopColor="#000"/>
          <stop offset=".6" stopColor="#000"/>
          <stop offset="1" stopColor="#fff"/>
        </linearGradient>
        <mask id={uid+'tone-mask'}><circle cx="370" cy="316" r="261" fill={`url(#${uid}fade)`}/></mask>
      </defs>
      <g fill="#9747FF">
        <path d="M115 276Q124 172 243 97L218 118Q296 62 383 61Q483 55 548 125L528 101Q611 151 630 256L619 221Q651 312 611 402L631 366Q603 473 512 524L539 500Q448 584 308 563L329 560Q225 552 148 464L189 485Q93 409 115 276Z"/>
        <path fill={`url(#${uid}red-tone)`} d="M81 250Q102 133 240 83L179 232ZM478 528L661 299Q651 490 478 528Z"/>
        <path d="M123 203Q192 57 352 60Q215 70 123 203ZM185 133Q224 88 284 71L238 94ZM555 475Q642 400 643 300Q664 421 508 522L570 462ZM162 225L49 245L177 194L32 214L217 165ZM542 374L696 318L566 397L666 374L527 445ZM509 460L659 425L522 481Z"/>
        <path d={redFlecks} />
        <circle cx="158" cy="132" r="5"/><circle cx="148" cy="140" r="2.7"/><circle cx="650" cy="335" r="5"/>
      </g>
      <circle cx="370" cy="316" r="256" fill={`url(#${uid}tone)`} mask={`url(#${uid}tone-mask)`} opacity=".85"/>
      <path d={inkFlecks} fill="#101010" opacity=".76"/>
      <path fill="#101010" d="M80 280L175 247L91 261ZM38 323L154 277L114 301L199 282ZM174 146L244 163L190 138ZM530 152L594 96L582 78L550 88L581 88ZM492 540L612 463L563 510ZM492 553L696 471L498 531ZM239 515L120 530L173 542L123 556L288 539ZM558 343L673 291L608 307Z"/>
      <g fill="#f8f7f2">
        <path d="M57 277L173 244L129 263ZM79 203L155 192L104 204ZM100 296L164 273L133 288ZM591 384L705 348L648 371ZM633 401L681 382L661 395Z"/>
        <path d="M191 136L133 83L197 121ZM212 114L195 65L226 105ZM172 146L124 134L169 157Z"/>
      </g>
      <path d="M680 233L655 264M652 237L680 259" stroke="#9747FF" strokeWidth="8" strokeLinecap="square"/>
      <path d="M69 396L45 423M41 400L72 417" stroke="#f8f7f2" strokeWidth="6"/>
      <Spark x={86} y={161} size={45} angle={-12}/>
      <Spark x={454} y={39} size={35} angle={8}/>
      <Spark x={678} y={191} size={25}/>
      <Spark x={158} y={282} size={35}/>
      <Spark x={386} y={495} size={49} angle={10}/>
      <Spark x={419} y={475} size={21} angle={10}/>
      <Spark x={68} y={515} size={34} color="#9747FF" />
    </>
  )
})
