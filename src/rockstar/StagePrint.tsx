import { memo } from 'react'
import { Spark } from '../art/Print'

function Cabinet({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ')'} stroke="#0c0812" strokeWidth="7">
      <rect width="162" height="291" rx="8" fill="#7238bc"/>
      <rect x="10" y="12" width="148" height="272" rx="5" fill="#221437"/>
      {[86,211].map(center => <g key={center}>
        <circle cx="83" cy={center} r="59" fill="#0c0812" stroke="#542f77"/>
        <circle cx="83" cy={center} r="49" fill="#42216f"/>
        <circle cx="83" cy={center} r="38" fill="url(#live-dots)" strokeWidth="3"/>
        <circle cx="83" cy={center} r="19" fill="#120f1a"/>
        <path d={'M48 ' + (center + 32) + 'q36 34 70 -1'} strokeWidth="4" fill="none" stroke="#9461e8"/>
      </g>)}
    </g>
  )
}

// Cut paper bolts, offset half-tones and two printed speaker stacks.
export const StagePrint = memo(function StagePrint() {
  return (
    <g>
      <defs>
        <pattern id="live-dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <circle cx="4.5" cy="4.5" r="3" fill="#190d28"/>
        </pattern>
      </defs>
      <path fill="#7537ed" d="M20 376 138 287 45 150 208 192 207 55 289 137 405 21 410 135 620 63 576 229 688 249 581 346 697 472 524 477 477 622 335 538 171 617 215 518 33 568 127 429Z"/>
      <circle cx="347" cy="329" r="279" fill="#f13c93"/>
      <circle cx="347" cy="329" r="274" fill="url(#live-dots)"/>
      <Cabinet x={419} y={209} angle={11}/>
      <Cabinet x={40} y={297} angle={-15}/>
      <g fill="#e1ff3e" className="amp-bolts">
        <path d="M136 44 228 87 216 171 275 159 221 330 199 222 149 234Z"/>
        <path d="M661 75 565 102 518 221 579 208 532 330 676 138 606 164Z"/>
        <path d="M40 144 117 192 97 201 145 257 38 197 68 190Z"/>
      </g>
      <path fill="#fff8e6" d="m481 90 10-44 10 34 39-1-31 24 15 39-35-23-34 17 13-33-25-18Z"/>
      <Spark x={117} y={269} size={50}/>
      <Spark x={643} y={338} size={45}/>
      <Spark x={260} y={64} size={30} angle={13}/>
      <path d="M35 383 93 360M24 366 106 348M555 436 690 407M551 461 707 419" fill="none" strokeWidth={5} stroke="#f5ff86"/>
    </g>
  )
})
