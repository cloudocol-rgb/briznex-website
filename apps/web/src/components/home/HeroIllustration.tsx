import { hero } from '@/content/home';

/**
 * Hero concept illustration (D84, D92): physical objects (product cards, a shelf of boxes,
 * level bars), drawn so it can't be mistaken for an application screenshot.
 * Labels sit beside each object from 640 px; below that, compact keys plus the HTML legend.
 */
export function HeroIllustration() {
  return (
    <figure>
      <svg
        viewBox="0 0 560 440"
        role="img"
        aria-label={hero.illustrationLabel}
        className="block h-auto w-full"
      >
        <defs>
          <pattern id="hero-dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="var(--color-indigo-100)" />
          </pattern>
        </defs>
        <rect
          x=".5"
          y=".5"
          width="559"
          height="439"
          rx="18"
          fill="var(--color-neutral-25)"
          stroke="var(--color-neutral-200)"
        />
        <rect x="1" y="1" width="558" height="438" rx="18" fill="url(#hero-dots)" />
        <g
          fill="none"
          stroke="var(--color-indigo-400)"
          strokeWidth="1.6"
          strokeDasharray="4 5"
          strokeLinecap="round"
        >
          <path d="M240 136 C 292 136, 290 112, 334 112" />
          <path d="M200 202 V 258" />
          <path d="M322 300 C 300 300, 294 300, 270 300" />
        </g>
        <g fill="var(--color-indigo-600)">
          <circle cx="240" cy="136" r="3.5" />
          <circle cx="334" cy="112" r="3.5" />
          <circle cx="200" cy="202" r="3.5" />
          <circle cx="200" cy="258" r="3.5" />
          <circle cx="322" cy="300" r="3.5" />
          <circle cx="270" cy="300" r="3.5" />
        </g>
        {/* A: product catalogue */}
        <rect
          x="64"
          y="50"
          width="180"
          height="116"
          rx="12"
          fill="#fff"
          stroke="var(--color-neutral-300)"
          transform="rotate(-7 154 108)"
        />
        <rect
          x="56"
          y="62"
          width="182"
          height="118"
          rx="12"
          fill="#fff"
          stroke="var(--color-neutral-300)"
          transform="rotate(-3 147 121)"
        />
        <rect x="46" y="82" width="196" height="124" rx="12" fill="rgb(21 26 45 / 0.06)" />
        <g transform="translate(44 76)">
          <rect width="196" height="124" rx="12" fill="#fff" stroke="var(--color-neutral-300)" />
          <rect x="16" y="16" width="44" height="44" rx="10" fill="var(--color-indigo-50)" />
          <path
            d="M27 33 l11 -6 l11 6 v13 l-11 6 l-11 -6z M27 33 l11 6 l11 -6 M38 39 v13"
            fill="none"
            stroke="var(--color-indigo-600)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="72" y="22" width="100" height="10" rx="5" fill="var(--color-neutral-800)" />
          <rect x="72" y="40" width="66" height="8" rx="4" fill="var(--color-neutral-300)" />
          <rect x="16" y="76" width="164" height="1" fill="var(--color-neutral-100)" />
          <rect x="16" y="90" width="56" height="18" rx="9" fill="var(--color-indigo-50)" />
          <rect x="78" y="90" width="44" height="18" rx="9" fill="var(--color-neutral-100)" />
        </g>
        {/* B: inventory */}
        <g fill="var(--color-neutral-300)">
          <rect x="318" y="56" width="8" height="252" rx="3" />
          <rect x="512" y="56" width="8" height="252" rx="3" />
          <rect x="318" y="132" width="202" height="7" rx="3" />
          <rect x="318" y="212" width="202" height="7" rx="3" />
          <rect x="318" y="292" width="202" height="7" rx="3" />
        </g>
        <g stroke="var(--color-neutral-400)" strokeWidth="1.5" fill="#fff">
          <rect x="398" y="104" width="44" height="28" rx="3" />
          <rect x="448" y="86" width="58" height="46" rx="3" />
          <rect x="336" y="170" width="68" height="42" rx="3" />
          <rect x="410" y="182" width="40" height="30" rx="3" />
          <rect x="336" y="258" width="44" height="34" rx="3" />
          <rect x="386" y="252" width="54" height="40" rx="3" />
          <rect x="446" y="262" width="40" height="30" rx="3" />
        </g>
        <g fill="var(--color-neutral-200)">
          <rect x="416" y="104" width="8" height="28" />
          <rect x="473" y="86" width="8" height="46" />
          <rect x="366" y="170" width="8" height="42" />
          <rect x="426" y="182" width="8" height="30" />
          <rect x="354" y="258" width="8" height="34" />
          <rect x="409" y="252" width="8" height="40" />
          <rect x="462" y="262" width="8" height="30" />
        </g>
        <rect
          x="336"
          y="92"
          width="56"
          height="40"
          rx="3"
          fill="#fff"
          stroke="var(--color-indigo-600)"
          strokeWidth="2"
        />
        <rect x="360" y="92" width="8" height="40" fill="var(--color-indigo-200)" />
        {/* C: stock levels (decorative bars, no data) */}
        <rect
          x="40"
          y="258"
          width="230"
          height="142"
          rx="12"
          fill="#fff"
          stroke="var(--color-neutral-300)"
        />
        <g fill="var(--color-neutral-100)">
          <rect x="58" y="290" width="16" height="16" rx="4" />
          <rect x="58" y="324" width="16" height="16" rx="4" />
          <rect x="58" y="358" width="16" height="16" rx="4" />
          <rect x="86" y="294" width="164" height="8" rx="4" />
          <rect x="86" y="328" width="164" height="8" rx="4" />
          <rect x="86" y="362" width="164" height="8" rx="4" />
        </g>
        <rect x="86" y="294" width="118" height="8" rx="4" fill="var(--color-indigo-600)" />
        <rect x="86" y="328" width="62" height="8" rx="4" fill="var(--color-neutral-400)" />
        <rect x="86" y="362" width="95" height="8" rx="4" fill="var(--color-neutral-400)" />
        {/* Labels beside objects (from 640 px) */}
        <g className="hidden sm:inline" fontSize="14" fontWeight="600">
          <rect x="22" y="40" width="172" height="30" rx="15" fill="var(--color-neutral-900)" />
          <circle cx="38" cy="55" r="10" fill="#fff" />
          <text x="38" y="60" fill="var(--color-neutral-900)" textAnchor="middle" fontSize="13">
            A
          </text>
          <text x="56" y="60" fill="#fff">
            Product catalogue
          </text>
          <rect x="300" y="16" width="118" height="30" rx="15" fill="var(--color-neutral-900)" />
          <circle cx="316" cy="31" r="10" fill="#fff" />
          <text x="316" y="36" fill="var(--color-neutral-900)" textAnchor="middle" fontSize="13">
            B
          </text>
          <text x="334" y="36" fill="#fff">
            Inventory
          </text>
          <rect x="22" y="240" width="134" height="30" rx="15" fill="var(--color-neutral-900)" />
          <circle cx="38" cy="255" r="10" fill="#fff" />
          <text x="38" y="260" fill="var(--color-neutral-900)" textAnchor="middle" fontSize="13">
            C
          </text>
          <text x="56" y="260" fill="#fff">
            Stock levels
          </text>
        </g>
        {/* Compact keys (below 640 px) */}
        <g className="sm:hidden" fontSize="15" fontWeight="650" textAnchor="middle">
          <circle cx="44" cy="76" r="15" fill="var(--color-neutral-900)" />
          <text x="44" y="81" fill="#fff">
            A
          </text>
          <circle cx="318" cy="52" r="15" fill="var(--color-neutral-900)" />
          <text x="318" y="57" fill="#fff">
            B
          </text>
          <circle cx="40" cy="258" r="15" fill="var(--color-neutral-900)" />
          <text x="40" y="263" fill="#fff">
            C
          </text>
        </g>
      </svg>
      <figcaption>
        <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2 text-small font-[550] text-neutral-800 sm:hidden">
          {hero.legend.map((item) => (
            <li key={item.key} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="grid size-[22px] place-items-center rounded-sm bg-neutral-900 text-caption font-semibold text-white"
              >
                {item.key}
              </span>
              {item.label}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-caption text-fg-secondary">{hero.caption}</p>
      </figcaption>
    </figure>
  );
}
