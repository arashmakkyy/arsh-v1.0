// Painterly portrait-orb artwork for the demo (no photo assets in the repo):
// a glossy saturated iridescent sphere — deep pink/teal, strong rim ring,
// crescent highlights, soft central sheen (no hard streak).
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 384">
<defs>
<radialGradient id="base" cx="36%" cy="28%" r="88%">
<stop offset="0%" stop-color="#eafcff"/><stop offset="18%" stop-color="#a5e8f0"/>
<stop offset="38%" stop-color="#4fb6d9"/><stop offset="58%" stop-color="#7a5fc0"/>
<stop offset="78%" stop-color="#a21c7e"/><stop offset="100%" stop-color="#4a0e63"/>
</radialGradient>
<radialGradient id="pink" cx="74%" cy="40%" r="58%">
<stop offset="0%" stop-color="#ff8fc7" stop-opacity=".98"/>
<stop offset="45%" stop-color="#ec4899" stop-opacity=".72"/>
<stop offset="75%" stop-color="#be185d" stop-opacity=".45"/>
<stop offset="100%" stop-color="#be185d" stop-opacity="0"/>
</radialGradient>
<radialGradient id="teal" cx="24%" cy="74%" r="58%">
<stop offset="0%" stop-color="#5eead4" stop-opacity=".95"/>
<stop offset="45%" stop-color="#14b8a6" stop-opacity=".7"/>
<stop offset="75%" stop-color="#0e7490" stop-opacity=".4"/>
<stop offset="100%" stop-color="#0e7490" stop-opacity="0"/>
</radialGradient>
<radialGradient id="shade" cx="50%" cy="50%" r="50%">
<stop offset="72%" stop-color="#2e1065" stop-opacity="0"/>
<stop offset="92%" stop-color="#2e1065" stop-opacity=".38"/>
<stop offset="100%" stop-color="#1e0a45" stop-opacity=".72"/>
</radialGradient>
<filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
<feGaussianBlur stdDeviation="12"/></filter>
<filter id="soft2" x="-40%" y="-40%" width="180%" height="180%">
<feGaussianBlur stdDeviation="4"/></filter>
<filter id="soft3" x="-40%" y="-40%" width="180%" height="180%">
<feGaussianBlur stdDeviation="2"/></filter>
<clipPath id="clip"><circle cx="192" cy="192" r="188"/></clipPath>
</defs>
<g clip-path="url(#clip)">
<circle cx="192" cy="192" r="188" fill="url(#base)"/>
<circle cx="192" cy="192" r="188" fill="url(#pink)"/>
<circle cx="192" cy="192" r="188" fill="url(#teal)"/>
<ellipse cx="272" cy="150" rx="90" ry="155" fill="#db2777" opacity=".42" filter="url(#soft)"/>
<ellipse cx="105" cy="275" rx="115" ry="95" fill="#0d9488" opacity=".44" filter="url(#soft)"/>
<ellipse cx="192" cy="338" rx="135" ry="58" fill="#06b6d4" opacity=".65" filter="url(#soft)"/>
<ellipse cx="88" cy="150" rx="62" ry="120" fill="#67e8f9" opacity=".5" filter="url(#soft)"/>
<ellipse cx="198" cy="205" rx="46" ry="175" fill="#ffffff" opacity=".16" filter="url(#soft)"/>
<circle cx="192" cy="192" r="188" fill="url(#shade)"/>
<ellipse cx="130" cy="104" rx="52" ry="30" fill="#ffffff" opacity=".68" filter="url(#soft)" transform="rotate(-32 126 100)"/>
<ellipse cx="122" cy="97" rx="24" ry="12" fill="#ffffff" opacity=".82" filter="url(#soft2)" transform="rotate(-32 118 94)"/>
<path d="M34 238 A188 188 0 0 0 214 378" fill="none" stroke="#5eead4" stroke-width="10" opacity=".9" filter="url(#soft2)"/>
<path d="M296 52 A188 188 0 0 1 378 228" fill="none" stroke="#f9a8d4" stroke-width="9" opacity=".9" filter="url(#soft2)"/>
<path d="M60 96 A188 188 0 0 1 190 8" fill="none" stroke="#e0faff" stroke-width="7" opacity=".8" filter="url(#soft2)"/>
</g>
<circle cx="192" cy="192" r="185" fill="none" stroke="#cffafe" stroke-width="5" opacity=".9"/>
<circle cx="192" cy="192" r="188" fill="none" stroke="#2e1065" stroke-width="3" opacity=".55"/>
</svg>`;

export const orbImage = `data:image/svg+xml,${encodeURIComponent(svg)}`;
