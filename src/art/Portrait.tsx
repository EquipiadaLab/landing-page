import { useId } from 'react'
import logo from '../../logos/sem-tipografia.svg'
import { Spark } from './Print'

export default function Portrait({ index }: { index: number }) {
  const dots = useId()
  const red = index % 2 ? '#ff3838' : '#f8f7f2'
  return (
    <svg viewBox="0 0 300 275" aria-hidden="true">
      <defs>
        <pattern id={dots} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
          <circle r="2.3" cx="4.5" cy="4.5" fill="#101010"/>
        </pattern>
      </defs>
      <circle cx="153" cy="163" r="119" fill={`url(#${dots})`} opacity=".45"/>
      <g transform={`rotate(${[-11, 8, -7, 9][index % 4]} 150 150)`}>
        <path d="M25 331Q55 226 151 226Q248 226 275 331Z" fill="#101010"/>
        <rect x="56" y="56" rx="36" width="188" height="188" fill={red}/>
        <image x="61" y="61" width="178" height="178" href={logo}/>
        {index % 4 === 0 ? (
          <g stroke="#101010" strokeWidth="6" fill="#f8f7f2" strokeLinejoin="round">
            <path d="M94 68L79 8L116 30L137 5L154 35L194 17L178 68Z"/>
            <path d="M94 52H182"/>
            <path d="M138 26l-8 11 8 9 8-9Z" fill="#ff3838" stroke="none"/>
          </g>
        ) : index % 4 === 1 ? (
          <g stroke="#101010" strokeWidth="5" fill="#ff3838">
            <path d="M51 141V99Q51 19 153 18Q249 18 249 109V134H233V110Q233 37 153 37Q67 38 67 109V141Z"/>
            <rect x="29" y="104" width="43" height="80" rx="18"/>
            <rect x="228" y="104" width="43" height="80" rx="18"/>
            <path d="M50 115V171M248 115V171"/>
          </g>
        ) : index % 4 === 2 ? (
          <g stroke="#101010" strokeWidth="6" fill="#f8f7f2">
            <path d="M78 132V97H95L108 105H135L149 110L168 101H199L222 89V132L204 152L173 150L145 128L127 151H99Z"/>
            <path fill="#101010" d="M90 113H137L119 139H101ZM160 111L210 104L201 136L180 138Z"/>
            <path d="M97 116L111 131M173 114L187 129" stroke="#f8f7f2"/>
          </g>
        ) : (
          <g fill="#ff3838" stroke="#101010" strokeWidth="6">
            <path d="M58 94Q58 19 136 18Q212 16 224 84Z"/>
            <path d="M64 78Q228 43 278 99L273 112Q174 85 64 103Z"/>
            <path d="M146 32L156 46L173 46L163 56L165 65L134 68L125 48L138 48Z" fill="#f8f7f2" strokeWidth="4"/>
          </g>
        )}
      </g>
      <Spark x={index % 2 ? 50 : 252} y={index % 2 ? 55 : 59} size={39} color={index % 2 ? '#101010' : '#f8f7f2'}/>
    </svg>
  )
}
