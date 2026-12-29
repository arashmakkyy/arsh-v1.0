// Team feature scene for the morph-nav demo: two teammates over a blue model.
import { Dabs, Grain, Strokes } from "./art";

export function TeamScene() {
  return (
    <svg viewBox="0 0 202 126" className="block aspect-[202/126] w-full" role="img" aria-label="Two teammates reviewing a blue architectural model">
      <defs>
        <linearGradient id="mn-room" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9dfca" /><stop offset="0.6" stopColor="#c9b896" /><stop offset="1" stopColor="#9c8a6c" />
        </linearGradient>
        <linearGradient id="mn-table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6d8bc" /><stop offset="1" stopColor="#a08a68" />
        </linearGradient>
        <radialGradient id="mn-skin-m" cx="0.38" cy="0.32" r="0.95">
          <stop offset="0" stopColor="#e6bc96" /><stop offset="0.6" stopColor="#c98f66" /><stop offset="1" stopColor="#9c6a48" />
        </radialGradient>
        <radialGradient id="mn-skin-w" cx="0.4" cy="0.3" r="0.95">
          <stop offset="0" stopColor="#f0cda6" /><stop offset="0.6" stopColor="#d8a878" /><stop offset="1" stopColor="#ac7c54" />
        </radialGradient>
        <linearGradient id="mn-sweater" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#333a4a" /><stop offset="0.55" stopColor="#1e2432" /><stop offset="1" stopColor="#12161f" />
        </linearGradient>
        <linearGradient id="mn-blouse" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6ecd6" /><stop offset="0.55" stopColor="#e2cfa9" /><stop offset="1" stopColor="#b89c72" />
        </linearGradient>
        <linearGradient id="mn-model" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f9bff" /><stop offset="1" stopColor="#1d49d8" />
        </linearGradient>
      </defs>
      <rect width="202" height="126" fill="url(#mn-room)" />
      {/* window light + foliage, right */}
      <path d="M150 0 h52 v84 L162 92 L150 40z" fill="#faf4e2" opacity="0.9" />
      <Dabs seed={31} n={110} x={154} y={0} w={48} h={78} colors={["#7d8f5a", "#a9b47c", "#5c6e42", "#e8e2cc", "#42522e"]} r={3.4} o={0.42} />
      <path d="M168 0 v86 M190 0 v82" stroke="#6e6152" strokeWidth="3" opacity="0.55" />
      <path d="M150 34 L202 24 M154 62 L202 52" stroke="#6e6152" strokeWidth="2.4" opacity="0.35" />
      <rect x="0" y="0" width="40" height="88" fill="#4c4234" opacity="0.42" />
      <path d="M0 0 h202 v14 L0 30z" fill="#6e5c42" opacity="0.28" />
      <Dabs seed={33} n={60} x={0} y={0} w={120} h={80} colors={["#ffffff", "#b7a582", "#8a7a5e"]} r={4} o={0.12} />
      {/* table with plans */}
      <path d="M0 92 L202 82 L202 126 L0 126z" fill="url(#mn-table)" />
      <path d="M6 104 L120 97 L132 114 L16 122z" fill="#f2ecd9" opacity="0.9" />
      <Strokes seed={35} n={36} x={14} y={100} w={104} h={18} colors={["#9db4cc", "#c3cfdd", "#7e93ad"]} len={12} o={0.5} ang={-4} />
      <Strokes seed={37} n={50} x={0} y={96} w={202} h={28} colors={["#8a7a5e", "#e6dbc2"]} len={12} o={0.16} ang={-3} />

      {/* man, left — leaning in, arm reaching to the model */}
      <path d="M8 100 q-4-38 14-52 q16-13 34-7 q17 6 19 26 l1 33z" fill="url(#mn-sweater)" />
      <path d="M16 62 q16 12 40 10 M14 80 q18 12 46 10 M22 48 q14 9 34 8" stroke="#454f63" strokeWidth="3.4" fill="none" opacity="0.65" />
      <path d="M12 96 q22 8 52 6 l2 8 H10z" fill="#0d1017" opacity="0.55" />
      <Strokes seed={39} n={70} x={10} y={44} w={62} h={56} colors={["#4a5468", "#141922", "#5d6a82"]} len={7} o={0.28} ang={38} />
      <path d="M66 66 q26 6 40 24 l-8 9 q-18-13-38-20z" fill="url(#mn-sweater)" />
      <path d="M72 74 q20 7 30 18" stroke="#454f63" strokeWidth="2.6" fill="none" opacity="0.7" />
      {/* head, three-quarter looking down-right */}
      <path d="M44 44 q-3 10 3 16 q6 5 13 2 l3-12z" fill="url(#mn-skin-m)" />
      <ellipse cx="56" cy="34" rx="14.5" ry="16.5" fill="url(#mn-skin-m)" />
      <ellipse cx="43" cy="36" rx="3.4" ry="5" fill="#c98f66" />
      <path d="M41 34 q-3-18 13-21 q17-3 19 13 q1 8-4 12 q1-10-6-14 q-12-6-19 2 q-3 4-3 8z" fill="#2c2019" />
      <Strokes seed={41} n={44} x={42} y={13} w={30} h={16} colors={["#4a382a", "#1c140f", "#5d4832"]} len={6} o={0.5} ang={18} />
      <path d="M46 44 q12 9 25 3 q-1 9-9 12 q-11 3-17-5 q-2-6 1-10z" fill="#3d2c20" opacity="0.92" />
      <Strokes seed={43} n={40} x={46} y={44} w={24} h={14} colors={["#5d4832", "#2c2019"]} len={4} o={0.5} ang={70} />
      <path d="M60 38 q4 5 3 9 q-3 2-6 0" stroke="#9c6a48" strokeWidth="1.7" fill="none" />
      <g stroke="#3a3230" strokeWidth="1.1" fill="#ffffff" fillOpacity="0.14">
        <rect x="48" y="31" width="11" height="8.6" rx="3" />
        <rect x="62" y="31" width="11" height="8.6" rx="3" />
        <path d="M59 34 h3 M48 33 l-5-2" fill="none" />
      </g>
      <path d="M52 35.6 h4 M66 35.6 h4" stroke="#2c2119" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M49 28.6 q4-2 8 0 M63 28.6 q4-2 8 0" stroke="#2c2019" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <Dabs seed={53} n={46} x={42} y={16} w={30} h={40} colors={["#e6bc96", "#9c6a48", "#7d5238"]} r={2.4} o={0.3} />
      <Dabs seed={55} n={46} x={132} y={14} w={30} h={40} colors={["#f0cda6", "#ac7c54", "#8a6242"]} r={2.4} o={0.3} />
      {/* hand over the model */}
      <path d="M98 88 q10-3 15 3 q-2 6-10 7 q-8 0-9-5z" fill="url(#mn-skin-m)" />
      <path d="M104 92 l7 4 M101 95 l7 3 M99 90 l6 5" stroke="#9c6a48" strokeWidth="1.6" strokeLinecap="round" />

      {/* woman, right — chin on hand */}
      <path d="M118 98 q-2-34 15-46 q15-11 30-4 q15 8 14 32 l-1 18z" fill="url(#mn-blouse)" />
      <path d="M126 66 q15 10 36 8 M124 82 q17 10 40 8 M134 54 q13 8 30 7" stroke="#c3a97e" strokeWidth="3" fill="none" opacity="0.8" />
      <Strokes seed={45} n={60} x={120} y={50} w={54} h={48} colors={["#fff6e0", "#c9b48e", "#a68c62"]} len={7} o={0.3} ang={42} />
      <path d="M140 58 l8 14 l9-13 q-8-5-17-1z" fill="url(#mn-skin-w)" />
      <path d="M132 74 q-8 12-6 24 l12 2 q-1-13 5-21z" fill="url(#mn-blouse)" />
      <path d="M136 62 q-6-10-2-18 l9 3 q-3 8 1 14z" fill="url(#mn-skin-w)" />
      <ellipse cx="146" cy="36" rx="13" ry="15" fill="url(#mn-skin-w)" />
      <ellipse cx="159" cy="38" rx="3" ry="4.6" fill="#d8a878" />
      <circle cx="157" cy="17" r="7.5" fill="#5f4028" />
      <path d="M132 38 q-5-20 11-24 q17-4 19 14 q1 12-5 20 q2-16-6-22 q-11-7-17 4 q-2 4-2 8z" fill="#5f4028" />
      <Strokes seed={47} n={48} x={132} y={13} w={32} h={20} colors={["#7d5a38", "#452e1c", "#96703f"]} len={6} o={0.5} ang={24} />
      <path d="M140 40 q-3 5-2 8 q3 2 5 0" stroke="#ac7c54" strokeWidth="1.5" fill="none" />
      <path d="M135 37.2 h4 M148 37.2 h4" stroke="#3a2a1c" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M133 32.6 q4-2 7 0 M146 32.6 q4-2 7 0" stroke="#452e1c" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M138 48 q5 2 9 0" stroke="#a85f4a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="131" cy="99" rx="7" ry="4" fill="url(#mn-skin-w)" />

      {/* translucent blue architectural model */}
      <path d="M58 110 L128 102 L146 114 L76 122z" fill="#e8dfc8" />
      <path d="M58 110 L76 122 L76 126 L58 115z M76 122 L146 114 L146 118 L76 126z" fill="#b3a284" />
      <g opacity="0.92">
        <path d="M72 108 v-16 l10-4 v16z" fill="#2b5cff" />
        <path d="M82 104 v-16 l12 3 v15z" fill="url(#mn-model)" />
        <path d="M72 92 l10-4 12 3-12 4z" fill="#a9c2ff" />
        <path d="M96 106 v-24 l9-4 v24z" fill="#1d49d8" />
        <path d="M105 102 v-24 l11 4 v23z" fill="url(#mn-model)" />
        <path d="M96 82 l9-4 11 4-11 4z" fill="#c3d4ff" />
        <path d="M118 104 v-13 l9-3 v13z" fill="#2b5cff" />
        <path d="M127 101 v-13 l10 3 v12z" fill="#3d6bff" />
        <path d="M118 91 l9-3 10 3-10 3z" fill="#a9c2ff" />
      </g>
      <path d="M76 96 h4 M76 101 h4 M88 92 h4 M88 98 h4 M100 88 h4 M100 94 h4 M100 100 h4 M110 90 h4 M110 96 h4 M122 96 h4 M131 95 h4" stroke="#dbe6ff" strokeWidth="1.8" opacity="0.9" />
      <path d="M72 108 L137 101 M82 104 v-16 M105 102 v-24 M127 101 v-13" stroke="#dbe6ff" strokeWidth="0.9" opacity="0.7" />

      {/* laptop, right edge */}
      <path d="M164 96 L202 88 L202 118 L172 122z" fill="#3a3f49" />
      <path d="M168 97 L198 91 L198 113 L174 117z" fill="#c7d4e2" />
      <Strokes seed={49} n={22} x={172} y={94} w={24} h={18} colors={["#8fa6bd", "#e8f0f8", "#6e86a0"]} len={9} o={0.55} ang={-8} />
      <path d="M164 96 L172 122 L158 124 L152 104z" fill="#9aa2ae" />
      <Dabs seed={51} n={90} x={0} y={0} w={202} h={126} colors={["#ffffff", "#7a6c55"]} r={3.2} o={0.09} />
      <Grain id="mn-b" seed={5} />
    </svg>
  );
}
