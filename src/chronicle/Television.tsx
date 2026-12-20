import { useEffect, useRef, useState } from 'react'

import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import Scenes from './Scenes'
import type { Chapter } from './chapters'

const ink = '#100f14'
const red = '#9747FF'
const ivory = '#f8f7f2'

function Spark({ x, y, size, color = ivory }: { x: number; y: number; size: number; color?: string }) {
  return <path transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}
    d="M0 -1 Q.08 -.1 .8 0 Q.08 .08 0 1 Q-.08 .1 -.8 0 Q-.08 -.1 0 -1" fill={color}/>
}

function Backdrop() {
  return (
    <svg aria-hidden="true" className="tube-splash" viewBox="0 0 700 560">
      <defs>
        <pattern id="ink-spots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle r="1.4" cx="3.5" cy="3.5" fill="#150e14"/>
        </pattern>
      </defs>
      <defs><path id="backflash" d="M47 462L97 379L-8 374L101 302L14 251L103 229L25 107L184 154L145 28L279 119L320 67L368 138L497 55L486 133L668 66L604 208L709 198L617 285L706 334L572 363L674 468L532 441L552 509L385 453L248 530L239 470L150 520L164 424Z"/></defs>
      <use href="#backflash" fill={red}/>
      <use href="#backflash" fill="url(#ink-spots)" opacity=".48" transform="translate(-8 8)"/>
      <g className="tube-sparks">
        <Spark x={88} y={93} size={30}/>
        <Spark x={129} y={67} size={12} color={red}/>
        <Spark x={648} y={107} size={24}/>
        <Spark x={651} y={467} size={34}/>
        <Spark x={601} y={507} size={14} color={red}/>
        <Spark x={55} y={437} size={18}/>
      </g>
      <g fill="none" stroke={ivory} strokeWidth="5" strokeLinecap="round">
        <path d="M38 184L15 169 M45 165L28 143 M52 205L7 194"/>
        <path d="M632 374L666 387 M639 356L691 361"/>
      </g>
    </svg>
  )
}

function Antenna() {
  return (
    <g stroke={ink} strokeLinejoin="round">
      <path fill="#39383b" strokeWidth="6" d="M275 111Q275 62 334 62T395 111Z"/>
      <path d="M288 86H378L388 99H280Z" fill="#777478" strokeWidth="3"/>
      <path d="M317 80L211 15 M347 79L455 7" strokeWidth="12"/>
      <path d="M317 80L211 15 M347 79L455 7" strokeWidth="6" stroke={ivory}/>
      <path d="M317 81L260 46 M347 80L400 44" strokeWidth="9" stroke="#928e85"/>
      <circle cx="211" cy="15" r="10" fill={red} strokeWidth="4"/>
      <circle cx="455" cy="7" r="10" fill={red} strokeWidth="4"/>
    </g>
  )
}

// The VCR is separate from the screen so its label and counter stay sharp.
function Deck({ channel, tape, back }: { channel: number; tape: string; back: boolean }) {
  const { t } = useTranslation()
  const label = back
    ? t('chronicle.tvTapeZero')
    : t('chronicle.tvTapeLabel', { number: channel + 1, tape: tape.toUpperCase() })
  return (
    <g stroke={ink} strokeLinejoin="round">
      <path fill={ink} d="M130 514H181V535H130ZM497 514H550V535H497Z"/>
      <path fill="#27262c" strokeWidth="6" d="M94 450L125 407H595L607 423V495L569 526H103Q94 526 94 515Z"/>
      <path fill="#66646b" strokeWidth="4" d="M95 449L131 413H597L568 450Z"/>
      {Array.from({length: 5}, (_, i) => <path key={i} d={'M579 ' + (464 + i*10) + 'l21 -17'} strokeWidth="6"/>)}
      <rect x="92" y="449" width="480" height="78" rx="9" fill="#3e3d43" strokeWidth="6"/>
      <path fill="#68676d" stroke="none" d="M100 454H565V461H100Z"/>
      <rect x="111" y="465" width="257" height="45" fill="#1e1f21" rx="5" strokeWidth="3"/>
      <g transform="rotate(-1 235 485)" stroke="none">
        <path d="M122 470H355L351 475L356 480L353 486L357 496L352 503H120L124 497L119 490L123 485L120 479Z" fill="#f6edd2"/>
        <text x="238" y="494" textAnchor="middle" fontFamily="Permanent Marker" fontSize={label.length > 18 ? 17.5 : 22} fill={ink}>
          {label}
        </text>
      </g>
      <rect x="387" y="465" width="80" height="43" fill={ink} rx="4" strokeWidth="3"/>
      <text x="427" y="494" textAnchor="middle" fill="#b980ff" stroke="none" fontSize="20" fontFamily="monospace" fontWeight="bold">
        {back ? '<< 00' : 'CH 0' + (channel + 1)}
      </text>
      <path d="M489 484H548V504H489Z" fill="#c8c6b8" strokeWidth="3"/>
      <path d="M489 498H548" strokeWidth="4" stroke="#87837a"/>
      <path d="M511 477L519 469L527 477Z" fill={ivory} stroke="none"/>
    </g>
  )
}

function Cabinet({ channel }: { channel: number }) {
  return (
    <g stroke={ink} strokeLinejoin="round">
      <path fill="#85817b" strokeWidth="7" d="M545 96L608 124Q625 133 625 156V385Q625 403 608 409L550 430H493V96Z"/>
      <path fill="#514c4c" strokeWidth="4" d="M553 409L624 389L613 402L558 429Z"/>
      <path fill="#bcb6a7" stroke="none" d="M567 109L610 130L618 141L563 124Z"/>
      {Array.from({length: 9}, (_, i) => <path key={i} d={'M585 ' + (160+i*10) + 'l26 7'} strokeWidth="5" strokeLinecap="round"/>)}
      <rect x="62" y="94" width="515" height="342" rx="32" fill="#aca597" strokeWidth="7"/>
      <rect x="65" y="96" width="504" height="329" rx="28" fill="#e2ddcb" stroke="none"/>
      <path fill="none" stroke="#fffdf3" strokeWidth="7" d="M72 351V126Q72 103 97 103H543"/>
      <path d="M473 109V414" strokeWidth="3"/>
      <path d="M479 113V412" stroke="#fffdf3" strokeWidth="4"/>
      <rect x="483" y="114" width="79" height="294" rx="15" fill="#b6b0a4" stroke="none"/>
      <rect x="483" y="118" width="77" height="288" rx="13" fill="#d2ccbb" stroke="none"/>
      <g fill="#28252a" stroke="none">
        {Array.from({length: 12}, (_, i) => <rect key={i} x="496" y={253 + i * 8} width="53" height="4.6" rx="2"/>)}
      </g>
      <circle cx="523" cy="380" r="18" strokeWidth="4" fill="#4b198d"/>
      <circle cx="522" cy="376" r="14.5" strokeWidth="3" fill={red}/>
      <path fill="none" stroke={ivory} strokeWidth="3" strokeLinecap="round" d="M522 368V375M516 372a8 8 0 1 0 12 0"/>
      <g transform="translate(522 166)">
        {Array.from({length: 12}, (_, i) => <path key={i} transform={'rotate(' + i * 30 + ')'} d="M0 -34V-39" strokeWidth="2.6"/>)}
        <circle cy="3" r="30" fill="#232225" strokeWidth="3"/>
        <circle r="28" fill="#4a484c" strokeWidth="4"/>
        <circle r="22" fill="#302e33" stroke="none"/>
        <motion.g animate={{ rotate: -51 + channel * 52 }} initial={false} transition={{type:'spring', damping:16, stiffness:255}}>
          <rect x="-6" y="-25" width="12" height="51" rx="4" fill="#e7e2d7" strokeWidth="3"/>
          <path d="M0 -22V-13" strokeWidth="5" stroke={red}/>
        </motion.g>
      </g>
      <path d="M505 220H538L544 226V234H499V226Z" fill={ink}/>
      <text x="522" y="231" fill={ivory} textAnchor="middle" stroke="none" fontFamily="Lilita One" fontSize="12">EQP</text>
      <rect x="81" y="111" width="380" height="303" rx="38" strokeWidth="4" fill="#635e5c"/>
      <rect x="83" y="114" width="374" height="291" rx="36" fill="#312f34" stroke="none"/>
      <rect x="88" y="120" width="364" height="282" rx="38" stroke="none" fill={ink}/>
    </g>
  )
}

// Rewind just a little too far. The extra frame is only visible on this tape.
function LostFrame({ label }: { label: string }) {
  return (
    <g>
      <rect width="160" height="120" fill="#30203a"/>
      <path fill="#ed424c" d="M0 57H160V120H0Z"/>
      <path fill="#ff8757" d="M0 75H160V120H0Z"/>
      <path fill="#ffc074" d="M0 85H160V120H0Z"/>
      <g shapeRendering="crispEdges">
        <path fill="#170f26" d="M0 104h160v16H0zM11 104V75h4v9h9v-5h3v11H15v14zM147 104V78h-4v15h-6v-4h-3v8h9v7z"/>
        <path fill="#170f26" d="M41 69L47 75H56V72H63V66H71V48H74V45H92V48H95V58H81V61H91V64H79V73H85V80H82V76H78V86H74V93H68V101H71V104H65V95H60V98H57V101H60V104H54V91H50V88H45V83H41Z"/>
        <path fill="#fff1bf" d="M77 49h3v4h-3zM30 33h4v4h-4zM43 51h2v2h-2zM17 62h3v3h-3zM100 30h3v3h-3z"/>
        <g className="lost-meteor">
          <path fill="#ff633b" d="M110 42L149 15L122 54L114 57L106 51Z"/>
          <path fill="#ffc74f" d="M110 44L136 28L120 53L111 54L106 49Z"/>
          <path fill="#fff5db" d="M108 44H117V47H120V54H116V57H107V54H104V48H108Z"/>
        </g>
      </g>
      <text x="14" y="23" fill="#fff5db" fontFamily="monospace" fontWeight="bold" fontSize="8">{label}</text>
    </g>
  )
}

interface Props {
  chapter: number
  item: Chapter
  rewinding: boolean
  next: () => void
  previous: () => void
}

export default function Television({ chapter, item, rewinding, next, previous }: Props) {
  const { t } = useTranslation()
  const [sleeping, setSleeping] = useState(false)
  useEffect(() => setSleeping(false), [chapter, rewinding])
  const touch = useRef<{x: number; y: number} | null>(null)
  const caption = sleeping ? t('chronicle.tvSleepingAria') : rewinding ? t('chronicle.tvRewindingAria') : item.scene
  return (
    <div className="television" onPointerDown={event => {
      if (event.isPrimary && event.button === 0 && !(event.target as Element).closest('button')) {
        touch.current = {x: event.clientX, y: event.clientY}
        event.currentTarget.setPointerCapture(event.pointerId)
      }
    }} onPointerCancel={() => { touch.current = null }} onPointerUp={event => {
      const start = touch.current
      touch.current = null
      if (!start) return
      const dx = event.clientX - start.x
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(start.y - event.clientY) * 1.4) {
        if (dx < 0) next()
        else previous()
      }
    }}>
      <Backdrop/>
      <div className="tube-body">
        <svg viewBox="0 0 700 560" role="img" aria-label={caption} className="tube">
          <defs>
            <clipPath id="tube-glass">
              <path d="M123 131Q272 117 415 131Q439 134 442 163Q449 256 442 357Q438 386 416 389Q270 402 123 389Q100 387 98 359Q89 259 98 164Q101 135 123 131Z"/>
            </clipPath>
            <pattern id="tube-lines" width="5" height="4.6" patternUnits="userSpaceOnUse">
              <rect y="3" width="5" height="1.5" fill={ink} opacity=".34"/>
            </pattern>
            <radialGradient id="tube-edge">
              <stop offset=".6" stopColor="#210e1c" stopOpacity="0"/>
              <stop offset="1" stopColor="#130c1d" stopOpacity=".39"/>
            </radialGradient>
          </defs>
          <Antenna/>
          <Deck channel={chapter} tape={item.tape} back={rewinding}/>
          <Cabinet channel={chapter}/>
          <g clipPath="url(#tube-glass)">
            <svg x="91" y="124" width="358" height="273" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice">
              {sleeping ? <g>
                <rect width="160" height="120" fill="#120f19"/>
                <g className="dvd-x"><g className="dvd-y">
                  <text x="3" y="12" fontFamily="Lilita One" fontSize="11">EQUIPIADA</text>
                  <ellipse cx="30" cy="16" rx="24" ry="2"/>
                </g></g>
              </g> : rewinding ? <LostFrame label={t('chronicle.tvLostFrame')}/> : <Scenes name={item.channel}/>}
            </svg>
            <rect x="90" y="122" width="360" height="276" fill="url(#tube-edge)"/>
            <rect x="90" y="122" width="360" height="276" fill="url(#tube-lines)"/>
            <path d="M93 323L267 120H309L96 369Z M93 264L216 123H247L93 303Z" fill="#fff" opacity=".052"/>
            <path d="M108 200Q105 153 125 149L164 143" stroke={ivory} strokeWidth="6" strokeLinecap="round" fill="none" opacity=".36"/>
            <rect key={chapter + '-' + rewinding + '-' + sleeping} className="tube-track" x="90" y="115" width="360" height="24" fill={ivory}/>
          </g>
        </svg>
        <button className="tube-dial" type="button" aria-label={t('chronicle.tvChangeChannel')} title={t('chronicle.tvChangeChannel')} onClick={next}/>
        <button className="tube-power" type="button" aria-label={sleeping ? t('chronicle.tvPowerOn') : t('chronicle.tvPowerOff')} title={sleeping ? t('chronicle.tvPowerOn') : t('chronicle.tvPowerOff')} onClick={() => setSleeping(!sleeping)}/>
      </div>
    </div>
  )
}

