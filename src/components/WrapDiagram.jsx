import React from 'react';

const CENTER = 60;
const DIAMOND_HALF = 54; // 6px padding in the 120×120 viewBox
const DIAMOND_SPAN = 2 * DIAMOND_HALF;

export function getWrapDiagramLayout(dimensions, paperDiagonal) {
  // Project the chosen base onto the theoretical sheet at the same scale.
  const boxW = paperDiagonal ? (dimensions.width / paperDiagonal) * DIAMOND_SPAN : 44;
  const boxH = paperDiagonal ? (dimensions.depth / paperDiagonal) * DIAMOND_SPAN : 36;

  const halfW = boxW / 2;
  const halfH = boxH / 2;

  // Box corners
  const boxLeft   = CENTER - halfW;
  const boxRight  = CENTER + halfW;
  const boxTop    = CENTER - halfH;
  const boxBottom = CENTER + halfH;

  // Diamond points (N, E, S, W)
  const dN = [CENTER,               CENTER - DIAMOND_HALF];
  const dE = [CENTER + DIAMOND_HALF, CENTER              ];
  const dS = [CENTER,               CENTER + DIAMOND_HALF];
  const dW = [CENTER - DIAMOND_HALF, CENTER              ];

  return { boxW, boxH, boxLeft, boxRight, boxTop, boxBottom, dN, dE, dS, dW };
}

export default function WrapDiagram({ dimensions, paperDiagonal, className = '' }) {
  const { boxW, boxH, boxLeft, boxRight, boxTop, boxBottom, dN, dE, dS, dW } =
    getWrapDiagramLayout(dimensions, paperDiagonal);

  return (
    <svg
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full max-w-[180px] mx-auto opacity-60 dark:opacity-50 ${className}`}
      aria-hidden="true"
    >
      {/* Outer diamond (paper square rotated 45°) */}
      <polygon
        points={`${dN[0]},${dN[1]} ${dE[0]},${dE[1]} ${dS[0]},${dS[1]} ${dW[0]},${dW[1]}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="3 2"
        className="text-stone-500 dark:text-stone-400"
      />

      {/* Inner box (the parcel, top-down) */}
      <rect
        x={boxLeft}
        y={boxTop}
        width={boxW}
        height={boxH}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        className="text-stone-600 dark:text-stone-400"
      />

      {/* Centre crosshair guide lines */}
      <line
        x1={dW[0]} y1={dW[1]} x2={dE[0]} y2={dE[1]}
        stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 3"
        className="text-stone-400 dark:text-stone-500"
      />
      <line
        x1={dN[0]} y1={dN[1]} x2={dS[0]} y2={dS[1]}
        stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 3"
        className="text-stone-400 dark:text-stone-500"
      />

      {/* Fold lines — each diamond corner to its two nearest box corners */}
      <line x1={dN[0]} y1={dN[1]} x2={boxLeft}  y2={boxTop}    stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />
      <line x1={dN[0]} y1={dN[1]} x2={boxRight} y2={boxTop}    stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />
      <line x1={dE[0]} y1={dE[1]} x2={boxRight} y2={boxTop}    stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />
      <line x1={dE[0]} y1={dE[1]} x2={boxRight} y2={boxBottom} stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />
      <line x1={dS[0]} y1={dS[1]} x2={boxRight} y2={boxBottom} stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />
      <line x1={dS[0]} y1={dS[1]} x2={boxLeft}  y2={boxBottom} stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />
      <line x1={dW[0]} y1={dW[1]} x2={boxLeft}  y2={boxBottom} stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />
      <line x1={dW[0]} y1={dW[1]} x2={boxLeft}  y2={boxTop}    stroke="currentColor" strokeWidth="0.7" className="text-stone-400" />

      {/* Diamond corner dots */}
      {[dN, dE, dS, dW].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.5" fill="currentColor" className="text-stone-400 dark:text-stone-500" />
      ))}
    </svg>
  );
}
