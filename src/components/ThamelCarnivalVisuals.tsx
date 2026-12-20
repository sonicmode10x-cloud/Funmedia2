import type { StageKey } from '../data/thamelCarnivalProposal';

export function StageIllustrationSvg({ stage }: { stage: StageKey }) {
  switch (stage) {
    case 'himalayan':
      return (
        <svg
          viewBox="0 0 640 300"
          role="img"
          aria-label="Architectural elevation schematic of Stage 1: Himalayan Main Stage"
          className="h-auto w-full rounded-xl border border-white/15 bg-[#0D0B0A]"
        >
          <defs>
            <linearGradient id="himGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.32" />
              <stop offset="65%" stopColor="#DC2626" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0D0B0A" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Night sky & Himalayan ridge silhouette */}
          <rect width="640" height="300" fill="#0D0B0A" />
          <path
            d="M0 210 L85 155 L145 182 L220 120 L295 168 L360 112 L438 164 L525 130 L640 198 L640 300 L0 300 Z"
            fill="#171311"
            stroke="#3B312B"
            strokeWidth="1"
          />
          {/* Light beams */}
          <polygon points="180,68 95,245 225,245" fill="url(#himGlow)" />
          <polygon points="320,68 235,245 405,245" fill="url(#himGlow)" />
          <polygon points="460,68 415,245 545,245" fill="url(#himGlow)" />
          {/* Main steel box truss canopy */}
          <rect x="120" y="54" width="400" height="16" fill="#1F1A17" stroke="#F59E0B" strokeWidth="1.5" />
          <path d="M120 54 L140 70 M160 54 L180 70 M200 54 L220 70 M240 54 L260 70 M280 54 L300 70 M320 54 L340 70 M360 54 L380 70 M400 54 L420 70 M440 54 L460 70 M480 54 L500 70" stroke="#F59E0B" strokeOpacity="0.55" strokeWidth="1" />
          {/* Roof peak */}
          <polygon points="108,54 320,24 532,54" fill="#1A1512" stroke="#D97706" strokeWidth="1.2" />
          {/* Support towers */}
          <rect x="120" y="70" width="16" height="175" fill="#181411" stroke="#574A41" strokeWidth="1.2" />
          <rect x="504" y="70" width="16" height="175" fill="#181411" stroke="#574A41" strokeWidth="1.2" />
          {/* Twin side IMAG LED wings */}
          <rect x="142" y="88" width="64" height="106" fill="#2A1410" stroke="#EF4444" strokeWidth="1.2" />
          <rect x="434" y="88" width="64" height="106" fill="#2A1410" stroke="#EF4444" strokeWidth="1.2" />
          {/* Main P3.9 centre LED wall */}
          <rect x="218" y="82" width="204" height="118" fill="#291D0F" stroke="#F59E0B" strokeWidth="1.5" />
          <line x1="218" y1="141" x2="422" y2="141" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1" />
          <line x1="320" y1="82" x2="320" y2="200" stroke="#F59E0B" strokeOpacity="0.35" strokeWidth="1" />
          {/* Line array PA hangs */}
          <rect x="146" y="74" width="14" height="44" rx="2" fill="#F59E0B" fillOpacity="0.85" />
          <rect x="480" y="74" width="14" height="44" rx="2" fill="#F59E0B" fillOpacity="0.85" />
          {/* Stage deck + MOJO barrier */}
          <rect x="110" y="218" width="420" height="27" fill="#231D19" stroke="#F59E0B" strokeWidth="1.2" />
          <line x1="70" y1="258" x2="570" y2="258" stroke="#EF4444" strokeWidth="2" strokeDasharray="6 4" />
          {/* Technical callouts */}
          <text x="320" y="144" textAnchor="middle" fill="#FDE68A" fontSize="11" fontFamily="monospace" fontWeight="bold">
            7.5M × 4.5M CENTRE LED WALL
          </text>
          <text x="174" y="145" textAnchor="middle" fill="#FCA5A5" fontSize="9" fontFamily="monospace">
            IMAG L
          </text>
          <text x="466" y="145" textAnchor="middle" fill="#FCA5A5" fontSize="9" fontFamily="monospace">
            IMAG R
          </text>
          <text x="320" y="278" textAnchor="middle" fill="#A8A29E" fontSize="10" fontFamily="monospace">
            MOJO BARRICADE PERIMETER · 3,500–5,000 STANDING PLAZA · 16M × 10M ROOF TRUSS
          </text>
        </svg>
      );

    case 'heritage':
      return (
        <svg
          viewBox="0 0 640 300"
          role="img"
          aria-label="Architectural elevation schematic of Stage 2: Cultural Heritage Stage"
          className="h-auto w-full rounded-xl border border-white/15 bg-[#120C0B]"
        >
          <rect width="640" height="300" fill="#120C0B" />
          {/* Pagoda tiered cultural canopy */}
          <polygon points="150,74 320,30 490,74" fill="#3B1512" stroke="#DC2626" strokeWidth="1.5" />
          <polygon points="118,104 320,56 522,104" fill="#2A1210" stroke="#F59E0B" strokeWidth="1.5" />
          {/* Carved Newari timber columns */}
          <rect x="148" y="104" width="18" height="122" fill="#451A13" stroke="#D97706" strokeWidth="1.2" />
          <rect x="474" y="104" width="18" height="122" fill="#451A13" stroke="#D97706" strokeWidth="1.2" />
          <rect x="200" y="104" width="12" height="122" fill="#32140F" stroke="#B45309" strokeWidth="1" />
          <rect x="428" y="104" width="12" height="122" fill="#32140F" stroke="#B45309" strokeWidth="1" />
          {/* Intricate Torana arch motif */}
          <path d="M212 128 Q320 88 428 128" fill="none" stroke="#F59E0B" strokeWidth="2.5" />
          <circle cx="320" cy="112" r="24" fill="#2A1210" stroke="#F59E0B" strokeWidth="1.5" />
          <circle cx="320" cy="112" r="10" fill="#DC2626" />
          {/* Warm tungsten spotlight washes */}
          <polygon points="220,104 175,226 265,226" fill="#F59E0B" fillOpacity="0.14" />
          <polygon points="320,104 260,226 380,226" fill="#F59E0B" fillOpacity="0.18" />
          <polygon points="420,104 375,226 465,226" fill="#F59E0B" fillOpacity="0.14" />
          {/* Low-profile marley dance deck */}
          <rect x="115" y="226" width="410" height="22" fill="#2C1612" stroke="#DC2626" strokeWidth="1.5" />
          {/* Brass oil lamp markers */}
          <circle cx="132" cy="218" r="5" fill="#FBBF24" />
          <circle cx="508" cy="218" r="5" fill="#FBBF24" />
          <rect x="218" y="152" width="204" height="38" rx="4" fill="#120C0B" fillOpacity="0.88" />
          <text x="320" y="168" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
            CARVED TIMBER PROSCENIUM &amp;
          </text>
          <text x="320" y="182" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
            ACOUSTIC ENSEMBLE DECK
          </text>
          <text x="320" y="276" textAnchor="middle" fill="#A8A29E" fontSize="10" fontFamily="monospace">
            10M × 8M NON-SLIP DANCE DECK · INSTRUMENT MICING · HERITAGE GREEN ROOM REAR
          </text>
        </svg>
      );

    case 'electronic':
      return (
        <svg
          viewBox="0 0 640 300"
          role="img"
          aria-label="Architectural elevation schematic of Stage 3: Electronic Music Stage"
          className="h-auto w-full rounded-xl border border-white/15 bg-[#09090B]"
        >
          <rect width="640" height="300" fill="#09090B" />
          {/* Minimalist architectural monolith portals */}
          <rect x="130" y="42" width="380" height="196" fill="#141214" stroke="#3F3F46" strokeWidth="1.5" />
          <rect x="156" y="62" width="328" height="176" fill="#0E0D0F" stroke="#F59E0B" strokeWidth="1.4" />
          <rect x="186" y="82" width="268" height="156" fill="#181210" stroke="#DC2626" strokeWidth="1.2" />
          {/* Geometric LED linear battens */}
          {[100, 118, 136, 154].map((y, idx) => (
            <line
              key={y}
              x1={210 + idx * 14}
              y1={y}
              x2={430 - idx * 14}
              y2={y}
              stroke="#F59E0B"
              strokeWidth="2"
              strokeOpacity={0.9 - idx * 0.15}
            />
          ))}
          {/* Elevated DJ Console */}
          <rect x="250" y="178" width="140" height="40" fill="#1C1917" stroke="#F59E0B" strokeWidth="1.8" />
          <line x1="262" y1="187" x2="378" y2="187" stroke="#EF4444" strokeWidth="2" />
          {/* Directional sub-bass stacks */}
          <rect x="142" y="178" width="34" height="58" fill="#1F1A17" stroke="#D97706" strokeWidth="1.2" />
          <rect x="464" y="178" width="34" height="58" fill="#1F1A17" stroke="#D97706" strokeWidth="1.2" />
          {/* Laser / haze fan */}
          <line x1="320" y1="84" x2="170" y2="250" stroke="#F59E0B" strokeOpacity="0.32" strokeWidth="1.5" />
          <line x1="320" y1="84" x2="470" y2="250" stroke="#EF4444" strokeOpacity="0.32" strokeWidth="1.5" />
          <text x="320" y="206" textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="monospace" fontWeight="bold">
            ELEVATED DJ CONSOLE
          </text>
          <text x="320" y="274" textAnchor="middle" fill="#A8A29E" fontSize="10" fontFamily="monospace">
            MONOLITH COURTYARD FRAME · STEERED 4-POINT CLUB PA · BAFFLED ACOUSTICS
          </text>
        </svg>
      );

    case 'acoustic':
      return (
        <svg
          viewBox="0 0 640 300"
          role="img"
          aria-label="Architectural elevation schematic of Stage 4: Acoustic and World Music Stage"
          className="h-auto w-full rounded-xl border border-white/15 bg-[#120F0C]"
        >
          <rect width="640" height="300" fill="#120F0C" />
          {/* Intimate timber pavilion */}
          <line x1="160" y1="68" x2="480" y2="68" stroke="#D97706" strokeWidth="3" />
          <rect x="172" y="68" width="12" height="145" fill="#451A03" stroke="#B45309" strokeWidth="1" />
          <rect x="456" y="68" width="12" height="145" fill="#451A03" stroke="#B45309" strokeWidth="1" />
          {/* Timber lattice backdrop */}
          {[220, 250, 280, 310, 340, 370, 400, 420].map((x) => (
            <line key={x} x1={x} y1="74" x2={x} y2="206" stroke="#78350F" strokeWidth="1" strokeOpacity="0.65" />
          ))}
          {/* Hanging Edison bulbs / Lokta lanterns */}
          {[205, 248, 290, 350, 392, 435].map((x, idx) => (
            <g key={x}>
              <line x1={x} y1="68" x2={x} y2={98 + (idx % 2) * 18} stroke="#F59E0B" strokeWidth="1" />
              <circle cx={x} cy={104 + (idx % 2) * 18} r="7" fill="#FBBF24" fillOpacity="0.88" />
            </g>
          ))}
          {/* Timber deck + woven rug seating arc */}
          <rect x="150" y="206" width="340" height="18" fill="#3F2212" stroke="#EAB308" strokeWidth="1.2" />
          <path d="M120 250 Q320 226 520 250" fill="none" stroke="#DC2626" strokeWidth="6" strokeOpacity="0.65" />
          <rect x="196" y="142" width="248" height="38" rx="4" fill="#120F0C" fillOpacity="0.9" />
          <text x="320" y="158" textAnchor="middle" fill="#FEF08A" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
            WARM TIMBER PAVILION
          </text>
          <text x="320" y="174" textAnchor="middle" fill="#FEF08A" fontSize="9" fontFamily="monospace" fontWeight="bold">
            STRING &amp; VOCAL POINT-SOURCE PA
          </text>
          <text x="320" y="278" textAnchor="middle" fill="#A8A29E" fontSize="10" fontFamily="monospace">
            8M × 6M WOOD DECK · LOKTA LANTERN CANOPY · WOVEN DHAKA RUG SEATING
          </text>
        </svg>
      );

    case 'street':
      return (
        <svg
          viewBox="0 0 640 300"
          role="img"
          aria-label="Architectural elevation schematic of Stage 5: Street Culture and Community Stage"
          className="h-auto w-full rounded-xl border border-white/15 bg-[#100E10]"
        >
          <rect width="640" height="300" fill="#100E10" />
          {/* Urban scaffold frame + live graffiti mural wings */}
          <rect x="128" y="64" width="384" height="148" fill="#181418" stroke="#52525B" strokeWidth="1.5" />
          {/* Left & Right Live Graffiti Panels */}
          <rect x="140" y="78" width="84" height="122" fill="#2A1215" stroke="#EF4444" strokeWidth="1.5" />
          <rect x="416" y="78" width="84" height="122" fill="#271A0C" stroke="#F59E0B" strokeWidth="1.5" />
          <path d="M152 162 L180 105 L210 155" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
          <path d="M430 158 Q458 102 486 158" fill="none" stroke="#EF4444" strokeWidth="2.2" />
          {/* Raised MC & Beatbox Deck */}
          <rect x="236" y="148" width="168" height="52" fill="#1F1B1D" stroke="#F59E0B" strokeWidth="1.4" />
          <rect x="242" y="84" width="156" height="54" fill="#2E1113" stroke="#EF4444" strokeWidth="1.2" />
          {/* Open Dance Cypher Circle in foreground */}
          <ellipse cx="320" cy="236" rx="145" ry="24" fill="#271212" stroke="#EF4444" strokeWidth="2" strokeDasharray="8 4" />
          <text x="320" y="107" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
            SOLIDARITY MURAL
          </text>
          <text x="320" y="122" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
            &amp; SPOKEN WORD
          </text>
          <text x="182" y="191" textAnchor="middle" fill="#FDE68A" fontSize="8" fontFamily="monospace">
            LIVE ART L
          </text>
          <text x="458" y="191" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontFamily="monospace">
            LIVE ART R
          </text>
          <text x="320" y="240" textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="monospace" fontWeight="bold">
            8M × 8M GROUND DANCE CYPHER FLOOR
          </text>
          <text x="320" y="282" textAnchor="middle" fill="#A8A29E" fontSize="10" fontFamily="monospace">
            SCAFFOLD MC DECK · 6× WIRELESS MICS · LIVE GRAFFITI FRAMES · OPEN CYPHER
          </text>
        </svg>
      );
  }
}

export function ThamelMasterplanSvg({ publicOnly = false }: { publicOnly?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-[#0F0D0C] p-5 text-white sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="text-[11px] font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
            Conceptual Spatial Masterplan · Precinct Architecture
          </div>
          <h3 className="font-display mt-1 text-xl font-extrabold text-white">
            Thamel Carnival 5-Stage Zoning &amp; Safety Circulation Map
          </h3>
        </div>
        <span className="font-mono text-[11px] font-semibold text-[#FCA5A5]">
          SUBJECT TO PHYSICAL SITE INSPECTION &amp; KMC APPROVAL
        </span>
      </div>

      <svg
        viewBox="0 0 920 500"
        role="img"
        aria-label="Conceptual masterplan map of Thamel Carnival showing five proposed stages, pedestrian corridors, food and bazaar zones, medical stations, security command centre, and emergency egress routes"
        className="h-auto w-full rounded-xl border border-white/10 bg-[#0A0808]"
      >
        {/* Subtle Urban Block Grid */}
        <defs>
          <pattern id="thamelGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFFFFF" strokeOpacity="0.04" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="920" height="500" fill="url(#thamelGrid)" />

        {/* Urban Heritage Fabric Blocks */}
        <rect x="40" y="36" width="210" height="120" rx="6" fill="#171413" stroke="#292320" />
        <rect x="670" y="36" width="210" height="120" rx="6" fill="#171413" stroke="#292320" />
        <rect x="40" y="336" width="210" height="126" rx="6" fill="#171413" stroke="#292320" />
        <rect x="670" y="336" width="210" height="126" rx="6" fill="#171413" stroke="#292320" />

        {/* Primary Pedestrian & Emergency Corridors */}
        <path
          d="M 80 245 L 840 245"
          stroke="#F59E0B"
          strokeOpacity="0.22"
          strokeWidth="36"
          strokeLinecap="round"
        />
        <path
          d="M 460 54 L 460 448"
          stroke="#F59E0B"
          strokeOpacity="0.18"
          strokeWidth="32"
          strokeLinecap="round"
        />
        {/* 3m Clear Emergency Fire Spine */}
        <line x1="60" y1="245" x2="860" y2="245" stroke="#EF4444" strokeWidth="2" strokeDasharray="8 6" />
        <line x1="460" y1="54" x2="460" y2="448" stroke="#EF4444" strokeWidth="2" strokeDasharray="8 6" />

        {/* STAGE 1: HIMALAYAN MAIN STAGE (North Anchor Plaza) */}
        <rect x="290" y="36" width="340" height="92" rx="8" fill="#2A160B" stroke="#F59E0B" strokeWidth="2.2" />
        <text x="460" y="66" textAnchor="middle" fill="#FBBF24" fontSize="13" fontFamily="monospace" fontWeight="bold">
          STAGE 01 · HIMALAYAN MAIN STAGE
        </text>
        <text x="460" y="86" textAnchor="middle" fill="#F5F5F4" fontSize="10.5" fontFamily="sans-serif">
          Headline Concerts · Ceremonies · 3,500–5,000 Capacity Zone
        </text>
        <text x="460" y="106" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontFamily="monospace">
          Dual Emergency Egress Lanes · MOJO Barrier Pit
        </text>

        {/* STAGE 2: CULTURAL HERITAGE STAGE (East Courtyard) */}
        <rect x="676" y="168" width="204" height="114" rx="8" fill="#2C1111" stroke="#DC2626" strokeWidth="2" />
        <text x="778" y="198" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontFamily="monospace" fontWeight="bold">
          STAGE 02 · HERITAGE
        </text>
        <text x="778" y="218" textAnchor="middle" fill="#F5F5F4" fontSize="10" fontFamily="sans-serif">
          Newari, Gurung, Tamang &amp; Tharu
        </text>
        <text x="778" y="236" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="monospace">
          Artisan Zone + Backstage
        </text>

        {/* STAGE 3: ELECTRONIC MUSIC STAGE (West Baffled Courtyard) */}
        <rect x="40" y="168" width="204" height="114" rx="8" fill="#1D160B" stroke="#D97706" strokeWidth="2" />
        <text x="142" y="198" textAnchor="middle" fill="#FBBF24" fontSize="12" fontFamily="monospace" fontWeight="bold">
          STAGE 03 · ELECTRONIC
        </text>
        <text x="142" y="218" textAnchor="middle" fill="#F5F5F4" fontSize="10" fontFamily="sans-serif">
          DJ Collectives · House &amp; Techno
        </text>
        <text x="142" y="236" textAnchor="middle" fill="#A8A29E" fontSize="9.5" fontFamily="monospace">
          Acoustic-Baffled Courtyard
        </text>

        {/* STAGE 4: ACOUSTIC & WORLD STAGE (South-West Pocket) */}
        <rect x="52" y="350" width="186" height="96" rx="8" fill="#1C1910" stroke="#EAB308" strokeWidth="1.8" />
        <text x="145" y="382" textAnchor="middle" fill="#FEF08A" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
          STAGE 04 · ACOUSTIC
        </text>
        <text x="145" y="402" textAnchor="middle" fill="#F5F5F4" fontSize="10" fontFamily="sans-serif">
          Indie · Folk Fusion · World
        </text>
        <text x="145" y="422" textAnchor="middle" fill="#A8A29E" fontSize="9" fontFamily="monospace">
          Intimate Garden / Café Pocket
        </text>

        {/* STAGE 5: STREET CULTURE & COMMUNITY STAGE (South-East Plaza) */}
        <rect x="682" y="350" width="186" height="96" rx="8" fill="#241114" stroke="#EF4444" strokeWidth="1.8" />
        <text x="775" y="382" textAnchor="middle" fill="#FCA5A5" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
          STAGE 05 · STREET CULTURE
        </text>
        <text x="775" y="402" textAnchor="middle" fill="#F5F5F4" fontSize="10" fontFamily="sans-serif">
          Hip-Hop · Dance · Graffiti · Poetry
        </text>
        <text x="775" y="422" textAnchor="middle" fill="#A8A29E" fontSize="9" fontFamily="monospace">
          Youth Cypher Floor
        </text>

        {/* EXPERIENCE ZONES ALONG CENTRAL CORRIDORS */}
        {/* Food & Beverage Culinary Spine */}
        <rect x="275" y="156" width="160" height="58" rx="6" fill="#231912" stroke="#F59E0B" strokeWidth="1.2" />
        <text x="355" y="180" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
          FOOD FESTIVAL ZONE
        </text>
        <text x="355" y="198" textAnchor="middle" fill="#D6D3D1" fontSize="9.5" fontFamily="sans-serif">
          Newari &amp; Street Food Stalls
        </text>

        {/* Handicraft & Tourism Promotion Zone */}
        <rect x="485" y="156" width="164" height="58" rx="6" fill="#231912" stroke="#F59E0B" strokeWidth="1.2" />
        <text x="567" y="180" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
          HANDICRAFT &amp; TOURISM
        </text>
        <text x="567" y="198" textAnchor="middle" fill="#D6D3D1" fontSize="9.5" fontFamily="sans-serif">
          Artisans · Treks · Hotels Desk
        </text>

        {/* Visitor Hospitality OR Brand Activation Zone */}
        <rect x="275" y="282" width="160" height="58" rx="6" fill="#1F1816" stroke="#D97706" strokeWidth="1.2" />
        <text x="355" y="306" textAnchor="middle" fill="#FBBF24" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
          {publicOnly ? 'VISITOR HOSPITALITY' : 'BRAND ACTIVATIONS'}
        </text>
        <text x="355" y="324" textAnchor="middle" fill="#D6D3D1" fontSize="9.5" fontFamily="sans-serif">
          {publicOnly ? 'Water Points & Rest Lounge' : 'Sponsor Pavilions & Demos'}
        </text>

        <rect x="485" y="282" width="164" height="58" rx="6" fill="#1F1816" stroke="#DC2626" strokeWidth="1.2" />
        <text x="567" y="306" textAnchor="middle" fill="#FCA5A5" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
          ART &amp; SOLIDARITY ZONE
        </text>
        <text x="567" y="324" textAnchor="middle" fill="#D6D3D1" fontSize="9.5" fontFamily="sans-serif">
          Live Murals · Zenz Photo Wall
        </text>

        {/* CENTRAL COMMAND, SECURITY & INFO HUB */}
        <rect x="366" y="366" width="188" height="72" rx="8" fill="#1C1917" stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1.5" />
        <text x="460" y="394" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontFamily="monospace" fontWeight="bold">
          COMMAND &amp; INFO CENTRE
        </text>
        <text x="460" y="412" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontFamily="sans-serif">
          KMC · Nepal Police · CCTV · Lost &amp; Found
        </text>

        {/* MEDICAL & EMERGENCY MARKERS */}
        <rect x="46" y="48" width="144" height="36" rx="5" fill="#7F1D1D" stroke="#FCA5A5" strokeWidth="1" />
        <text x="118" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="monospace" fontWeight="bold">
          + MEDICAL &amp; EGRESS N
        </text>

        <rect x="730" y="48" width="144" height="36" rx="5" fill="#1F2937" stroke="#9CA3AF" strokeWidth="1" />
        <text x="802" y="70" textAnchor="middle" fill="#FDE68A" fontSize="10" fontFamily="monospace" fontWeight="bold">
          WASTE &amp; WATER HUB
        </text>

        <rect x="275" y="454" width="150" height="30" rx="4" fill="#7F1D1D" stroke="#FCA5A5" strokeWidth="1" />
        <text x="350" y="473" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
          + MEDICAL BAY SOUTH
        </text>

        <rect x="495" y="454" width="150" height="30" rx="4" fill="#1F2937" stroke="#9CA3AF" strokeWidth="1" />
        <text x="570" y="473" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
          EMERGENCY EXIT SOUTH
        </text>
      </svg>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-300">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="font-mono text-[#F59E0B]">— Pedestrian Movement Loops</span>
          <span className="font-mono text-[#EF4444]">- - 3m Unobstructed Emergency Fire Lane</span>
          <span className="font-mono text-white">■ Command, Medical &amp; Waste Nodes</span>
        </div>
      </div>
    </div>
  );
}

export function FundingReleaseInfographic({ publicOnly = false }: { publicOnly?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-[#110E0D] p-6 text-white sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/12 pb-5">
        <div>
          <div className="text-xs font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
            Government Funding Release Architecture
          </div>
          <h3 className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
            Two-Installment Disbursement Schedule
          </h3>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-[11px] font-bold tracking-[0.14em] text-stone-400 uppercase">
            100% Total Government Funding
          </div>
          <div className="font-mono text-2xl font-extrabold text-[#FBBF24] tabular-nums sm:text-3xl">
            NPR 1.10 Crore
          </div>
        </div>
      </div>

      {/* Visual Split Proportion Bar */}
      <div className="mt-7">
        <div className="flex h-14 w-full overflow-hidden rounded-xl border border-white/15">
          <div className="flex flex-1 items-center justify-between gap-2 bg-[#F59E0B] px-3 text-[#110D0A] sm:px-4">
            <span className="font-display text-xs font-extrabold whitespace-nowrap uppercase sm:text-sm">
              80% Pre-Event · NPR 88 Lakhs
            </span>
            <span className="hidden font-mono text-xs font-bold whitespace-nowrap tabular-nums sm:inline">
              NPR 88,00,000
            </span>
          </div>
          <div className="flex w-[32%] shrink-0 items-center justify-center bg-[#DC2626] px-2 text-white sm:w-[20%]">
            <span className="font-display text-xs font-extrabold whitespace-nowrap uppercase">
              20% · 22L
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-stone-300 tabular-nums">
          <span>80% PRE-EVENT – NPR 88 LAKHS</span>
          <span>20% POST-EVENT – NPR 22 LAKHS</span>
          <span className="font-bold text-[#FBBF24]">100% TOTAL – NPR 1.10 CRORE</span>
        </div>
      </div>

      {/* Explicit Audit / Separation Notice */}
      <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-relaxed text-stone-300">
        {publicOnly ? (
          <>
            <strong className="text-white">Full Public Grant Accountability:</strong> The NPR 1.10
            Crore government grant funds 100% of verified production, cultural artist, infrastructure,
            and safety costs documented with official VAT invoices. The final 20% (NPR 22 Lakhs) is
            released within <strong className="text-[#FBBF24]">15 working days</strong> after
            acceptance of the completion report, audited financial statements, and supporting bills.
          </>
        ) : (
          <>
            <strong className="text-white">Strict Ledger Separation:</strong> The NPR 1.10 Crore
            government grant funds verified public festival production and operations only—it is not
            classified as private organiser profit or commercial revenue. Post-event 20% (NPR 22
            Lakhs) is triggered within <strong className="text-[#FBBF24]">15 working days</strong>{' '}
            after acceptance of the completion report, audited financial statements, and supporting
            invoices.
          </>
        )}
      </div>
    </div>
  );
}

export function EconomicValueInfographic() {
  return (
    <div className="rounded-2xl border border-white/15 bg-[#110E0D] p-6 text-white sm:p-8">
      <div className="border-b border-white/12 pb-5">
        <div className="text-xs font-bold tracking-[0.16em] text-[#F59E0B] uppercase">
          Dual-Track Financial Dashboard
        </div>
        <h3 className="font-display mt-1 text-2xl font-extrabold text-white uppercase">
          Total Event Economic Value · NPR 2.40 Crore
        </h3>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#F59E0B]/35 bg-[#1A1410] p-5">
          <div className="text-[11px] font-bold tracking-[0.12em] text-[#F59E0B] uppercase">
            Track A · Government Grant
          </div>
          <div className="font-mono mt-2 text-2xl font-extrabold text-white tabular-nums">
            NPR 1,10,00,000
          </div>
          <div className="mt-1 text-xs font-semibold text-stone-300">
            100% Production &amp; Operational Expenditure
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-[#F59E0B]" style={{ width: '45.8%' }} />
          </div>
          <div className="mt-2 font-mono text-[11px] text-stone-400 tabular-nums">
            45.8% of total festival economy · Non-profit grant
          </div>
        </div>

        <div className="rounded-xl border border-[#DC2626]/35 bg-[#1D1212] p-5">
          <div className="text-[11px] font-bold tracking-[0.12em] text-[#FCA5A5] uppercase">
            Track B · Commercial Target
          </div>
          <div className="font-mono mt-2 text-2xl font-extrabold text-white tabular-nums">
            NPR 1,30,00,000
          </div>
          <div className="mt-1 text-xs font-semibold text-stone-300">
            Potential Commercial Surplus (Pre-Tax)*
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-[#DC2626]" style={{ width: '54.2%' }} />
          </div>
          <div className="mt-2 font-mono text-[11px] text-stone-400 tabular-nums">
            54.2% of total festival economy · NPR 0 assumed cost*
          </div>
        </div>

        <div className="rounded-xl border border-[#FBBF24]/50 bg-[#1B170E] p-5">
          <div className="text-[11px] font-bold tracking-[0.12em] text-[#FDE68A] uppercase">
            Combined Festival Scale
          </div>
          <div className="font-mono mt-2 text-2xl font-extrabold text-[#FBBF24] tabular-nums">
            NPR 2,40,00,000
          </div>
          <div className="mt-1 text-xs font-semibold text-stone-200">
            Total Projected Economic Value
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-[#FBBF24]" style={{ width: '100%' }} />
          </div>
          <div className="mt-2 font-mono text-[11px] text-stone-300 tabular-nums">
            Track A (1.10 Cr) + Track B Target (1.30 Cr)
          </div>
        </div>
      </div>

      <p className="mt-5 text-xs leading-relaxed text-stone-400">
        *Preliminary assumption: Additional commercial expenses are modeled at NPR 0 in the initial
        projection; actual sponsorship sales commissions, collection, fulfillment, tax, and
        incremental commercial operational costs may apply. Commercial targets are not guaranteed
        commitments, and surplus retention is governed by the executed government agreement.
      </p>
    </div>
  );
}
