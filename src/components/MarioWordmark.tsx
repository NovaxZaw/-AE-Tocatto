import React from 'react';
import {
  buildInlineMarioLogoLayout,
  CAT_EAR_LEFT_POLY,
  CAT_EAR_RIGHT_POLY,
  CAT_INNER_EAR_LEFT_POLY,
  CAT_INNER_EAR_RIGHT_POLY,
  glyphToSvgPath,
  MARIO_GLYPHS,
  polyToSvgPath,
  TOMATO_LEAF_POLY,
} from '../utils/marioLogoFont';

export const MARIO_LETTER_COLORS = [
  '#049CD8', // A - Mario Blue
  '#FBD000', // E - Mario Yellow
  '#FFFFFF', // space
  '#43B047', // T - Mario Green
  '#E52521', // O - Tomato Red
  '#FBD000', // C - Mario Yellow
  '#049CD8', // A - Mario Blue
  '#43B047', // T - Mario Green
  '#FBD000', // T - Mario Yellow
  '#E52521', // O - Cat Red
] as const;

interface MarioWordmarkProps {
  className?: string;
}

const INLINE_LAYOUT = buildInlineMarioLogoLayout();
const LEAF_PATH = polyToSvgPath(TOMATO_LEAF_POLY);
const EAR_L_PATH = polyToSvgPath(CAT_EAR_LEFT_POLY);
const EAR_R_PATH = polyToSvgPath(CAT_EAR_RIGHT_POLY);
const INNER_EAR_L_PATH = polyToSvgPath(CAT_INNER_EAR_LEFT_POLY);
const INNER_EAR_R_PATH = polyToSvgPath(CAT_INNER_EAR_RIGHT_POLY);

export const MarioWordmark: React.FC<MarioWordmarkProps> = ({ className = '' }) => {
  return (
    <span
      className={`inline-flex items-center select-none ${className}`}
      aria-label="AE Tocatto"
    >
      <svg
        viewBox={`0 0 ${INLINE_LAYOUT.viewBoxW} ${INLINE_LAYOUT.viewBoxH}`}
        className="h-7 sm:h-8 w-auto block overflow-visible"
        aria-hidden="true"
      >
        {/* Pass 1: Unified heavy black 3D offset drop shadow */}
        {INLINE_LAYOUT.letters.map((item, idx) => {
          const def = MARIO_GLYPHS[item.ch];
          if (!def) return null;
          const d = glyphToSvgPath(def);
          const xform = `translate(${item.cx + 2.4}, ${item.cy + 3.0}) rotate(${item.rotDeg}) scale(${item.scale})`;
          return (
            <g key={`sh-${idx}`} transform={xform}>
              {item.art === 'cat-ears' && (
                <>
                  <path d={EAR_L_PATH} fill="#0D1017" stroke="#0D1017" strokeWidth={18} strokeLinejoin="round" />
                  <path d={EAR_R_PATH} fill="#0D1017" stroke="#0D1017" strokeWidth={18} strokeLinejoin="round" />
                </>
              )}
              {item.art === 'tomato-leaf' && (
                <path d={LEAF_PATH} fill="#0D1017" stroke="#0D1017" strokeWidth={18} strokeLinejoin="round" />
              )}
              <path
                d={d}
                fill="#0D1017"
                fillRule="evenodd"
                stroke="#0D1017"
                strokeWidth={18}
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {/* Pass 2: Merged crisp black outlines */}
        {INLINE_LAYOUT.letters.map((item, idx) => {
          const def = MARIO_GLYPHS[item.ch];
          if (!def) return null;
          const d = glyphToSvgPath(def);
          const xform = `translate(${item.cx}, ${item.cy}) rotate(${item.rotDeg}) scale(${item.scale})`;
          return (
            <g key={`ol-${idx}`} transform={xform}>
              {item.art === 'cat-ears' && (
                <>
                  <path d={EAR_L_PATH} fill="none" stroke="#11141C" strokeWidth={18} strokeLinejoin="round" />
                  <path d={EAR_R_PATH} fill="none" stroke="#11141C" strokeWidth={18} strokeLinejoin="round" />
                </>
              )}
              {item.art === 'tomato-leaf' && (
                <path d={LEAF_PATH} fill="none" stroke="#11141C" strokeWidth={18} strokeLinejoin="round" />
              )}
              <path
                d={d}
                fill="none"
                stroke="#11141C"
                strokeWidth={18}
                strokeLinejoin="round"
              />
            </g>
          );
        })}

        {/* Pass 3: Vibrant Mario primary fills + Tomato Leaf & Cat Ears */}
        {INLINE_LAYOUT.letters.map((item, idx) => {
          const def = MARIO_GLYPHS[item.ch];
          if (!def) return null;
          const d = glyphToSvgPath(def);
          const xform = `translate(${item.cx}, ${item.cy}) rotate(${item.rotDeg}) scale(${item.scale})`;
          return (
            <g key={`fg-${idx}`} transform={xform}>
              {item.art === 'cat-ears' && (
                <>
                  <path d={EAR_L_PATH} fill={item.color} />
                  <path d={EAR_R_PATH} fill={item.color} />
                  <path d={INNER_EAR_L_PATH} fill="#F7A8B8" />
                  <path d={INNER_EAR_R_PATH} fill="#F7A8B8" />
                </>
              )}
              <path d={d} fill={item.color} fillRule="evenodd" />
              {item.art === 'tomato-leaf' && (
                <path
                  d={LEAF_PATH}
                  fill="#43B047"
                  stroke="#11141C"
                  strokeWidth={10}
                  strokeLinejoin="round"
                />
              )}
            </g>
          );
        })}
      </svg>
    </span>
  );
};
