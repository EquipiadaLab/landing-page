import { Skull } from 'lucide-react'
import mark from '../../logos/sem-tipografia.svg'
import { Orbits } from '../games/Experiments'
import type { Experiment } from '../content'
import { Spark } from './Print'

function Cards() {
  return (
    <>
      <defs>
        <pattern id="card-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle cx="3" cy="3" r="2.3" fill="#101010"/>
        </pattern>
      </defs>
      <circle cx="235" cy="192" r="155" fill="url(#card-dots)" opacity=".6"/>
      <g transform="translate(130 177) rotate(-20)" stroke="#101010" strokeWidth="6" strokeLinejoin="round">
        <rect x="-68" y="-114" rx="17" width="158" height="226" fill="#101010" transform="translate(5 9)"/>
        <rect x="-68" y="-114" rx="17" width="158" height="226" fill="#f8f7f2"/>
        <path d="M-50-61V-90H-39V-100H-14V-90H0V-59L-27-32Z" stroke="none" fill="#101010" transform="translate(-23 -37) scale(.56)"/>
        <Skull x="-46" y="-63" color="#101010" width="122" height="122" strokeWidth="2.6"/>
      </g>
      <g transform="translate(268 188) rotate(12)" stroke="#101010" strokeWidth="6">
        <rect x="-80" y="-122" rx="18" width="171" height="236" fill="#101010" transform="translate(5 9)"/>
        <rect x="-80" y="-122" rx="18" width="171" height="236" fill="#f8f7f2"/>
        <g fill="#ff3838" stroke="none">
          <path d="M-59 -86h10v-9h12v10h-9v10h-12Z"/>
          <path d="M-59 -86h10v-9h12v10h-9v10h-12Z" transform="rotate(180 6 -3)"/>
          <path d="M2 0H5V1H6V2H7V1H8V0H11V1H12V2H13V5H12V6H11V7H10V8H9V9H8V10H7V11H6V10H5V9H4V8H3V7H2V6H1V5H0V2H1V1H2Z" transform="translate(-53 -55) scale(9)"/>
          <path d="M-37-38h19v10h-9v10h-10Z" fill="#f8f7f2"/>
        </g>
      </g>
      <Spark x={42} y={88} size={37} angle={-12}/>
      <Spark x={396} y={247} size={46}/>
    </>
  )
}

function Vinyl() {
  return (
    <>
      <g>
        {Array.from({length: 42}, (_, i) => {
          const h = 12 + 32 * (1 + Math.sin(i * .8)) + Math.abs(84 * Math.sin(i * 317))
          return <rect key={i} fill="#ff3838" x={i * 11} y={180 - h / 2} width="6" height={h} rx="3"/>
        })}
      </g>
      <g className="record">
        <circle cx="225" cy="180" r="144" fill="#101010" stroke="#f8f7f2" strokeWidth="5"/>
        {Array.from({length: 13}, (_, i) =>
          <circle key={i} cx="225" cy="180" r={70 + i * 5.5} stroke="#424240" strokeWidth="2" fill="none"/>
        )}
        <path fill="#f8f7f2" opacity=".23" d="M149 67Q169 54 209 44L222 180L300 292Q288 306 245 314Z"/>
        <circle cx="225" cy="180" r="61" fill="#ff3838" stroke="#101010" strokeWidth="3"/>
        <image x="187" y="142" width="76" height="76" href={mark} transform="rotate(-14 225 180)"/>
      </g>
      <Spark x={366} y={74} size={64}/>
      <Spark x={73} y={276} size={44}/>
      <Spark x={99} y={297} size={20}/>
    </>
  )
}

export function ProjectArt({ id }: { id: Experiment }) {
  if (id === 'orbit') return <Orbits variant={0} x={.9} y={.82}/>
  return (
    <svg viewBox="0 0 450 360" aria-hidden="true">
      {id === 'memory' ? <Cards/> : <Vinyl/>}
    </svg>
  )
}
