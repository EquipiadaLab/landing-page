import { memo } from 'react'
import emblem from '../../logos/sem-tipografia.svg'
import { aim, fallTime, letterAt, mailboxAt, planeAt, rim, routes, type Flight } from './flight'

const paper = '#f8f7f2'
const ink = '#101010'
const red = '#ff3838'

// Three passes across the skyline keep the drop zone free of foreground detail.
const Skyline = memo(function Skyline() {
  return (
    <g>
      <defs>
        <pattern id="air-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
          <circle cx="3" cy="3" r="1.5" fill="#b51e2b"/>
        </pattern>
        <pattern id="windows" width="14" height="18" patternUnits="userSpaceOnUse">
          <path d="M4 2H9V13H4Z" fill="#f8f7f2" opacity=".24"/>
        </pattern>
        <path id="cloud" d="M0 0Q0-11 17-11C22-36 55-39 63-17Q86-24 92-7Q111-7 111 0Z"/>
        <path id="city" d="M0 214H18V193H39V180H51V193H66V229H98V209H124V189H150V232H176V211H220V238H277V199H330V233H387V218H408V237H469V201H490V188H501V201H527V229H568V182H600V219H616V196H640V330H0Z"/>
      </defs>
      <rect width="640" height="340" fill="#e8e3d6"/>
      <circle cx="471" cy="132" r="88" fill={red}/>
      <circle cx="471" cy="132" r="88" fill="url(#air-dots)"/>
      <g fill={paper}>
        <use href="#cloud" transform="translate(-42 75) scale(1.7)"/>
        <use href="#cloud" transform="translate(170 118) scale(.68)"/>
        <use href="#cloud" transform="translate(373 91) scale(.85)"/>
        <use href="#cloud" transform="translate(527 146) scale(1.4)"/>
        <path d="M400 154H634M475 165H565M42 141H161M0 152H85" stroke={paper} strokeWidth="4"/>
      </g>
      <path d="M0 185 75 158 136 202 231 151 291 186 350 169 399 202 512 148 568 193 640 161V340H0Z" fill="#b9b5ab"/>
      <use href="#city" fill="#595957"/>
      <use href="#city" fill="url(#windows)"/>
      <path d="M0 177H46V256H94V249H155V272H213V238H267V274H389V245H445V269H541V234H590V205H640V340H0Z" fill="#252525"/>
      <path d="M14 177V143M4 151H25M9 158H21M610 206V169M599 172H622M603 179H616" fill="none" stroke={ink} strokeWidth="3"/>
      <path d="M0 320H640V340H0Z" fill={ink}/>
      <path d="M0 322H640" stroke={paper} strokeWidth="3" strokeDasharray="22 14" opacity=".45"/>
    </g>
  )
})

const Plane = memo(function Plane() {
  return (
    <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-63-14H-92M-59-4H-108M-62 7H-82" strokeWidth="3"/>
      <g transform="translate(-16 -39) rotate(-9)">
        <rect width="34" height="33" rx="7" fill={ink}/>
        <image href={emblem} width="34" height="34"/>
      </g>
      <path d="M17-9V-27Q37-27 35-9Z" fill={paper}/>
      <path d="M-57-31H-42L-29-9H42Q56 6 42 18H6L-55 5Z" fill={red}/>
      <path d="M-47-21-44-16M-42-2H-27M-15-1H-3" stroke={paper}/>
      <path d="M31-10H43V18H31ZM15 6-24 24H-38L-13 6Z" fill={paper}/>
      <circle cx="50" cy="4" r="7" fill={red}/>
      <path className="propeller" d="M54-19V27" strokeWidth="6"/>
    </g>
  )
})

function Mailbox({ width, delivered }: { width: number; delivered: boolean }) {
  const left = -width / 2
  return (
    <g stroke={ink} strokeWidth="4" strokeLinejoin="round">
      <circle cx={left + 18} cy="53" r="9" fill={ink} stroke={paper} strokeWidth="3"/>
      <circle cx={-left - 18} cy="53" r="9" fill={ink} stroke={paper} strokeWidth="3"/>
      <rect x={left + 4} width={width - 8} height="48" rx="6" fill={red}/>
      <path d={`M${left + 8} 38h${width - 16}v7H${left + 8}Z`} stroke="none" fill="#b51e2b"/>
      <rect x={left - 2} y="-5" width={width + 4} height="12" rx="4" fill={ink} stroke={paper} strokeWidth="3"/>
      <rect x="-17" y="15" width="34" height="22" rx="2" fill={paper} strokeWidth="3"/>
      <path d="M-15 17 0 28 15 17" fill="none" strokeWidth="3"/>
      <path d="M-13-27 0-14 13-27" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round"/>
      <path d="M-13-27 0-14 13-27" fill="none" stroke={delivered ? red : paper} strokeWidth="5" strokeLinecap="round"/>
      {delivered && <path d="M-46-25-56-42M-29-42-32-57M29-42 32-57M46-25 56-42" stroke={paper} strokeWidth="6" strokeLinecap="round"/>}
    </g>
  )
}

export default function AirScene({ flight }: { flight: Flight }) {
  const { time, route, letter, result } = flight
  const plane = planeAt(route, time)
  const mail = letter ?? aim(route, time)
  const position = letterAt(mail, time)
  const hit = result === 'hit' || result === 'won'
  const rotation = letter ? Math.sign(mail.vx) * Math.min(24, (time - mail.start) * 36) : 0
  return (
    <svg className="air-scene" viewBox="0 0 640 340" aria-hidden="true">
      <Skyline/>
      <g transform={`translate(${plane.x} 62) scale(${plane.vx < 0 ? -1 : 1} 1)`}>
        <Plane/>
      </g>
      {!letter && [.39, .53, .65].map((portion, i) => {
        const dot = letterAt(mail, time + fallTime * portion)
        return <circle key={i} cx={dot.x} cy={dot.y} r={4 - i * .6} fill={ink} opacity={.74 - i * .13}/>
      })}
      {!hit && <g transform={`translate(${position.x} ${position.y}) rotate(${rotation})`} stroke={ink} strokeWidth="3.5">
        <rect x="-21" y="-14" width="42" height="28" rx="3" fill={paper}/>
        <path d="M-19-12 0 2 19-12" strokeLinejoin="round" fill="none"/>
        <circle cy="2" r="5" stroke="none" fill={red}/>
      </g>}
      <g transform={`translate(${mailboxAt(route, time)} ${rim})`}>
        <Mailbox width={routes[route].width} delivered={hit}/>
      </g>
    </svg>
  )
}
