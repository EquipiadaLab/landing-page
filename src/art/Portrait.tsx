import { useId } from 'react'
import logo from '../../logos/sem-tipografia.svg'
import { Spark } from './Print'

export default function Portrait({ index }: { index: number }) {
  const dots = useId()
  const red = index % 2 ? '#9747FF' : '#f8f7f2'
  return (
    <svg viewBox="0 0 300 275" aria-hidden="true">
      <defs>
        <pattern id={dots} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle r="2.3" cx="4.5" cy="4.5" fill="#101010"/>
        </pattern>
      </defs>
      <circle cx="153" cy="163" r="119" fill={`url(#${dots})`} opacity=".45"/>
      <g transform={`rotate(${[-11, 9, -7, 8, -6, 7, -8, 6, -5, 9][index] ?? 0} 150 150)`}>
        <path d="M25 331Q55 226 151 226Q248 226 275 331Z" fill="#101010"/>
        <rect x="56" y="56" rx="36" width="188" height="188" fill={red}/>
        <image x="61" y="61" width="178" height="178" href={logo}/>
        {index === 0 && (
          <g stroke="#101010" strokeWidth="6" fill="#f8f7f2" strokeLinejoin="round">
            <path d="M94 68L79 8L116 30L137 5L154 35L194 17L178 68Z"/>
            <path d="M94 52H182"/>
            <path d="M138 26l-8 11 8 9 8-9Z" fill="#9747FF" stroke="none"/>
          </g>
        )}
        {index === 3 && (
          <g stroke="#101010" strokeWidth="5" fill="#9747FF">
            <path d="M51 141V99Q51 19 153 18Q249 18 249 109V134H233V110Q233 37 153 37Q67 38 67 109V141Z"/>
            <rect x="29" y="104" width="43" height="80" rx="18"/>
            <rect x="228" y="104" width="43" height="80" rx="18"/>
            <path d="M50 115V171M248 115V171"/>
          </g>
        )}
        {index === 2 && (
          <g stroke="#101010" strokeWidth="6" fill="#f8f7f2">
            <path d="M78 132V97H95L108 105H135L149 110L168 101H199L222 89V132L204 152L173 150L145 128L127 151H99Z"/>
            <path fill="#101010" d="M90 113H137L119 139H101ZM160 111L210 104L201 136L180 138Z"/>
            <path d="M97 116L111 131M173 114L187 129" stroke="#f8f7f2"/>
          </g>
        )}
        {index === 1 && (
          <g fill="#9747FF" stroke="#101010" strokeWidth="6">
            <path d="M58 94Q58 19 136 18Q212 16 224 84Z"/>
            <path d="M64 78Q228 43 278 99L273 112Q174 85 64 103Z"/>
            <path d="M146 32L156 46L173 46L163 56L165 65L134 68L125 48L138 48Z" fill="#f8f7f2" strokeWidth="4"/>
          </g>
        )}
        {index === 4 && (
          <g stroke="#101010" strokeWidth="6" strokeLinejoin="round">
            <path fill="#f8f7f2" d="M76 69 96 15 149 29 199 11 224 76Z"/>
            <path fill="#9747FF" d="M76 65 83 47Q156 61 214 46L222 69Z"/>
            <path fill="#101010" d="M28 79Q144 42 272 79Q193 98 28 79Z"/>
            <circle cx="179" cy="118" r="36" fill="#9747FF" stroke="#f8f7f2"/>
            <circle cx="179" cy="118" r="26" fill="#101010"/>
            <path d="M170 106 188 124M186 105 192 111M208 143Q248 183 236 206" stroke="#f8f7f2" fill="none" strokeLinecap="round"/>
          </g>
        )}
        {index === 5 && (
          <g stroke="#101010" strokeWidth="6" strokeLinejoin="round">
            <path fill="#f8f7f2" d="M51 83V49Q51 39 61 39H239Q249 39 249 49V83Z"/>
            <path d="M64 61H74M82 61H92M100 61H110" strokeWidth="10"/>
            <path fill="#9747FF" d="M127 55H229V68H127Z" strokeWidth="4"/>
            <path stroke="#101010" strokeWidth="10" d="M194 21 265 58 236 67 254 96 232 108 215 79 197 102Z"/>
            <path fill="#f8f7f2" d="M194 21 265 58 236 67 254 96 232 108 215 79 197 102Z"/>
          </g>
        )}
        {index === 6 && (
          <g stroke="#101010" strokeWidth="7" strokeLinejoin="round">
            <path fill="none" d="M43 126V54L23 38M253 126V54L271 38"/>
            <g fill="#9747FF">
              <circle cx="24" cy="33" r="14"/><circle cx="272" cy="33" r="14"/>
              <rect x="23" y="102" width="41" height="61" rx="9"/>
              <rect x="235" y="102" width="41" height="61" rx="9"/>
            </g>
            <rect x="103" y="13" width="94" height="57" rx="10" fill="#101010"/>
            <path stroke="#f8f7f2" d="M123 28 139 42 123 56M149 55H178" fill="none"/>
          </g>
        )}
        {index === 7 && (
          <g stroke="#101010" strokeWidth="6" strokeLinejoin="round">
            <path fill="#f8f7f2" d="M109 30 150 7 191 30 150 54Z"/>
            <path fill="#9747FF" d="M109 30 150 54V98L109 74Z"/>
            <path fill="#6528C7" d="M191 30 150 54V98L191 74Z"/>
            <path stroke="#f8f7f2" strokeWidth="5" d="M120 48V67L134 75" fill="none"/>
            <path d="M91 39Q46 61 92 79M210 39Q258 58 209 79" fill="none" strokeLinecap="round"/>
            <path stroke="#f8f7f2" d="M85 82Q146 114 217 77" fill="none" strokeLinecap="round"/>
          </g>
        )}
        {index === 8 && (
          <g stroke="#101010" strokeWidth="6" fill="#9747FF" strokeLinejoin="round">
            <path d="M64 82Q67 22 127 17H174Q235 22 237 82Z"/>
            <path d="M125 75 120 10H180L175 75"/>
            <rect x="46" y="70" width="209" height="21" rx="9"/>
            <path d="M89 49 84 67M209 49 214 67" strokeLinecap="round"/>
            <g fill="#f8f7f2" stroke="none">
              <circle cx="137" cy="29" r="5"/><circle cx="163" cy="29" r="5"/>
              <circle cx="150" cy="42" r="5"/>
              <circle cx="137" cy="55" r="5"/><circle cx="163" cy="55" r="5"/>
            </g>
          </g>
        )}
        {index === 9 && (
          <g stroke="#101010" strokeWidth="6" strokeLinejoin="round">
            <path fill="none" d="M48 144V95Q48 25 150 25T252 95V144"/>
            <rect x="87" y="22" width="126" height="61" rx="9" fill="#f8f7f2"/>
            <path fill="#9747FF" d="M87 48H213V69H87Z"/>
            <path fill="#101010" d="M115 22L125 9H164L174 22Z"/>
            <circle cx="145" cy="55" r="30" fill="#101010"/>
            <circle cx="145" cy="55" r="19" fill="#252525" stroke="#f8f7f2" strokeWidth="4"/>
            <circle cx="138" cy="48" r="6" fill="#f8f7f2" stroke="none"/>
            <path d="M184 35H200"/>
            <path fill="#f8f7f2" d="M36 109H64V152H36ZM236 109H264V152H236Z"/>
          </g>
        )}
      </g>
      <Spark x={index % 2 ? 50 : 252} y={index % 2 ? 55 : 59} size={39} color={index % 2 ? '#101010' : '#f8f7f2'}/>
    </svg>
  )
}
