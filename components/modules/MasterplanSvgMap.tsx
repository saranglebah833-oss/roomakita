"use client";

import React, { useState } from "react";
import { Plus, Minus, Compass } from "lucide-react";
import { DemoKavling } from "@/lib/data";

interface MasterplanSvgMapProps {
  kavlings: DemoKavling[];
  selectedId?: string | null;
  onSelect: (k: DemoKavling) => void;
}

function getStatusColor(status: DemoKavling["status"]) {
  if (status === "terjual") return { fill: "#EF4444", stroke: "#B91C1C", text: "#FFFFFF", label: "Terjual" };
  if (status === "proses_bank" || status === "dipesan") {
    return { fill: "#FACC15", stroke: "#CA8A04", text: "#422006", label: "Reservasi" };
  }
  return { fill: "#22C55E", stroke: "#15803D", text: "#FFFFFF", label: "Tersedia" };
}

export function MasterplanSvgMap({ kavlings, selectedId, onSelect }: MasterplanSvgMapProps) {
  const [zoom, setZoom] = useState(1);

  // Arrange lots across clean top-view blocks divided by roads (matching showcase4/04)
  const lotsPerRow = 6;
  const lotW = 54;
  const lotH = 38;
  const gapX = 10;
  const gapY = 12;
  const blockGapY = 44; // wide asphalt street every 2 rows
  const blockGapX = 36; // vertical cross-road after 3 cols

  const visibleLots = kavlings.slice(0, 36);
  const rows = Math.max(2, Math.ceil(visibleLots.length / lotsPerRow));
  const svgW = 580;
  const svgH = Math.max(380, 110 + rows * (lotH + gapY) + Math.floor(rows / 2) * blockGapY);

  return (
    <div className="relative w-full h-[420px] md:h-[480px] rounded-2xl overflow-hidden border border-[#DCEBF7] bg-[#8CD156] select-none shadow-inner">
      {/* Top-Right Floating Keterangan Legend (Matching showcase4/04 & showcase2/04) */}
      <div className="absolute top-3.5 right-3.5 z-20 bg-white/95 backdrop-blur rounded-2xl border border-[#DCEBF7] shadow-lg px-4 py-3 flex flex-col gap-2 min-w-[140px]">
        <span className="text-xs font-extrabold text-[#0F172A]">Keterangan</span>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
          <span className="w-3 h-3 rounded-full bg-[#22C55E] shrink-0" />
          <span>Tersedia</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
          <span className="w-3 h-3 rounded-full bg-[#EF4444] shrink-0" />
          <span>Terjual</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A]">
          <span className="w-3 h-3 rounded-full bg-[#FACC15] shrink-0" />
          <span>Reservasi</span>
        </div>
      </div>

      {/* Bottom-Right Zoom Controls (Matching showcase4/04) */}
      <div className="absolute bottom-3.5 right-3.5 z-20 flex flex-col bg-white/95 rounded-xl border border-[#DCEBF7] shadow-md overflow-hidden">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
          aria-label="Perbesar Siteplan"
          className="w-9 h-9 flex items-center justify-center text-[#0F172A] hover:bg-[#E6F5FC] border-b border-[#DCEBF7] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
          aria-label="Perkecil Siteplan"
          className="w-9 h-9 flex items-center justify-center text-[#0F172A] hover:bg-[#E6F5FC] border-b border-[#DCEBF7] cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom(1)}
          aria-label="Reset Zoom Siteplan"
          className="w-9 h-9 flex items-center justify-center text-[#0091DA] hover:bg-[#E6F5FC] cursor-pointer"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive SVG Masterplan Canvas */}
      <div className="w-full h-full overflow-auto flex items-center justify-center p-4">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
          className="w-full h-full max-w-[680px] transition-transform duration-200"
        >
          {/* Green Park Base & Foliage */}
          <rect x="0" y="0" width={svgW} height={svgH} rx="18" fill="#95D65C" />
          <rect x="24" y="24" width={svgW - 48} height={svgH - 48} rx="16" fill="#A6E06E" />

          {/* Perimeter Asphalt Road Network */}
          <rect
            x="44"
            y="44"
            width={svgW - 88}
            height={svgH - 88}
            rx="16"
            fill="none"
            stroke="#475569"
            strokeWidth="20"
          />
          <rect
            x="44"
            y="44"
            width={svgW - 88}
            height={svgH - 88}
            rx="16"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeDasharray="8 8"
          />

          {/* Vertical Center Boulevard Street */}
          <line x1={276} y1={44} x2={276} y2={svgH - 44} stroke="#475569" strokeWidth="22" />
          <line
            x1={276}
            y1={44}
            x2={276}
            y2={svgH - 44}
            stroke="#E2E8F0"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Horizontal Street between Block Pairs */}
          {Array.from({ length: Math.max(0, Math.ceil(rows / 2) - 1) }).map((_, bi) => {
            const roadY = 64 + (bi + 1) * (2 * (lotH + gapY)) + bi * blockGapY + 12;
            return (
              <g key={`road-${bi}`}>
                <line x1={44} y1={roadY} x2={svgW - 44} y2={roadY} stroke="#475569" strokeWidth="18" />
                <line
                  x1={44}
                  y1={roadY}
                  x2={svgW - 44}
                  y2={roadY}
                  stroke="#E2E8F0"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
              </g>
            );
          })}

          {/* Decorative Perimeter Trees */}
          {[28, 120, 220, 340, 460, 552].map((cx) => (
            <g key={`tree-top-${cx}`}>
              <circle cx={cx} cy={18} r="10" fill="#4D9E38" />
              <circle cx={cx - 3} cy={15} r="5" fill="#6BCB4E" />
              <circle cx={cx} cy={svgH - 18} r="10" fill="#4D9E38" />
              <circle cx={cx - 3} cy={svgH - 21} r="5" fill="#6BCB4E" />
            </g>
          ))}

          {/* Residential Kavling Plots */}
          {visibleLots.map((lot, idx) => {
            const col = idx % lotsPerRow;
            const row = Math.floor(idx / lotsPerRow);
            const blockGroupY = Math.floor(row / 2);
            const extraX = col >= 3 ? blockGapX : 0;
            const x = 76 + col * (lotW + gapX) + extraX;
            const y = 70 + row * (lotH + gapY) + blockGroupY * blockGapY;
            const c = getStatusColor(lot.status);
            const isSel = selectedId === lot.id;
            const code = `${lot.blok}${lot.nomor}`;

            return (
              <g
                key={lot.id}
                onClick={() => onSelect(lot)}
                className="cursor-pointer transition-opacity hover:opacity-90"
              >
                {/* Lot yard shadow */}
                <rect
                  x={x - 2}
                  y={y - 2}
                  width={lotW + 4}
                  height={lotH + 4}
                  rx="7"
                  fill={isSel ? "#0091DA" : "#FFFFFF"}
                  opacity={isSel ? 1 : 0.85}
                />
                {/* Colored plot roof/parcel */}
                <rect
                  x={x}
                  y={y}
                  width={lotW}
                  height={lotH}
                  rx="5"
                  fill={c.fill}
                  stroke={isSel ? "#FFFFFF" : c.stroke}
                  strokeWidth={isSel ? 2.5 : 1.5}
                />
                {/* Inner roof ridge aesthetic line */}
                <rect
                  x={x + 5}
                  y={y + 5}
                  width={lotW - 10}
                  height={lotH - 10}
                  rx="3"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
                <text
                  x={x + lotW / 2}
                  y={y + lotH / 2 + 4}
                  textAnchor="middle"
                  fill={c.text}
                  fontSize="11"
                  fontWeight="800"
                >
                  {code}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
