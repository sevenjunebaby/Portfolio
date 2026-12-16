import React from "react";

// Line illustrations for project cards (240x120). Neutral strokes use the
// current text colour, the pink accent marks each project's key idea.
// .glyph__flow dashes start moving when the card is hovered or focused.

const Chat = () => (
  <>
    <g className="glyph__line">
      <rect x="28" y="22" width="96" height="40" rx="12" />
      <path d="M44 62l-6 12 16-12" />
      <path d="M44 37h56M44 47h36" />
    </g>
    <rect x="116" y="58" width="96" height="40" rx="12" className="glyph__accent" />
    <path d="M196 98l6 12-16-12" className="glyph__accent-stroke" />
    <g className="glyph__dots">
      <circle cx="146" cy="78" r="4" />
      <circle cx="164" cy="78" r="4" />
      <circle cx="182" cy="78" r="4" />
    </g>
  </>
);

const Rag = () => (
  <>
    <g className="glyph__line">
      <rect x="14" y="30" width="38" height="50" rx="4" />
      <path d="M22 44h22M22 54h22M22 64h14" />
      <path d="M60 55h36" strokeDasharray="3 5" className="glyph__flow" />
      <circle cx="120" cy="40" r="5" />
      <circle cx="136" cy="62" r="5" />
      <circle cx="112" cy="78" r="5" />
      <path d="M120 40l16 22-24 16" />
      <path d="M146 55h36" strokeDasharray="3 5" className="glyph__flow" />
    </g>
    <rect x="190" y="35" width="38" height="40" rx="10" className="glyph__accent" />
    <path d="M200 55h18" className="glyph__accent-stroke" />
  </>
);

const Detect = () => (
  <>
    <g className="glyph__line">
      <rect x="30" y="14" width="180" height="92" rx="8" />
      <circle cx="78" cy="70" r="16" />
      <path d="M136 86l18-32 18 32z" />
    </g>
    <rect x="54" y="46" width="48" height="48" rx="3" className="glyph__box" strokeDasharray="5 4" />
    <rect x="126" y="44" width="56" height="50" rx="3" className="glyph__accent-stroke glyph__flow" strokeDasharray="5 4" />
    <rect x="126" y="32" width="34" height="12" rx="2" className="glyph__accent-fill" />
  </>
);

const NETWORK_LAYERS = [
  [30, 60, 90],
  [24, 48, 72, 96],
  [42, 78],
];
const NETWORK_X = [60, 120, 180];

const Network = () => (
  <>
    <g className="glyph__line glyph__faint">
      {NETWORK_LAYERS.slice(0, -1).flatMap((layer, li) =>
        layer.flatMap((y1, a) =>
          NETWORK_LAYERS[li + 1].map((y2, b) => (
            <path key={`${li}-${a}-${b}`} d={`M${NETWORK_X[li]} ${y1}L${NETWORK_X[li + 1]} ${y2}`} />
          ))
        )
      )}
    </g>
    <g className="glyph__node">
      {NETWORK_LAYERS.slice(0, -1).flatMap((layer, li) =>
        layer.map((y) => <circle key={`n${li}-${y}`} cx={NETWORK_X[li]} cy={y} r="7" />)
      )}
      <circle cx="180" cy="78" r="7" />
    </g>
    <circle cx="180" cy="42" r="9" className="glyph__accent glyph__ring-accent" />
  </>
);

const Cluster = () => (
  <>
    <g className="glyph__line">
      <circle cx="60" cy="60" r="28" strokeDasharray="2 4" />
      <circle cx="180" cy="72" r="28" strokeDasharray="2 4" />
    </g>
    <g className="glyph__dot">
      <circle cx="48" cy="52" r="3.5" />
      <circle cx="66" cy="46" r="3.5" />
      <circle cx="58" cy="66" r="3.5" />
      <circle cx="72" cy="70" r="3.5" />
      <circle cx="168" cy="66" r="3.5" />
      <circle cx="186" cy="62" r="3.5" />
      <circle cx="178" cy="82" r="3.5" />
      <circle cx="194" cy="80" r="3.5" />
    </g>
    <g className="glyph__ring-accent">
      <circle cx="120" cy="44" r="28" className="glyph__accent-stroke" strokeDasharray="2 4" />
      <g className="glyph__accent-fill">
        <circle cx="110" cy="36" r="3.5" />
        <circle cx="128" cy="34" r="3.5" />
        <circle cx="116" cy="52" r="3.5" />
        <circle cx="132" cy="52" r="3.5" />
      </g>
    </g>
  </>
);

const Classify = () => (
  <>
    <g className="glyph__line">
      <path d="M30 104V16M30 104h180" />
    </g>
    <path d="M62 104 196 18" className="glyph__accent-stroke glyph__flow" strokeDasharray="4 5" />
    <g className="glyph__dot">
      <circle cx="58" cy="44" r="4" />
      <circle cx="78" cy="30" r="4" />
      <circle cx="86" cy="56" r="4" />
      <circle cx="104" cy="38" r="4" />
      <circle cx="64" cy="70" r="4" />
      <circle cx="124" cy="26" r="4" />
    </g>
    <g className="glyph__accent-fill">
      <circle cx="150" cy="84" r="4" />
      <circle cx="176" cy="70" r="4" />
      <circle cx="132" cy="94" r="4" />
      <circle cx="188" cy="92" r="4" />
      <circle cx="164" cy="56" r="4" />
      <circle cx="198" cy="54" r="4" />
    </g>
  </>
);

const GLYPHS = { chat: Chat, rag: Rag, detect: Detect, network: Network, cluster: Cluster, classify: Classify };

const ProjectGlyph = ({ type }) => {
  const Glyph = GLYPHS[type] ?? Rag;
  return (
    <svg viewBox="0 0 240 120" className="glyph" aria-hidden="true" focusable="false">
      <Glyph />
    </svg>
  );
};

export default ProjectGlyph;
