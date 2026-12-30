import { interpolate, useCurrentFrame } from 'remotion'
import { formatTourMoney, rodrigoCopy } from './rodrigo-copy'

const ink = '#263C58'

export function Notebook({
  correctionsFrom,
  story = 'cobros',
  isolated = false,
  rodrigoAdvance,
  ledger = rodrigoCopy.notebook,
}: {
  correctionsFrom: number
  story?: 'cobros' | 'reservas' | 'rodrigo'
  isolated?: boolean
  rodrigoAdvance?: number
  ledger?: typeof rodrigoCopy.notebook
}) {
  const notes = ledger
  const frame = useCurrentFrame() - correctionsFrom
  const reveal = (start: number) =>
    interpolate(frame, [start, start + 12], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  return (
    <svg
      viewBox={isolated ? '50 85 1100 810' : '0 0 1200 900'}
      width={isolated ? 1050 : 950}
      height={isolated ? (1050 * 810) / 1100 : 712.5}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="table" x2="1" y2="1">
          <stop stopColor="#F3E5CF" />
          <stop offset="1" stopColor="#E4CEAB" />
        </linearGradient>
        <linearGradient id="paper" x1="0" x2="0" y2="1">
          <stop stopColor="#FFFAEE" />
          <stop offset="1" stopColor="#F5EACF" />
        </linearGradient>
        <linearGradient id="binding">
          <stop stopColor="#9E8361" stopOpacity="0" />
          <stop offset=".49" stopColor="#806038" stopOpacity=".27" />
          <stop offset=".62" stopColor="#A18765" stopOpacity=".15" />
          <stop offset="1" stopColor="#9E8361" stopOpacity="0" />
        </linearGradient>
        <pattern
          id="grain"
          width="17"
          height="19"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="4" cy="7" r=".8" fill="#806038" opacity=".2" />
          <circle cx="11" cy="15" r=".68" fill="#806038" opacity=".15" />
        </pattern>
        <clipPath id="leaves">
          <path d="M126 167Q358 114 600 171Q831 116 1067 155L1067 746Q814 709 600 769Q360 718 126 751Z" />
        </clipPath>
        <filter id="shadow" x="-.15" y="-.3" width="1.3" height="1.6">
          <feGaussianBlur stdDeviation="19" />
        </filter>
      </defs>
      {!isolated && (
        <>
          <rect width="1200" height="900" rx="35" fill="url(#table)" />
          <rect width="1200" height="900" rx="35" fill="url(#grain)" />
          <g fill="none" stroke="#A88A63" opacity=".21" strokeWidth="2">
            <path d="M0 92Q324 133 702 90T1200 102M0 117Q322 163 698 115T1200 128M0 789Q346 836 730 800T1200 787M0 814Q374 863 730 828T1200 816" />
          </g>
        </>
      )}
      <g transform="rotate(-4 600 450)">
        <path
          d="M106 171Q354 103 600 158Q841 109 1090 154V769Q837 736 601 795Q346 746 105 782Z"
          transform="translate(10 17)"
          fill="#665035"
          opacity=".35"
          filter="url(#shadow)"
        />
        <path
          d="M106 171Q354 103 600 158Q841 109 1090 154V769Q837 736 601 795Q346 746 105 782Z"
          fill="#35644B"
        />
        <path
          d="M119 174Q352 115 600 167Q838 115 1080 159V752Q831 722 600 782Q353 729 118 765Z"
          fill="#DAC6A4"
          stroke="#B89E73"
          strokeWidth="2"
        />
        <path
          d="M126 167Q358 114 600 171Q831 116 1067 155L1067 746Q814 709 600 769Q360 718 126 751Z"
          fill="url(#paper)"
          stroke="#C4AD89"
          strokeWidth="2"
        />
        <g clipPath="url(#leaves)">
          <rect
            x="126"
            y="133"
            width="941"
            height="640"
            fill="url(#grain)"
            opacity=".38"
          />
          <g fill="none" stroke="#A1A397" strokeWidth="1.5" opacity=".47">
            <path d="M148 246H582M619 246H1051" />
            <path d="M148 291H582M619 291H1051" />
            <path d="M148 336H582M619 336H1051" />
            <path d="M148 381H582M619 381H1051" />
            <path d="M148 426H582M619 426H1051" />
            <path d="M148 471H582M619 471H1051" />
            <path d="M148 516H582M619 516H1051" />
            <path d="M148 561H582M619 561H1051" />
            <path d="M148 606H582M619 606H1051" />
            <path d="M148 651H582M619 651H1051" />
            <path d="M148 696H582M619 696H1051" />
            <path d="M148 741H582M619 741H1051" />
          </g>
          <path
            d="M163 138V752M637 138V752"
            stroke="#B19782"
            strokeOpacity=".38"
            strokeWidth="1.6"
          />
          <rect x="563" y="136" width="77" height="637" fill="url(#binding)" />
        </g>
        <path
          d="M600 171Q602 455 600 769"
          fill="none"
          stroke="#9F8664"
          strokeWidth="2"
          opacity=".55"
        />
        <path
          d="M135 756Q359 723 593 777M605 776Q815 720 1058 749"
          stroke="#A99270"
          strokeWidth="1.45"
          fill="none"
          opacity=".64"
        />

        {story === 'rodrigo' ? (
          <g fontFamily="Caveat" fill={ink}>
            <text x="189" y="205" fontSize="48">
              {notes.arrivalDay}
            </text>
            <text x="662" y="205" fontSize="48">
              {notes.paymentDay}
            </text>
            <g fontSize="39">
              <text x="195" y="278">
                {notes.guest}
              </text>
              <text x="195" y="413">
                {notes.previousStay[0]}
              </text>
              <text x="195" y="548">
                {notes.currentStay[0]}
              </text>
              <text x="670" y="278">
                {notes.anotherStay[0]}
              </text>
              <text x="670" y="368">
                {notes.guest}
              </text>
            </g>
            <g fontSize="35">
              <text x="222" y="323">
                {notes.accommodation}
              </text>
              <text x="222" y="368">
                {notes.question}
              </text>
              <text x="222" y="458">
                {notes.previousStay[1]}
              </text>
              <text x="222" y="593">
                {notes.currentStay[1]}
              </text>
              <text x="695" y="323">
                {notes.anotherStay[1]}
              </text>
              <text x="695" y="413">
                {rodrigoAdvance === undefined
                  ? ''
                  : notes.advance(formatTourMoney(rodrigoAdvance))}
              </text>
            </g>
            <g stroke={ink} fill="none" strokeLinecap="round">
              <path d="M190 216q42-4 83-1m390 1q49-4 100-1" strokeWidth="2.8" />
              <path
                d="M192 402q130-4 345 0m-314 45q93 3 174-2"
                strokeWidth="3.4"
              />
            </g>
          </g>
        ) : story === 'reservas' ? (
          <g fontFamily="Caveat" fill={ink}>
            <text x="189" y="205" fontSize="48">
              Viernes
            </text>
            <text x="662" y="205" fontSize="48">
              Sábado
            </text>
            <g fontSize="39">
              <text x="195" y="278">
                Manuel · camper gris
              </text>
              <text x="195" y="368">
                Lucía · carpa
              </text>
              <text x="195" y="458">
                Ana · cabaña
              </text>
              <text x="670" y="278">
                Nico · casa rodante
              </text>
              <text x="670" y="368">
                Sofía · carpa azul
              </text>
              <text x="670" y="458">
                Luis · habitación
              </text>
            </g>
            <g fontSize="35">
              <text x="220" y="503">
                sale sábado
              </text>
              <text x="220" y="548" opacity={reveal(24)}>
                ¿o sale el domingo?
              </text>
              <text x="695" y="503">
                2 camas
              </text>
              <text x="696" y="593" opacity={reveal(44)}>
                ¿qué queda libre?
              </text>
            </g>
            <g fill="none" stroke={ink} strokeLinecap="round">
              <path
                d="M190 216q65-5 129-1m344 1q65-6 133-1"
                strokeWidth="2.8"
              />
              <path
                d="M217 493q84-5 170-3m-167 9 169-7"
                strokeWidth="3.1"
                opacity={reveal(20)}
              />
              <path
                d="M694 600q101-7 238-2"
                strokeWidth="2.8"
                opacity={reveal(44)}
              />
            </g>
          </g>
        ) : (
          <>
            <g fontFamily="Caveat" fill={ink}>
              <text x="189" y="205" fontSize="48">
                Sábado 14
              </text>
              <text x="662" y="205" fontSize="48">
                Domingo 15
              </text>
              <g fontSize="39">
                <text x="195" y="278">
                  Manuel · camper gris
                </text>
                <text x="195" y="368">
                  Marta · carpa
                </text>
                <text x="195" y="458">
                  Lucía · carpa
                </text>
                <text x="195" y="548">
                  Sofía · carpa azul
                </text>
                <text x="670" y="278">
                  Nico · casa rodante
                </text>
                <text x="670" y="368">
                  Luis · camper
                </text>
                <text x="670" y="458">
                  Ana · carpa verde
                </text>
              </g>
              <g opacity={reveal(10)} fontSize="35">
                <text x="222" y="323">
                  $10.000 de anticipo
                </text>
                <text x="222" y="413">
                  pagó $18.000
                </text>
                <text x="222" y="503">
                  paga al salir
                </text>
                <text x="222" y="593">
                  $15.000
                </text>
                <text x="696" y="323">
                  paga al salir
                </text>
                <text x="696" y="413">
                  pagó $22.000
                </text>
                <text x="696" y="503">
                  dejó $8.000
                </text>
              </g>
              <text x="372" y="593" fontSize="35" opacity={reveal(38)}>
                $10.000?
              </text>
              <g opacity={reveal(60)}>
                <text x="698" y="593" fontSize="37">
                  ¿Los $10.000 eran
                </text>
                <text x="723" y="638" fontSize="37">
                  de Manuel o Sofía?
                </text>
                <text x="793" y="683" fontSize="33">
                  revisar al salir
                </text>
              </g>
            </g>
            <g
              fill="none"
              stroke={ink}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                d="M190 216q71-5 185-1m288 1q101-6 206-1"
                strokeWidth="2.8"
              />
              <g opacity={reveal(38)}>
                <path
                  d="M189 356q111 3 202 1m-175 46q82-4 181 0m266-48q101 1 205 2m-177 45q85 2 183 0"
                  strokeWidth="3.6"
                />
                <path d="M217 584q55-8 110-3m-109 8 107-7" strokeWidth="3.1" />
                <path d="m892 492 9 7 14-16" strokeWidth="2.4" />
              </g>
              <g opacity={reveal(60)}>
                <path d="M716 646q112-4 264-5" strokeWidth="2.3" />
                <path
                  d="M756 672q4 11 20 15m-12-1 12 1-7-9"
                  strokeWidth="2.4"
                />
              </g>
            </g>
          </>
        )}
      </g>
      <g transform="translate(844 817) rotate(-18)">
        <path
          d="M-38 12H253"
          stroke="#806038"
          opacity=".28"
          strokeWidth="28"
          filter="url(#shadow)"
        />
        <path
          d="M0 0H211Q220 0 220 11V24Q219 31 211 31H0L-22 19V12Z"
          fill="#263C58"
        />
        <path d="M-22 12H-12V19H-22L-35 16Z" fill="#827F73" />
        <path
          d="M10 7H209M23 21H128"
          fill="none"
          stroke="#8D9DAA"
          strokeWidth="2"
          opacity=".7"
        />
        <path d="M157 5H215V27H157Z" fill="#24364F" />
        <path
          d="M164 7H210Q214 8 213 14L186 16"
          fill="none"
          stroke="#CBCCC6"
          strokeWidth="3.1"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
