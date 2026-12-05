import React from 'react';
import { SKILLS } from '../data/lessons';
import { SkillId } from '../types/club';

interface SkillRadarProps {
  startScores: Record<SkillId, number>;
  currentScores: Record<SkillId, number>;
  size?: number;
}

export const SkillRadar: React.FC<SkillRadarProps> = ({
  startScores,
  currentScores,
  size = 260,
}) => {
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size * 0.34;
  const rings = [2.5, 5, 7.5, 10];

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / SKILLS.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(10, value)) / 10) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygon = (scores: Record<SkillId, number>) =>
    SKILLS.map((skill, idx) => {
      const p = getPoint(idx, scores[skill.id] ?? 0);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        role="img"
        aria-label="Диаграмма развития шести навыков High Heels"
      >
        {/* Grid polygons */}
        {rings.map((ring) => {
          const pts = SKILLS.map((_, idx) => {
            const p = getPoint(idx, ring);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="#E7DFE2"
              strokeWidth="1"
            />
          );
        })}

        {/* Axis lines */}
        {SKILLS.map((skill, idx) => {
          const end = getPoint(idx, 10);
          return (
            <line
              key={skill.id}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="#E7DFE2"
              strokeWidth="1"
            />
          );
        })}

        {/* Start scores polygon */}
        <polygon
          points={toPolygon(startScores)}
          fill="rgba(17, 17, 17, 0.08)"
          stroke="#777174"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />

        {/* Current confirmed scores polygon */}
        <polygon
          points={toPolygon(currentScores)}
          fill="rgba(242, 10, 131, 0.22)"
          stroke="#F20A83"
          strokeWidth="2.2"
        />

        {/* Vertices + Labels */}
        {SKILLS.map((skill, idx) => {
          const pt = getPoint(idx, currentScores[skill.id] ?? 0);
          const labelPt = getPoint(idx, 12.6);
          const textAnchor =
            Math.abs(labelPt.x - cx) < 10
              ? 'middle'
              : labelPt.x > cx
              ? 'start'
              : 'end';

          return (
            <g key={skill.id}>
              <circle cx={pt.x} cy={pt.y} r="4" fill="#F20A83" stroke="#FFFFFF" strokeWidth="1.5" />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className="fill-[#111111] text-[11px] font-bold"
              >
                {skill.shortName}
              </text>
              <text
                x={labelPt.x}
                y={labelPt.y + 13}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className="fill-[#777174] font-mono text-[10px]"
              >
                {currentScores[skill.id] ?? 0}/10
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-2 flex items-center gap-5 text-xs text-[#777174]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#777174]" />
          Старт анкеты
        </span>
        <span className="flex items-center gap-1.5 font-semibold text-[#111111]">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#F20A83]" />
          Подтверждённый результат
        </span>
      </div>
    </div>
  );
};
