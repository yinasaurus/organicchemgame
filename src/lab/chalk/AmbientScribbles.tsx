export type ScribbleMood = 'general' | 'titration' | 'qa' | 'gases' | 'apparatus' | 'organic'

type Props = {
  mood?: ScribbleMood
  className?: string
}

/** Faint chalk doodles — benzene rings, formulas, equation fragments */
export function AmbientScribbles({ mood = 'general', className = '' }: Props) {
  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-[0.16] ${className}`}
      viewBox="0 0 900 700"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      <g stroke="var(--chalk-white)" strokeWidth="1.2" fill="none" opacity="0.85">
        <polygon points="60,60 90,44 120,60 120,92 90,108 60,92" />
        <polygon points="120,60 150,44 180,60 180,92 150,108 120,92" />
        <line x1="66" y1="63" x2="84" y2="53" />
        <line x1="66" y1="88" x2="84" y2="98" />
        <line x1="96" y1="53" x2="114" y2="63" />
      </g>
      <text x="52" y="130" fill="var(--chalk-teal)" fontFamily="Kalam, cursive" fontSize="13">
        C₆H₆
      </text>

      <g stroke="var(--chalk-amber)" strokeWidth="1" fill="none" opacity="0.75">
        <path d="M700 50 L730 34 L760 50 L790 34" />
        <line x1="730" y1="34" x2="730" y2="14" />
      </g>
      <text x="695" y="20" fill="var(--chalk-amber)" fontFamily="Kalam, cursive" fontSize="12">
        CH₃–CH₂–OH
      </text>

      <g stroke="var(--chalk-pink)" strokeWidth="1.1" fill="none" opacity="0.65">
        <polygon points="40,520 70,504 100,520 100,552 70,568 40,552" />
      </g>
      <text x="35" y="590" fill="var(--chalk-pink)" fontFamily="Kalam, cursive" fontSize="12">
        C₂H₄
      </text>

      {(mood === 'titration' || mood === 'general') && (
        <text
          x="360"
          y="36"
          fill="var(--chalk-white)"
          fontFamily="Kalam, cursive"
          fontSize="13"
          opacity="0.55"
        >
          HCl + NaOH → NaCl + H₂O
        </text>
      )}
      {(mood === 'qa' || mood === 'general') && (
        <text
          x="560"
          y="640"
          fill="var(--chalk-white)"
          fontFamily="Kalam, cursive"
          fontSize="13"
          opacity="0.5"
        >
          NaOH (aq) + excess
        </text>
      )}
      {(mood === 'gases' || mood === 'general') && (
        <text
          x="700"
          y="320"
          fill="var(--chalk-teal)"
          fontFamily="Kalam, cursive"
          fontSize="13"
          opacity="0.5"
        >
          glowing splint…
        </text>
      )}
      {mood === 'apparatus' && (
        <text
          x="320"
          y="660"
          fill="var(--chalk-amber)"
          fontFamily="Kalam, cursive"
          fontSize="13"
          opacity="0.55"
        >
          meniscus · eye level
        </text>
      )}
      {mood === 'organic' && (
        <>
          <text
            x="300"
            y="40"
            fill="var(--chalk-pink)"
            fontFamily="Kalam, cursive"
            fontSize="13"
            opacity="0.55"
          >
            2KMnO₄ + …
          </text>
          <text
            x="720"
            y="300"
            fill="var(--chalk-teal)"
            fontFamily="Kalam, cursive"
            fontSize="13"
            opacity="0.5"
          >
            Rf = distance moved
          </text>
        </>
      )}

      <g stroke="var(--chalk-white)" strokeWidth="1" fill="none" opacity="0.55">
        <polygon points="780,500 808,485 836,500 836,530 808,545 780,530" />
        <polygon points="836,530 864,515 892,530 892,560 864,575 836,560" />
      </g>
    </svg>
  )
}
