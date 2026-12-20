import { useTranslation } from 'react-i18next'
import mark from '../logos/sem-tipografia.svg?raw';

const redMark = 'data:image/svg+xml,' + encodeURIComponent(
  mark.replace('<rect ', '<rect fill="#101010" ')
    .replaceAll('<circle ', '<circle fill="#101010" '),
)

export function Brand({ onClick, href = '#inicio' }: { onClick?: () => void; href?: string }) {
  const { t } = useTranslation()
  return (
    <a className="brand" href={href} onClick={onClick} aria-label={t('brand.homeAria')}>
      <img width="46" height="46" src={redMark} alt="" />
      <span>EQUIPIADA<small>INTERACTIVE</small></span>
    </a>
  )
}

export function Heart({ empty = false }: { empty?: boolean }) {
  return (
    <svg className="pixel-heart" viewBox="0 0 13 11" aria-hidden="true">
      <path fill={empty ? '#434343' : 'currentColor'} d="M2 0H5V1H6V2H7V1H8V0H11V1H12V2H13V5H12V6H11V7H10V8H9V9H8V10H7V11H6V10H5V9H4V8H3V7H2V6H1V5H0V2H1V1H2Z"/>
      {!empty && <path fill="#f8f7f2" d="M2 2H4V3H3V4H2Z"/>}
    </svg>
  )
}

export function Burst() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" fill="currentColor" className="burst">
      {Array.from({length: 6}, (_, i) => <rect key={i} x="17" y="1" width="6" height="38" transform={`rotate(${30*i} 20 20)`}/>)}
    </svg>
  )
}
