import React from 'react';

const DOTTED_STROKE = "fill='none' stroke='#b5ab94' stroke-opacity='0.52' stroke-width='3.6' stroke-linecap='round' stroke-dasharray='0.1 7.2'";

const SAMVAD_ASSISTANT_GLYPH = `
  <path d='M65 10 C40 10 21 30 21 56 L21 71 L35 84 L38 56 C38 45 50 37 64 31 C71 28 77 35 81 46 L82 84 L99 71 L99 54 C99 29 84 14 69 14 L65 10 Z' ${DOTTED_STROKE}/>
  <path d='M36 44 C36 28 84 28 84 44 L84 56 C84 71 73 80 60 80 C47 80 36 71 36 56 Z' ${DOTTED_STROKE}/>
  <path d='M38 47 H82 M40 48 H57 V53 C57 58 53 62 48.5 62 C44 62 40 58 40 53 Z M63 48 H80 V53 C80 58 76 62 71.5 62 C67 62 63 58 63 53 Z' ${DOTTED_STROKE}/>
  <circle cx='48.5' cy='54' r='2.6' fill='#b5ab94' fill-opacity='0.55'/>
  <circle cx='71.5' cy='54' r='2.6' fill='#b5ab94' fill-opacity='0.55'/>
  <path d='M17 112 C17 90 34 79 49 79 L71 79 C86 79 103 90 103 112 Z' ${DOTTED_STROKE}/>
  <path d='M46 79 L60 108 L74 79 M60 80 L64 85 L60 90 L56 85 Z M57 90 L63 90 L63 102 L60 108 L57 102 Z' ${DOTTED_STROKE}/>
`;

const AGENT_STOCK_GLYPH = `
  <rect x='52' y='36' width='24' height='28' rx='2' ${DOTTED_STROKE}/>
  <rect x='76' y='36' width='24' height='28' rx='2' ${DOTTED_STROKE}/>
  <rect x='52' y='64' width='24' height='28' rx='2' ${DOTTED_STROKE}/>
  <rect x='76' y='64' width='24' height='28' rx='2' ${DOTTED_STROKE}/>
  <path d='M44 92 H104 M48 98 V102 M74 98 V102 M96 98 V102' ${DOTTED_STROKE}/>
  <circle cx='36' cy='34' r='11' ${DOTTED_STROKE}/>
  <path d='M25 30 C25 21 47 21 47 30 H52' ${DOTTED_STROKE}/>
  <rect x='25' y='48' width='22' height='30' rx='6' ${DOTTED_STROKE}/>
  <path d='M31 78 V98 M41 78 V98' ${DOTTED_STROKE}/>
`;

function buildDottedAgentTileSvg(glyph: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'>
    <g transform='translate(16 14) rotate(-8 34 34) scale(0.56)'>${glyph}</g>
    <g transform='translate(102 100) rotate(8 34 34) scale(0.56)'>${glyph}</g>
    <g fill='#c4bba6' fill-opacity='0.45'>
      <circle cx='132' cy='30' r='1.4'/>
      <circle cx='34' cy='132' r='1.4'/>
      <circle cx='90' cy='62' r='1.2'/>
      <circle cx='160' cy='82' r='1.2'/>
      <circle cx='72' cy='158' r='1.2'/>
      <circle cx='16' cy='92' r='1.2'/>
    </g>
  </svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
}

const ASSISTANT_WALLPAPER_URL = buildDottedAgentTileSvg(SAMVAD_ASSISTANT_GLYPH);
const STOCK_WALLPAPER_URL = buildDottedAgentTileSvg(AGENT_STOCK_GLYPH);

/**
 * Returns inline CSS background properties rendering the agent's logo in a subtle
 * dotted/stippled watermark pattern over the WhatsApp-style #EFEAE2 canvas.
 */
export function getAgentDottedWallpaperStyle(agentId?: string): React.CSSProperties {
  const backgroundImage =
    agentId === 'agent-stock' || agentId === 'stock'
      ? STOCK_WALLPAPER_URL
      : ASSISTANT_WALLPAPER_URL;

  return {
    backgroundColor: '#EFEAE2',
    backgroundImage,
    backgroundSize: '180px 180px',
    backgroundRepeat: 'repeat',
  };
}
