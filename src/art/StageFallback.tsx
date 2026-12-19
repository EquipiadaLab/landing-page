import mark from '../../logos/sem-tipografia.svg'
import { MascotDrawing } from './Mascot'
import type { SceneName } from './pixelStage'

const ink = '#101010', red = '#9747FF', paper = '#f8f7f2', shade = '#bdb9ab'

function Desk({ index }: { index: number }) {
  return (
    <>
      <path fill={ink} d="M38 238v82l22 5v-83m265 44v88l22 5v-95m98-53v84l19-9v-83"/>
      <path fill="#454341" d="M12 223l132-76 343 68-131 77Z"/>
      <path fill={ink} d="M12 223v17l344 69v-17Z"/>
      <path fill="#252525" d="M356 292v17l131-77v-17Z"/>
      <path fill="none" stroke={red} strokeWidth="3" d="M20 234l328 65"/>
      <path fill={ink} stroke="none" d="M81 214l124-56 225 55-86 46Z"/>
      <ellipse cx="93" cy="209" rx="38" ry="12" fill={red}/>
      <path d="M91 206L45 119l67-58" strokeWidth="10" fill="none"/>
      <path d="M91 206L45 119l67-58" strokeWidth="4" stroke={red} fill="none"/>
      <circle cx="45" cy="119" r="10" fill={red}/>
      <path d="M88 76l18-25 24 4 38 29-57 40Z" fill={red}/>
      <ellipse cx="139" cy="104" rx="35" ry="12" transform="rotate(-35 139 104)" fill={paper}/>
      <path d="M155 57l53-30 148 29 19 18v116l-55 34Z" fill={shade}/>
      <path d="M155 57l53-30 148 29-44 31Z" fill={paper}/>
      <path d="M335 102l28-17m-28 28 28-17m-28 28 28-17"/>
      <g transform="matrix(1 .2 0 1 154 55)">
        <rect y="128" x="18" width="135" height="22" rx="4" fill={shade}/>
        <rect width="169" height="137" rx="11" fill={paper}/>
        <rect x="12" y="11" width="145" height="101" rx="14" fill={ink}/>
        <rect x="17" y="16" width="135" height="91" rx="17" fill={red}/>
        <image href={mark} x={38 + 12 * index} y="26" width="70" height="70" transform={'rotate(' + (index * 12 - 12) + ' 85 61)'}/>
        <path d="M33 124h64m23-2h7m8 0h7"/>
        <circle cx="18" cy="124" r="4" fill={red} stroke="none"/>
      </g>
      <g transform="matrix(1 .2 -.9 .53 157 202)">
        <rect y="6" width="170" height="55" rx="6" fill={shade}/>
        <rect width="170" height="55" rx="5" fill={paper}/>
        <path strokeWidth="7" strokeDasharray="6 6" d="M11 11h150M11 22h150M11 33h150M11 44h31m87 0h32"/>
        <path stroke={red} strokeWidth="7" d="M50 44h69"/>
      </g>
      <path d="M398 193q39-13 28 20-4 9-25 6" strokeWidth="8" fill="none" stroke={red}/>
      <path d="M357 181l5 43q19 14 38 0l5-43Z" fill={red}/>
      <ellipse cx="381" cy="181" rx="24" ry="8" fill={ink} stroke={red}/>
      <path d="M373 199h4l4 5 4-5h4v7l-8 8-8-8Z" fill={paper} stroke="none"/>
    </>
  )
}

function Cartridge() {
  return (
    <g transform="rotate(-14 250 200)">
      <path d="M103 320V73l15-17h258l21 19v253l-12 16H123Z" fill={shade}/>
      <rect x="103" y="56" width="273" height="270" rx="12" fill={paper}/>
      <path d="M105 112h269M129 75h220m-220 18h220"/>
      <rect x="126" y="127" width="226" height="145" rx="9" fill={red}/>
      <path d="M129 197l220-42v36l-220 46Z" fill={paper} stroke="none"/>
      <image href={mark} x="182" y="143" width="113" height="113" transform="rotate(9 239 200)"/>
      <path d="M142 326v-35h193v35Z" fill={ink}/>
      <path d="M154 309h174" stroke={shade} strokeWidth="21" strokeDasharray="8 7"/>
    </g>
  )
}

function Pad() {
  const outline = 'M132 91Q77 89 60 144L29 266Q18 325 67 330Q94 332 126 286L160 246H341L397 311Q441 351 467 304Q478 285 465 249L437 138Q417 84 366 91Z'
  return (
    <g transform="rotate(-11 250 200)">
      <path d="M91 113V87q0-16 18-16h58v42m170 0V71h55q18 0 18 16v26" fill={ink}/>
      <path d={outline} transform="translate(5 12)" fill={shade}/>
      <path d={outline} fill={paper}/>
      <circle cx="128" cy="168" r="57" fill={shade}/>
      <path d="M114 128h28v26h27v28h-27v27h-28v-27H87v-28h27Z" fill={ink}/>
      <image href={mark} x="221" y="110" width="58" height="58" transform="rotate(7 250 139)"/>
      <path d="M215 198l20-6m31 6 20-6" strokeWidth="10" strokeLinecap="round"/>
      {[[335,168],[372,134],[409,168],[372,202]].map(([x,y]) =>
        <circle key={x+y} cx={x} cy={y} r="17" fill={x > 372 || y > 168 ? red : ink}/>)}
      {[180,320].map(x => <g key={x}>
        <circle cx={x} cy="244" r="42" fill={shade}/>
        <circle cx={x} cy="239" r="29" fill="#434341"/>
        <circle cx={x} cy="233" r="23" fill={ink}/>
      </g>)}
    </g>
  )
}

function Tape() {
  return (
    <g transform="rotate(12 250 200)">
      <rect x="52" y="88" width="404" height="246" rx="16" fill="#992329"/>
      <rect x="44" y="72" width="404" height="246" rx="16" fill={red}/>
      <rect x="68" y="90" width="356" height="166" rx="11" fill={paper}/>
      <image x="83" y="100" width="43" height="43" href={mark}/>
      <path d="M143 112h245m-245 17h206M71 217h349" fill="none"/>
      <rect x="106" y="149" width="280" height="85" rx="42" fill={ink}/>
      <rect x="197" y="178" width="98" height="28" fill={shade}/>
      {[150,342].map(x => <g key={x}>
        <circle cx={x} cy="191" r="33" fill={paper}/>
        <circle cx={x} cy="191" r="19" strokeDasharray="9 6" strokeWidth="10" fill="#383836"/>
      </g>)}
      <path d="M113 317l16-47h234l16 47Z" fill="#6528C7"/>
      <path d="M157 297h16m146 0h16" strokeWidth="13"/>
    </g>
  )
}

export default function StageFallback({ scene, index }: { scene: SceneName; index: number }) {
  if (scene === 'mascot') return <MascotDrawing/>
  if (scene === 'letter') return <svg viewBox="0 0 500 400" aria-hidden="true" stroke={ink} strokeWidth="7" strokeLinejoin="round">
    <g transform="rotate(-9 250 200)">
      <path d="M61 161L250 40L439 161V360H61Z" fill="#6528C7"/>
      <rect x="104" y="41" width="292" height="271" rx="8" fill="#f8f7f2"/>
      <image x="185" y="79" width="130" height="130" href={mark}/>
      <path fill="#f8f7f2" d="M61 161L250 270L439 161V360H61Z"/>
      <path fill="none" d="M61 360L215 254M439 360L285 254"/>
      <circle cx="250" cy="270" r="38" fill="#9747FF"/>
    </g>
  </svg>
  return (
    <svg viewBox="0 0 500 400" aria-hidden="true" stroke={ink} strokeLinejoin="round" strokeWidth={scene === 'studio' ? 4 : 6}>
      {scene === 'studio' ? <Desk index={index % 3}/> : index === 0 ? <Cartridge/> : index === 1 ? <Pad/> : <Tape/>}
    </svg>
  )
}
