import type { ReactNode } from 'react'

type Props = {
  compoundId: string
  highlightSite?: string | null
  className?: string
}

const ink = '#1a2332'
const muted = '#5a6a7a'
const hl = '#0d7a6f'

function Site({
  active,
  children,
}: {
  active: boolean
  children: ReactNode
}) {
  return (
    <g
      style={{
        transition: 'opacity 120ms ease',
        opacity: active ? 1 : 0.92,
      }}
    >
      {active && (
        <circle cx="0" cy="0" r="18" fill={hl} opacity="0.12" transform="translate(0,0)" />
      )}
      {children}
    </g>
  )
}

/** Exam-paper style skeletal / displayed formulas as SVG */
export function MoleculeSvg({ compoundId, highlightSite, className }: Props) {
  const hlOh = highlightSite === 'oh'
  const hlCBr = highlightSite === 'c-br'
  const hlCarbonyl = highlightSite === 'carbonyl'
  const hlCarboxyl = highlightSite === 'carboxyl'
  const hlDouble = highlightSite === 'c=c'
  const hlRing = highlightSite === 'ring' || highlightSite === 'sidechain'
  const hlCn = highlightSite === 'cn'
  const hlNh2 = highlightSite === 'nh2'
  const hlAcyl = highlightSite === 'acyl'
  const hlEster = highlightSite === 'ester'
  const hlAmide = highlightSite === 'amide'
  const hlAa = highlightSite === 'aminoacid'
  const hlCh = highlightSite === 'c-h'

  switch (compoundId) {
    case 'ethane':
      return (
        <svg viewBox="0 0 140 70" className={className} aria-label="ethane">
          <line x1="40" y1="35" x2="100" y2="35" stroke={hlCh ? hl : ink} strokeWidth="2.5" />
        </svg>
      )

    case 'ethene':
      return (
        <svg viewBox="0 0 140 70" className={className} aria-label="ethene">
          <line x1="40" y1="32" x2="100" y2="32" stroke={hlDouble ? hl : ink} strokeWidth="2.5" />
          <line x1="40" y1="40" x2="100" y2="40" stroke={hlDouble ? hl : ink} strokeWidth="2.5" />
        </svg>
      )

    case '1,2-dibromoethane':
      return (
        <svg viewBox="0 0 180 70" className={className} aria-label="1,2-dibromoethane">
          <text x="8" y="40" fill={hlCBr ? hl : '#9a3412'} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">Br</text>
          <line x1="36" y1="35" x2="70" y2="35" stroke={ink} strokeWidth="2.5" />
          <line x1="70" y1="35" x2="110" y2="35" stroke={ink} strokeWidth="2.5" />
          <text x="114" y="40" fill={hlCBr ? hl : '#9a3412'} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">Br</text>
        </svg>
      )

    case 'propene':
      return (
        <svg viewBox="0 0 160 80" className={className} aria-label="propene">
          <polyline points="30,50 70,30 110,50" fill="none" stroke={ink} strokeWidth="2.5" />
          <line x1="70" y1="26" x2="110" y2="46" stroke={hlDouble ? hl : ink} strokeWidth="2.5" />
        </svg>
      )

    case 'ethane-1,2-diol':
      return (
        <svg viewBox="0 0 180 80" className={className} aria-label="ethane-1,2-diol">
          <text x="8" y="42" fill={hlOh ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">HO</text>
          <line x1="38" y1="38" x2="70" y2="38" stroke={ink} strokeWidth="2.5" />
          <line x1="70" y1="38" x2="110" y2="38" stroke={ink} strokeWidth="2.5" />
          <text x="114" y="42" fill={hlOh ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OH</text>
        </svg>
      )

    case 'ethanol':
      return (
        <svg viewBox="0 0 160 80" className={className} aria-label="ethanol">
          <line x1="30" y1="40" x2="70" y2="40" stroke={ink} strokeWidth="2.5" />
          <line x1="70" y1="40" x2="100" y2="40" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(100,40)">
            <Site active={hlOh}>
              <line x1="0" y1="0" x2="28" y2="-18" stroke={hlOh ? hl : ink} strokeWidth="2.5" />
              <text x="32" y="-14" fill={hlOh ? hl : ink} fontSize="16" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                OH
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'propan-1-ol':
      return (
        <svg viewBox="0 0 180 80" className={className} aria-label="propan-1-ol">
          <polyline
            points="25,50 55,30 95,50 125,30"
            fill="none"
            stroke={ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <g transform="translate(125,30)">
            <Site active={hlOh}>
              <line x1="0" y1="0" x2="22" y2="-16" stroke={hlOh ? hl : ink} strokeWidth="2.5" />
              <text x="26" y="-12" fill={hlOh ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                OH
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'propan-2-ol':
      return (
        <svg viewBox="0 0 160 100" className={className} aria-label="propan-2-ol">
          <polyline points="30,70 70,40 110,70" fill="none" stroke={ink} strokeWidth="2.5" />
          <line x1="70" y1="40" x2="70" y2="12" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(70,12)">
            <Site active={hlOh}>
              <text x="8" y="4" fill={hlOh ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                OH
              </text>
            </Site>
          </g>
        </svg>
      )

    case '2-methylpropan-2-ol':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-label="2-methylpropan-2-ol">
          <line x1="40" y1="70" x2="80" y2="50" stroke={ink} strokeWidth="2.5" />
          <line x1="80" y1="50" x2="120" y2="70" stroke={ink} strokeWidth="2.5" />
          <line x1="80" y1="50" x2="80" y2="18" stroke={ink} strokeWidth="2.5" />
          <line x1="80" y1="50" x2="80" y2="90" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(80,18)">
            <Site active={hlOh}>
              <text x="10" y="4" fill={hlOh ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                OH
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'bromomethane':
      return (
        <svg viewBox="0 0 140 70" className={className} aria-label="bromomethane">
          <text x="20" y="40" fill={ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
            CH₃
          </text>
          <g transform="translate(70,35)">
            <Site active={hlCBr}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={hlCBr ? hl : ink} strokeWidth="2.5" />
              <text x="32" y="5" fill={hlCBr ? hl : '#9a3412'} fontSize="16" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">
                Br
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'bromoethane':
      return (
        <svg viewBox="0 0 160 80" className={className} aria-label="bromoethane">
          <line x1="35" y1="40" x2="75" y2="40" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(75,40)">
            <Site active={hlCBr}>
              <line x1="0" y1="0" x2="30" y2="0" stroke={hlCBr ? hl : ink} strokeWidth="2.5" />
              <text x="34" y="5" fill={hlCBr ? hl : '#9a3412'} fontSize="16" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">
                Br
              </text>
            </Site>
          </g>
        </svg>
      )

    case '1-bromopropane':
      return (
        <svg viewBox="0 0 180 80" className={className} aria-label="1-bromopropane">
          <polyline points="25,50 55,30 95,50 125,30" fill="none" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(125,30)">
            <Site active={hlCBr}>
              <line x1="0" y1="0" x2="22" y2="-14" stroke={hlCBr ? hl : ink} strokeWidth="2.5" />
              <text x="26" y="-10" fill={hlCBr ? hl : '#9a3412'} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">
                Br
              </text>
            </Site>
          </g>
        </svg>
      )

    case '2-bromopropane':
      return (
        <svg viewBox="0 0 160 100" className={className} aria-label="2-bromopropane">
          <polyline points="30,70 70,40 110,70" fill="none" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(70,40)">
            <Site active={hlCBr}>
              <line x1="0" y1="0" x2="0" y2="-28" stroke={hlCBr ? hl : ink} strokeWidth="2.5" />
              <text x="8" y="-22" fill={hlCBr ? hl : '#9a3412'} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">
                Br
              </text>
            </Site>
          </g>
        </svg>
      )

    case '2-bromo-2-methylpropane':
      return (
        <svg viewBox="0 0 160 110" className={className} aria-label="2-bromo-2-methylpropane">
          <line x1="40" y1="70" x2="80" y2="50" stroke={ink} strokeWidth="2.5" />
          <line x1="80" y1="50" x2="120" y2="70" stroke={ink} strokeWidth="2.5" />
          <line x1="80" y1="50" x2="80" y2="90" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(80,50)">
            <Site active={hlCBr}>
              <line x1="0" y1="0" x2="0" y2="-32" stroke={hlCBr ? hl : ink} strokeWidth="2.5" />
              <text x="8" y="-26" fill={hlCBr ? hl : '#9a3412'} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">
                Br
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'ethanal':
      return (
        <svg viewBox="0 0 160 90" className={className} aria-label="ethanal">
          <line x1="35" y1="50" x2="75" y2="50" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(75,50)">
            <Site active={hlCarbonyl}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-22" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-14" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <text x="52" y="-14" fill={hlCarbonyl ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                O
              </text>
              <text x="32" y="18" fill={muted} fontSize="13" fontFamily="IBM Plex Sans, sans-serif">
                H
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'propanal':
      return (
        <svg viewBox="0 0 180 90" className={className} aria-label="propanal">
          <polyline points="25,55 55,35 90,55" fill="none" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(90,55)">
            <Site active={hlCarbonyl}>
              <line x1="0" y1="0" x2="26" y2="0" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <line x1="26" y1="0" x2="46" y2="-20" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <line x1="26" y1="0" x2="46" y2="-12" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <text x="50" y="-12" fill={hlCarbonyl ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                O
              </text>
              <text x="30" y="18" fill={muted} fontSize="13" fontFamily="IBM Plex Sans, sans-serif">
                H
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'propanone':
      return (
        <svg viewBox="0 0 160 100" className={className} aria-label="propanone">
          <polyline points="30,70 70,45 110,70" fill="none" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(70,45)">
            <Site active={hlCarbonyl}>
              <line x1="0" y1="0" x2="0" y2="-28" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <line x1="0" y1="0" x2="8" y2="-28" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.5" />
              <text x="12" y="-22" fill={hlCarbonyl ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                O
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'ethanoic-acid':
      return (
        <svg viewBox="0 0 170 100" className={className} aria-label="ethanoic acid">
          <line x1="30" y1="55" x2="70" y2="55" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(70,55)">
            <Site active={hlCarboxyl}>
              <line x1="0" y1="0" x2="30" y2="0" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <line x1="30" y1="0" x2="50" y2="-22" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <line x1="30" y1="0" x2="50" y2="-14" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <text x="54" y="-14" fill={hlCarboxyl ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                O
              </text>
              <line x1="30" y1="0" x2="48" y2="22" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <text x="50" y="28" fill={hlCarboxyl ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                OH
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'propanoic-acid':
      return (
        <svg viewBox="0 0 190 100" className={className} aria-label="propanoic acid">
          <polyline points="20,60 50,40 85,60" fill="none" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(85,60)">
            <Site active={hlCarboxyl}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-20" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-12" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <text x="52" y="-12" fill={hlCarboxyl ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                O
              </text>
              <line x1="28" y1="0" x2="46" y2="22" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <text x="48" y="28" fill={hlCarboxyl ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">
                OH
              </text>
            </Site>
          </g>
        </svg>
      )

    case 'ethanoyl-chloride':
      return (
        <svg viewBox="0 0 170 100" className={className} aria-label="ethanoyl chloride">
          <line x1="30" y1="55" x2="70" y2="55" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(70,55)">
            <Site active={hlAcyl}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={hlAcyl ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-20" stroke={hlAcyl ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-12" stroke={hlAcyl ? hl : ink} strokeWidth="2.5" />
              <text x="52" y="-12" fill={hlAcyl ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
              <line x1="28" y1="0" x2="48" y2="20" stroke={hlAcyl ? hl : ink} strokeWidth="2.5" />
              <text x="50" y="26" fill={hlAcyl ? hl : '#0d9488'} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">Cl</text>
            </Site>
          </g>
        </svg>
      )

    case 'ethyl-ethanoate':
      return (
        <svg viewBox="0 0 200 100" className={className} aria-label="ethyl ethanoate">
          <line x1="20" y1="55" x2="55" y2="55" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(55,55)">
            <Site active={hlEster}>
              <line x1="0" y1="0" x2="24" y2="0" stroke={hlEster ? hl : ink} strokeWidth="2.5" />
              <line x1="24" y1="0" x2="42" y2="-18" stroke={hlEster ? hl : ink} strokeWidth="2.5" />
              <line x1="24" y1="0" x2="42" y2="-10" stroke={hlEster ? hl : ink} strokeWidth="2.5" />
              <text x="46" y="-10" fill={hlEster ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
              <line x1="24" y1="0" x2="40" y2="20" stroke={hlEster ? hl : ink} strokeWidth="2.5" />
              <text x="42" y="26" fill={hlEster ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OCH₂CH₃</text>
            </Site>
          </g>
        </svg>
      )

    case 'ethanamide':
      return (
        <svg viewBox="0 0 180 100" className={className} aria-label="ethanamide">
          <line x1="30" y1="55" x2="70" y2="55" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(70,55)">
            <Site active={hlAmide}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={hlAmide ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-20" stroke={hlAmide ? hl : ink} strokeWidth="2.5" />
              <line x1="28" y1="0" x2="48" y2="-12" stroke={hlAmide ? hl : ink} strokeWidth="2.5" />
              <text x="52" y="-12" fill={hlAmide ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
              <line x1="28" y1="0" x2="48" y2="20" stroke={hlAmide ? hl : ink} strokeWidth="2.5" />
              <text x="50" y="26" fill={hlAmide ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">NH₂</text>
            </Site>
          </g>
        </svg>
      )

    case 'ethanenitrile':
      return (
        <svg viewBox="0 0 160 70" className={className} aria-label="ethanenitrile">
          <line x1="35" y1="35" x2="75" y2="35" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(75,35)">
            <Site active={hlCn}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={hlCn ? hl : ink} strokeWidth="2.5" />
              <line x1="0" y1="-4" x2="28" y2="-4" stroke={hlCn ? hl : ink} strokeWidth="1.5" />
              <line x1="0" y1="4" x2="28" y2="4" stroke={hlCn ? hl : ink} strokeWidth="1.5" />
              <text x="32" y="5" fill={hlCn ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">N</text>
            </Site>
          </g>
        </svg>
      )

    case 'propanenitrile':
      return (
        <svg viewBox="0 0 180 70" className={className} aria-label="propanenitrile">
          <polyline points="25,45 55,25 95,45" fill="none" stroke={ink} strokeWidth="2.5" />
          <g transform="translate(95,45)">
            <Site active={hlCn}>
              <line x1="0" y1="0" x2="28" y2="0" stroke={hlCn ? hl : ink} strokeWidth="2.5" />
              <line x1="0" y1="-4" x2="28" y2="-4" stroke={hlCn ? hl : ink} strokeWidth="1.5" />
              <line x1="0" y1="4" x2="28" y2="4" stroke={hlCn ? hl : ink} strokeWidth="1.5" />
              <text x="32" y="5" fill={hlCn ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">N</text>
            </Site>
          </g>
        </svg>
      )

    case 'ethanamine':
      return (
        <svg viewBox="0 0 160 70" className={className} aria-label="ethanamine">
          <line x1="30" y1="35" x2="70" y2="35" stroke={ink} strokeWidth="2.5" />
          <line x1="70" y1="35" x2="100" y2="35" stroke={ink} strokeWidth="2.5" />
          <text x="104" y="40" fill={hlNh2 ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">NH₂</text>
        </svg>
      )

    case 'propan-1-amine':
      return (
        <svg viewBox="0 0 180 70" className={className} aria-label="propan-1-amine">
          <polyline points="25,45 55,25 95,45 125,25" fill="none" stroke={ink} strokeWidth="2.5" />
          <text x="128" y="30" fill={hlNh2 ? hl : ink} fontSize="15" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">NH₂</text>
        </svg>
      )

    case 'benzene':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="benzene">
          <polygon
            points="60,18 95,38 95,78 60,98 25,78 25,38"
            fill="none"
            stroke={hlRing ? hl : ink}
            strokeWidth="2.5"
          />
          <circle cx="60" cy="58" r="14" fill="none" stroke={hlRing ? hl : ink} strokeWidth="2" />
        </svg>
      )

    case 'methylbenzene':
      return (
        <svg viewBox="0 0 140 120" className={className} aria-label="methylbenzene">
          <polygon points="50,18 85,38 85,78 50,98 15,78 15,38" fill="none" stroke={ink} strokeWidth="2.5" />
          <circle cx="50" cy="58" r="12" fill="none" stroke={ink} strokeWidth="2" />
          <line x1="85" y1="38" x2="115" y2="28" stroke={hlRing ? hl : ink} strokeWidth="2.5" />
        </svg>
      )

    case 'nitrobenzene':
      return (
        <svg viewBox="0 0 150 120" className={className} aria-label="nitrobenzene">
          <polygon points="50,18 85,38 85,78 50,98 15,78 15,38" fill="none" stroke={hlRing ? hl : ink} strokeWidth="2.5" />
          <circle cx="50" cy="58" r="12" fill="none" stroke={ink} strokeWidth="2" />
          <line x1="85" y1="58" x2="110" y2="58" stroke={hlRing ? hl : ink} strokeWidth="2.5" />
          <text x="112" y="63" fill={hlRing ? hl : '#dc2626'} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="700">NO₂</text>
        </svg>
      )

    case 'benzoic-acid':
      return (
        <svg viewBox="0 0 170 120" className={className} aria-label="benzoic acid">
          <polygon points="45,18 80,38 80,78 45,98 10,78 10,38" fill="none" stroke={ink} strokeWidth="2.5" />
          <circle cx="45" cy="58" r="12" fill="none" stroke={ink} strokeWidth="2" />
          <g transform="translate(80,58)">
            <Site active={hlCarboxyl}>
              <line x1="0" y1="0" x2="22" y2="0" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <line x1="22" y1="0" x2="38" y2="-16" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <line x1="22" y1="0" x2="38" y2="-8" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <text x="40" y="-8" fill={hlCarboxyl ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
              <line x1="22" y1="0" x2="36" y2="18" stroke={hlCarboxyl ? hl : ink} strokeWidth="2.5" />
              <text x="38" y="24" fill={hlCarboxyl ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OH</text>
            </Site>
          </g>
        </svg>
      )

    case 'glycine':
      return (
        <svg viewBox="0 0 220 80" className={className} aria-label="aminoethanoic acid zwitterion">
          <text x="2" y="42" fill={hlAa ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">⁺H₃N</text>
          <line x1="48" y1="38" x2="80" y2="38" stroke={ink} strokeWidth="2.5" />
          <line x1="80" y1="38" x2="115" y2="38" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <line x1="115" y1="38" x2="135" y2="18" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <line x1="115" y1="38" x2="135" y2="26" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <text x="138" y="24" fill={hlAa ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <line x1="115" y1="38" x2="135" y2="58" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <text x="138" y="64" fill={hlAa ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O⁻</text>
        </svg>
      )

    case 'glycine-cation':
      return (
        <svg viewBox="0 0 220 80" className={className} aria-label="aminoethanoic acid cation">
          <text x="2" y="42" fill={hlAa ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">⁺H₃N</text>
          <line x1="48" y1="38" x2="80" y2="38" stroke={ink} strokeWidth="2.5" />
          <line x1="80" y1="38" x2="115" y2="38" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <line x1="115" y1="38" x2="135" y2="18" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <line x1="115" y1="38" x2="135" y2="26" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <text x="138" y="24" fill={hlAa ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <line x1="115" y1="38" x2="135" y2="58" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <text x="138" y="64" fill={hlAa ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OH</text>
        </svg>
      )

    case 'glycine-anion':
      return (
        <svg viewBox="0 0 220 80" className={className} aria-label="aminoethanoic acid anion">
          <text x="4" y="42" fill={hlAa ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">H₂N</text>
          <line x1="42" y1="38" x2="75" y2="38" stroke={ink} strokeWidth="2.5" />
          <line x1="75" y1="38" x2="110" y2="38" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <line x1="110" y1="38" x2="130" y2="18" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <line x1="110" y1="38" x2="130" y2="26" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <text x="134" y="24" fill={hlAa ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <line x1="110" y1="38" x2="130" y2="58" stroke={hlAa ? hl : ink} strokeWidth="2.5" />
          <text x="134" y="64" fill={hlAa ? hl : ink} fontSize="14" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O⁻</text>
        </svg>
      )

    case 'glycine-ester':
      return (
        <svg viewBox="0 0 240 80" className={className} aria-label="ethyl aminoethanoate ammonium salt">
          <text x="2" y="42" fill={hlEster ? hl : ink} fontSize="12" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">⁺H₃N</text>
          <line x1="44" y1="38" x2="74" y2="38" stroke={ink} strokeWidth="2.5" />
          <line x1="74" y1="38" x2="104" y2="38" stroke={hlEster ? hl : ink} strokeWidth="2.5" />
          <line x1="104" y1="38" x2="122" y2="18" stroke={hlEster ? hl : ink} strokeWidth="2.5" />
          <line x1="104" y1="38" x2="122" y2="26" stroke={hlEster ? hl : ink} strokeWidth="2.5" />
          <text x="126" y="24" fill={hlEster ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <text x="104" y="64" fill={hlEster ? hl : ink} fontSize="12" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OCH₂CH₃ · HSO₄⁻</text>
        </svg>
      )

    case 'glycylglycine':
      return (
        <svg viewBox="0 0 260 80" className={className} aria-label="glycylglycine">
          <text x="2" y="42" fill={hlAmide ? hl : ink} fontSize="12" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">H₂N</text>
          <line x1="36" y1="38" x2="60" y2="38" stroke={ink} strokeWidth="2.2" />
          <line x1="60" y1="38" x2="88" y2="38" stroke={hlAmide ? hl : ink} strokeWidth="2.2" />
          <line x1="88" y1="38" x2="105" y2="20" stroke={hlAmide ? hl : ink} strokeWidth="2.2" />
          <text x="108" y="22" fill={hlAmide ? hl : ink} fontSize="12" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <line x1="88" y1="38" x2="112" y2="38" stroke={hlAmide ? hl : ink} strokeWidth="2.2" />
          <text x="114" y="42" fill={hlAmide ? hl : ink} fontSize="12" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">NH</text>
          <line x1="138" y1="38" x2="165" y2="38" stroke={ink} strokeWidth="2.2" />
          <line x1="165" y1="38" x2="190" y2="38" stroke={ink} strokeWidth="2.2" />
          <text x="194" y="42" fill={ink} fontSize="12" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">COOH</text>
        </svg>
      )

    case 'phenylamine':
      return (
        <svg viewBox="0 0 140 100" className={className} aria-label="phenylamine">
          <polygon points="50,20 80,20 95,45 80,70 50,70 35,45" fill="none" stroke={ink} strokeWidth="2.2" />
          <line x1="50" y1="20" x2="80" y2="70" stroke={ink} strokeWidth="1.4" opacity="0.35" />
          <line x1="80" y1="20" x2="50" y2="70" stroke={ink} strokeWidth="1.4" opacity="0.35" />
          <line x1="35" y1="45" x2="95" y2="45" stroke={ink} strokeWidth="1.4" opacity="0.35" />
          <line x1="95" y1="45" x2="118" y2="45" stroke={hlNh2 ? hl : ink} strokeWidth="2.2" />
          <text x="120" y="48" fill={hlNh2 ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">NH₂</text>
        </svg>
      )

    case 'butanone':
      return (
        <svg viewBox="0 0 160 70" className={className} aria-label="butanone">
          <text x="4" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₃</text>
          <line x1="38" y1="38" x2="58" y2="38" stroke={ink} strokeWidth="2.2" />
          <line x1="58" y1="38" x2="78" y2="38" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.2" />
          <line x1="68" y1="38" x2="68" y2="18" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.2" />
          <text x="62" y="14" fill={hlCarbonyl ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <line x1="78" y1="38" x2="100" y2="38" stroke={ink} strokeWidth="2.2" />
          <text x="102" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₂CH₃</text>
        </svg>
      )

    case 'butanal':
      return (
        <svg viewBox="0 0 170 70" className={className} aria-label="butanal">
          <text x="4" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₃CH₂CH₂</text>
          <line x1="88" y1="38" x2="110" y2="38" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.2" />
          <line x1="110" y1="38" x2="110" y2="18" stroke={hlCarbonyl ? hl : ink} strokeWidth="2.2" />
          <text x="104" y="14" fill={hlCarbonyl ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <text x="118" y="42" fill={hlCarbonyl ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">H</text>
        </svg>
      )

    case 'butan-2-ol':
      return (
        <svg viewBox="0 0 170 70" className={className} aria-label="butan-2-ol">
          <text x="4" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₃</text>
          <line x1="38" y1="38" x2="60" y2="38" stroke={ink} strokeWidth="2.2" />
          <line x1="60" y1="38" x2="60" y2="18" stroke={hlOh ? hl : ink} strokeWidth="2.2" />
          <text x="52" y="14" fill={hlOh ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OH</text>
          <line x1="60" y1="38" x2="88" y2="38" stroke={ink} strokeWidth="2.2" />
          <text x="90" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₂CH₃</text>
        </svg>
      )

    case 'butan-1-ol':
      return (
        <svg viewBox="0 0 170 60" className={className} aria-label="butan-1-ol">
          <text x="4" y="38" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₃CH₂CH₂CH₂</text>
          <text x="118" y="38" fill={hlOh ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OH</text>
        </svg>
      )

    case 'methyl-ethanoate':
      return (
        <svg viewBox="0 0 160 70" className={className} aria-label="methyl ethanoate">
          <text x="4" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₃</text>
          <line x1="38" y1="38" x2="58" y2="38" stroke={hlEster ? hl : ink} strokeWidth="2.2" />
          <line x1="58" y1="38" x2="58" y2="18" stroke={hlEster ? hl : ink} strokeWidth="2.2" />
          <text x="52" y="14" fill={hlEster ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <line x1="58" y1="38" x2="82" y2="38" stroke={hlEster ? hl : ink} strokeWidth="2.2" />
          <text x="84" y="42" fill={hlEster ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OCH₃</text>
        </svg>
      )

    case 'propanoyl-chloride':
      return (
        <svg viewBox="0 0 160 70" className={className} aria-label="propanoyl chloride">
          <text x="4" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₃CH₂</text>
          <line x1="68" y1="38" x2="90" y2="38" stroke={hlAcyl ? hl : ink} strokeWidth="2.2" />
          <line x1="90" y1="38" x2="90" y2="18" stroke={hlAcyl ? hl : ink} strokeWidth="2.2" />
          <text x="84" y="14" fill={hlAcyl ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <text x="98" y="42" fill={hlAcyl ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">Cl</text>
        </svg>
      )

    case 'propyl-ethanoate':
      return (
        <svg viewBox="0 0 180 70" className={className} aria-label="propyl ethanoate">
          <text x="4" y="42" fill={ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">CH₃</text>
          <line x1="38" y1="38" x2="58" y2="38" stroke={hlEster ? hl : ink} strokeWidth="2.2" />
          <line x1="58" y1="38" x2="58" y2="18" stroke={hlEster ? hl : ink} strokeWidth="2.2" />
          <text x="52" y="14" fill={hlEster ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">O</text>
          <line x1="58" y1="38" x2="82" y2="38" stroke={hlEster ? hl : ink} strokeWidth="2.2" />
          <text x="84" y="42" fill={hlEster ? hl : ink} fontSize="13" fontFamily="IBM Plex Sans, sans-serif" fontWeight="600">OCH₂CH₂CH₃</text>
        </svg>
      )

    default:
      return (
        <svg viewBox="0 0 120 60" className={className}>
          <text x="10" y="35" fill={muted} fontSize="14">
            {compoundId}
          </text>
        </svg>
      )
  }
}
