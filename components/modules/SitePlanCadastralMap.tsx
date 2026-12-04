"use client";

import React, { useState, useEffect } from "react";
import { ZoomIn, ZoomOut, RotateCcw, Move } from "lucide-react";
import { DemoKavling, KavlingStatus } from "@/lib/data";
import {
  loadSketchData,
  convertLotToDemoKavling,
  SitePlanSketchData,
  PlottedLot,
  DrawnShape,
} from "@/lib/siteplan-builder";
import { generateProjectSiteplan } from "@/lib/cadastral-generator";

interface Props {
  kavlings: DemoKavling[];
  selectedId?: string;
  onSelect: (k: DemoKavling) => void;
  filterKategori: string;
  filterBlok: string;
  filterStatus?: string;
  maxPrice?: number;
  minLandArea?: number;
  propertyId?: string;
}

const STATUS_FILL: Record<KavlingStatus, string> = {
  kavling:     "#94A3B8",
  pembangunan: "#1E293B",
  ready_stock: "#16A34A",
  proses_bank: "#3B82F6",
  dipesan:     "#9333EA",
  terjual:     "#EF4444",
};

export function SitePlanCadastralMap({
  kavlings,
  selectedId,
  onSelect,
  filterKategori,
  filterBlok,
  filterStatus = "Semua",
  maxPrice = 0,
  minLandArea = 0,
  propertyId = "prop-slk-b3-12",
}: Props) {
  const [sketch, setSketch] = useState<SitePlanSketchData | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const loaded = loadSketchData(propertyId);
    if (loaded && loaded.lots.length > 0) {
      setSketch(loaded);
    } else {
      setSketch(generateProjectSiteplan(propertyId, kavlings));
    }

    const onUpdate = (e: any) => {
      if (!e.detail?.propertyId || e.detail.propertyId === propertyId) {
        const updated = loadSketchData(propertyId);
        setSketch(updated && updated.lots.length > 0 ? updated : generateProjectSiteplan(propertyId, kavlings));
      }
    };
    window.addEventListener("siteplan-updated", onUpdate);
    return () => window.removeEventListener("siteplan-updated", onUpdate);
  }, [propertyId, kavlings]);

  const isMatch = (k?: DemoKavling) => {
    if (!k) return false;
    const katMatch = filterKategori === "Semua" || k.kategori === filterKategori;
    const blokMatch = filterBlok === "Semua" || k.blok === filterBlok;
    const statusMatch =
      filterStatus === "Semua" ||
      (filterStatus === "available" && (k.status === "kavling" || k.status === "ready_stock" || k.status === "pembangunan")) ||
      (filterStatus === "reserved" && (k.status === "proses_bank" || k.status === "dipesan")) ||
      (filterStatus === "sold" && k.status === "terjual") ||
      k.status === filterStatus;
    const priceMatch = !maxPrice || k.harga <= maxPrice;
    const areaMatch = !minLandArea || k.luasLahan >= minLandArea;
    return katMatch && blokMatch && statusMatch && priceMatch && areaMatch;
  };

  const lotsToRender = sketch?.lots || [];

  return (
    <div className="w-full bg-white rounded-lg border border-[#E2E8F0] p-4 flex flex-col items-center select-none shadow-xs">
      <div className="w-full flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#64748B]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#0091DA]" />
          <span className="font-bold text-[#0F172A]">Masterplan Siteplan Interaktif (Skala Vektor)</span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-1 rounded text-[#64748B]">
            <Move className="w-3 h-3" /> Geser &amp; klik kavling
          </span>
          <div className="flex items-center border border-[#E2E8F0] rounded-md bg-[#F8FAFC] overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
              title="Perkecil"
              className="p-1.5 hover:bg-white text-[#0F172A] cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-bold text-[#0F172A] num-tabular">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
              title="Perbesar"
              className="p-1.5 hover:bg-white text-[#0F172A] cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
              title="Reset Tampilan"
              className="p-1.5 hover:bg-white text-[#64748B] border-l border-[#E2E8F0] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div
        className="w-full overflow-hidden rounded-md border border-[#E2E8F0] bg-[#FAFAFA] cursor-grab active:cursor-grabbing"
        onMouseDown={(e) => {
          setIsDragging(true);
          setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        }}
        onMouseMove={(e) => {
          if (!isDragging) return;
          setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
        }}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
      >
        <svg
          viewBox="0 0 960 800"
          className="w-full max-w-[900px] mx-auto h-auto drop-shadow-xs transition-transform duration-75"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: "center center",
          }}
        >
        <defs>
          <filter id="lotGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0099E5" floodOpacity="0.6" />
          </filter>
          <marker id="mapArrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <polygon points="0 0, 6 3, 0 6" fill="#0F172A" />
          </marker>
        </defs>

        {/* Blueprint background image */}
        {sketch?.backgroundImage && (
          <image
            href={sketch.backgroundImage}
            x="0"
            y="0"
            width="960"
            height="800"
            preserveAspectRatio="xMidYMid meet"
            opacity={sketch.backgroundOpacity || 0.85}
          />
        )}

        {/* Render shapes (Lines, Dashes, Rectangles, Arrows, Pencil, Text) */}
        {(sketch?.shapes || []).map((s: DrawnShape) => {
          if (s.type === "line_solid" || s.type === "line_dashed") {
            return (
              <line
                key={s.id}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2 ?? s.x1}
                y2={s.y2 ?? s.y1}
                stroke={s.color}
                strokeWidth={s.strokeWidth}
                strokeDasharray={s.type === "line_dashed" ? "6 4" : undefined}
              />
            );
          }
          if (s.type === "arrow") {
            return (
              <line
                key={s.id}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2 ?? s.x1}
                y2={s.y2 ?? s.y1}
                stroke={s.color}
                strokeWidth={s.strokeWidth}
                markerEnd="url(#mapArrow)"
              />
            );
          }
          if (s.type === "rect") {
            return (
              <rect
                key={s.id}
                x={s.x1}
                y={s.y1}
                width={s.width || 40}
                height={s.height || 40}
                fill={s.fill || "rgba(100, 116, 139, 0.15)"}
                stroke={s.color}
                strokeWidth={s.strokeWidth}
              />
            );
          }
          if (s.type === "polyline" && s.points && s.points.length > 1) {
            return (
              <polyline
                key={s.id}
                points={s.points.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke={s.color}
                strokeWidth={s.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          }
          if (s.type === "pencil" && s.pathData) {
            return (
              <path
                key={s.id}
                d={s.pathData}
                fill="none"
                stroke={s.color}
                strokeWidth={s.strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          }
          if (s.type === "text" && s.text) {
            return (
              <text
                key={s.id}
                x={s.x1}
                y={s.y1}
                fill={s.color}
                className="font-bold text-[11px] pointer-events-none drop-shadow-xs"
              >
                {s.text}
              </text>
            );
          }
          return null;
        })}

        {/* Legacy lines support */}
        {(sketch?.lines || []).map((line, idx) => (
          <line
            key={line.id || idx}
            x1={line.x1}
            y1={line.y1}
            x2={line.x2}
            y2={line.y2}
            stroke={line.color || "#64748B"}
            strokeWidth={line.strokeWidth || 2}
            strokeDasharray={line.type === "dashed" ? "6 4" : undefined}
          />
        ))}

        {/* Roads */}
        {(sketch?.roads || []).map((rd) => (
          <text
            key={rd.id}
            x={rd.x}
            y={rd.y}
            transform={`rotate(${rd.rotation} ${rd.x} ${rd.y})`}
            className="fill-slate-600 font-extrabold text-[12px] uppercase tracking-widest pointer-events-none select-none drop-shadow-xs"
          >
            {rd.text}
          </text>
        ))}

        {/* Interactive Lots */}
        {lotsToRender.map((lot: PlottedLot) => {
          const k = convertLotToDemoKavling(lot);
          const match = isMatch(k);
          const isSelected = selectedId === k.id || selectedId === lot.id;
          const fill = STATUS_FILL[lot.status] || "#94A3B8";
          const hasPoints = lot.points && lot.points.length >= 3;
          const centerX = hasPoints
            ? Math.round(lot.points!.reduce((sum, p) => sum + p.x, 0) / lot.points!.length)
            : lot.x + lot.width / 2;
          const centerY = hasPoints
            ? Math.round(lot.points!.reduce((sum, p) => sum + p.y, 0) / lot.points!.length)
            : lot.y + lot.height / 2;

          return (
            <g
              key={lot.id}
              onClick={() => onSelect(k)}
              transform={hasPoints ? undefined : `rotate(${lot.rotation} ${centerX} ${centerY})`}
              className="cursor-pointer transition-all duration-150"
              filter={isSelected ? "url(#lotGlow)" : undefined}
              opacity={match || (filterKategori === "Semua" && filterBlok === "Semua") ? 1 : 0.25}
            >
              {hasPoints ? (
                <polygon
                  points={lot.points!.map((p) => `${p.x},${p.y}`).join(" ")}
                  fill={isSelected ? "#F59E0B" : fill}
                  stroke={isSelected ? "#0099E5" : "#0F172A"}
                  strokeWidth={isSelected ? "2.5" : "1"}
                  className="hover:brightness-110"
                />
              ) : (
                <rect
                  x={lot.x}
                  y={lot.y}
                  width={lot.width}
                  height={lot.height}
                  fill={isSelected ? "#F59E0B" : fill}
                  stroke={isSelected ? "#0099E5" : "#0F172A"}
                  strokeWidth={isSelected ? "2.5" : "1"}
                  className="hover:brightness-110"
                />
              )}
              <text
                x={centerX}
                y={centerY + 3.5}
                textAnchor="middle"
                className="fill-white font-extrabold text-[9.5px] pointer-events-none drop-shadow-sm select-none"
              >
                {lot.blok}{lot.nomor}
              </text>
            </g>
          );
        })}
      </svg>
      </div>
    </div>
  );
}
