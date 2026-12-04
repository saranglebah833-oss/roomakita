"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Upload,
  Copy,
  MapPin,
  Check,
  Grid,
  Move,
  ZoomIn,
  ZoomOut,
  Sparkles,
  Minus,
  Spline,
  ArrowRight,
  Square,
  Pencil,
  Type,
  Eraser,
  Maximize2,
  Minimize2,
  MousePointer,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Route,
  X,
  Lightbulb,
  Compass,
  Shapes,
  Zap,
  Image as ImageIcon,
} from "lucide-react";
import { KavlingStatus } from "@/lib/data";
import {
  PlottedLot,
  RoadLabel,
  DrawnShape,
  SitePlanSketchData,
  loadSketchData,
  saveSketchData,
} from "@/lib/siteplan-builder";
import {
  generateCadastralFromMaps,
  generateCadastralFromBlueprint,
} from "@/lib/cadastral-generator";
import { BLUEPRINT_DETECTED_LOTS } from "@/lib/blueprint-detected-lots";

interface Props {
  propertyId: string;
  propertyTitle: string;
}

type ToolMode =
  | "select"
  | "pan"
  | "line_solid"
  | "line_dashed"
  | "arrow"
  | "polyline"
  | "rect"
  | "pencil"
  | "text"
  | "eraser"
  | "add_lot"
  | "add_road";

const STATUS_COLOR: Record<KavlingStatus, string> = {
  kavling: "#94A3B8",
  pembangunan: "#1E293B",
  ready_stock: "#16A34A",
  proses_bank: "#3B82F6",
  dipesan: "#9333EA",
  terjual: "#EF4444",
};

const COLOR_PALETTE = ["#0F172A", "#64748B", "#0099E5", "#16A34A", "#EF4444", "#F59E0B"];

export function SitePlanBuilderStudio({ propertyId, propertyTitle }: Props) {
  const [sketch, setSketch] = useState<SitePlanSketchData>(() =>
    generateCadastralFromBlueprint("/images/blueprint-latest.jpg")
  );
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<string | null>(null);
  const [toolMode, setToolMode] = useState<ToolMode>("select");
  const [toolbarPos, setToolbarPos] = useState<"left" | "right">("left");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showBgImage, setShowBgImage] = useState(true);
  const [isDetecting, setIsDetecting] = useState(false);

  // Styling settings
  const [activeColor, setActiveColor] = useState("#0F172A");
  const [activeStrokeWidth, setActiveStrokeWidth] = useState(2);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isSaved, setIsSaved] = useState(false);

  // Modals & Text Prompts
  const [mapsInput, setMapsInput] = useState("");
  const [showMapsDialog, setShowMapsDialog] = useState(false);
  const [pendingBlueprintB64, setPendingBlueprintB64] = useState<string | null>(null);
  const [showBlueprintDialog, setShowBlueprintDialog] = useState(false);
  const [textInputPrompt, setTextInputPrompt] = useState<{ x: number; y: number } | null>(null);
  const [textVal, setTextVal] = useState("");

  // Live drawing states
  const [drawingShape, setDrawingShape] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    points?: { x: number; y: number }[];
  } | null>(null);
  const [activePolylinePoints, setActivePolylinePoints] = useState<{ x: number; y: number }[]>([]);

  const svgRef = useRef<SVGSVGElement>(null);
  const contentGroupRef = useRef<SVGGElement>(null);
  const studioRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    isDraggingLot: boolean;
    lotId: string;
    startLotX: number;
    startLotY: number;
    startClientX: number;
    startClientY: number;
    lotOffsetX: number;
    lotOffsetY: number;
    isPanning: boolean;
    startPanX: number;
    startPanY: number;
    // Lot corner dragging for slanted/custom-angle lots
    isDraggingLotCorner: boolean;
    lotCornerIndex: number;
    // Shape endpoint/vertex dragging for editable lines
    isDraggingShapePoint: boolean;
    shapeId: string;
    pointKey: "start" | "end" | number;
  }>({
    isDraggingLot: false,
    lotId: "",
    startLotX: 0,
    startLotY: 0,
    startClientX: 0,
    startClientY: 0,
    lotOffsetX: 0,
    lotOffsetY: 0,
    isPanning: false,
    startPanX: 0,
    startPanY: 0,
    isDraggingLotCorner: false,
    lotCornerIndex: 0,
    isDraggingShapePoint: false,
    shapeId: "",
    pointKey: "start",
  });

  useEffect(() => {
    const saved = loadSketchData(propertyId);
    if (saved) {
      setSketch(saved);
    } else {
      const initial = generateCadastralFromBlueprint("/images/blueprint-latest.jpg");
      setSketch(initial);
      saveSketchData(propertyId, initial);
    }
  }, [propertyId]);

  const finishPolyline = () => {
    if (activePolylinePoints.length >= 2) {
      const p0 = activePolylinePoints[0];
      const newShape: DrawnShape = {
        id: `shape-${Date.now().toString().slice(-4)}`,
        type: "polyline",
        x1: p0.x,
        y1: p0.y,
        points: activePolylinePoints,
        color: activeColor,
        strokeWidth: activeStrokeWidth,
      };
      setSketch((prev) => ({ ...prev, shapes: [...(prev.shapes || []), newShape] }));
    }
    setActivePolylinePoints([]);
    setToolMode("select");
  };

  // Keyboard shortcut handlers (Escape, Enter, Delete/Backspace)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isFullscreen) setIsFullscreen(false);
        setToolMode("select");
        setSelectedShapeId(null);
        setActivePolylinePoints([]);
      } else if (e.key === "Enter" && activePolylinePoints.length >= 2) {
        finishPolyline();
      } else if (
        (e.key === "Delete" || e.key === "Backspace") &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        if (selectedShapeId) {
          setSketch((prev) => ({
            ...prev,
            shapes: (prev.shapes || []).filter((s) => s.id !== selectedShapeId),
          }));
          setSelectedShapeId(null);
        } else if (selectedLotId) {
          setSketch((prev) => ({ ...prev, lots: prev.lots.filter((l) => l.id !== selectedLotId) }));
          setSelectedLotId(null);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen, selectedShapeId, selectedLotId, activePolylinePoints]);

  const selectedLot = sketch.lots.find((l) => l.id === selectedLotId) || null;
  const selectedShape = (sketch.shapes || []).find((s) => s.id === selectedShapeId) || null;

  const handleSave = () => {
    saveSketchData(propertyId, { ...sketch, updatedAt: new Date().toISOString() });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleClearAllLots = () => {
    const cleared: SitePlanSketchData = {
      backgroundImage: undefined,
      backgroundOpacity: 0.85,
      lots: [],
      shapes: [],
      roads: [],
      lines: [],
      updatedAt: new Date().toISOString(),
    };
    setSketch(cleared);
    saveSketchData(propertyId, cleared);
    setSelectedLotId(null);
  };

  const handleRemoveBgImage = () => {
    const next: SitePlanSketchData = { ...sketch, backgroundImage: undefined };
    setSketch(next);
    saveSketchData(propertyId, next);
  };

  const handleResetToBlueprint = async () => {
    // Preserve current blueprint image if exists, or fallback to default
    const targetImage = sketch.backgroundImage || "/images/blueprint-latest.jpg";
    setIsDetecting(true);
    try {
      const res = await fetch("/api/siteplan/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: targetImage }),
      });
      const data = await res.json();
      const detectedLots: PlottedLot[] =
        data.lots && data.lots.length > 0 ? data.lots : BLUEPRINT_DETECTED_LOTS;

      const bp: SitePlanSketchData = {
        ...sketch,
        backgroundImage: targetImage,
        backgroundOpacity: 0.85,
        lots: detectedLots,
        roads: data.roads && data.roads.length > 0 ? data.roads : sketch.roads,
        shapes: sketch.shapes || [],
        updatedAt: new Date().toISOString(),
      };
      setSketch(bp);
      saveSketchData(propertyId, bp);
      setShowBgImage(true);
      setSelectedLotId(null);
    } catch (err) {
      console.error("Auto sketch error:", err);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleUploadBlueprint = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const b64 = e.target?.result as string;
      setPendingBlueprintB64(b64);
      setShowBlueprintDialog(true);
    };
    reader.readAsDataURL(file);
  };

  const applyBlueprintWithAutoDetect = async () => {
    if (!pendingBlueprintB64) return;
    setIsDetecting(true);
    try {
      const res = await fetch("/api/siteplan/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: pendingBlueprintB64 }),
      });
      const data = await res.json();
      const detectedLots: PlottedLot[] =
        data.lots && data.lots.length > 0 ? data.lots : BLUEPRINT_DETECTED_LOTS;

      const autoSketched: SitePlanSketchData = {
        backgroundImage: pendingBlueprintB64,
        backgroundOpacity: 0.85,
        lots: detectedLots,
        roads: data.roads && data.roads.length > 0 ? data.roads : sketch.roads,
        shapes: [],
        lines: [],
        updatedAt: new Date().toISOString(),
      };
      setSketch(autoSketched);
      saveSketchData(propertyId, autoSketched);
      setShowBgImage(true);
      setShowBlueprintDialog(false);
      setSelectedLotId(null);
    } catch (err) {
      console.error("Auto detect failed, using fallback:", err);
      const fallback = generateCadastralFromBlueprint(pendingBlueprintB64);
      setSketch(fallback);
      saveSketchData(propertyId, fallback);
      setShowBgImage(true);
      setShowBlueprintDialog(false);
    } finally {
      setIsDetecting(false);
    }
  };

  const applyBlueprintImageOnly = () => {
    if (!pendingBlueprintB64) return;
    const cleanWithBackground: SitePlanSketchData = {
      backgroundImage: pendingBlueprintB64,
      backgroundOpacity: 0.85,
      roads: [],
      lots: [],
      shapes: [],
      lines: [],
      updatedAt: new Date().toISOString(),
    };
    setSketch(cleanWithBackground);
    saveSketchData(propertyId, cleanWithBackground);
    setShowBgImage(true);
    setShowBlueprintDialog(false);
    setSelectedLotId(null);
  };

  // Screen to SVG coordinate mapping (100% onpoint via SVG matrix transform)
  const screenToSvg = (clientX: number, clientY: number) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const target = contentGroupRef.current || svgRef.current;
    try {
      const pt = svgRef.current.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = target.getScreenCTM();
      if (ctm) {
        const p = pt.matrixTransform(ctm.inverse());
        return {
          x: snapToGrid ? Math.round(p.x / 10) * 10 : Math.round(p.x),
          y: snapToGrid ? Math.round(p.y / 10) * 10 : Math.round(p.y),
        };
      }
    } catch {
      // fallback
    }
    const rect = svgRef.current.getBoundingClientRect();
    return {
      x: Math.round(((clientX - rect.left) / rect.width) * 960),
      y: Math.round(((clientY - rect.top) / rect.height) * 800),
    };
  };

  // Pointer canvas events
  const handlePointerDown = (e: React.PointerEvent) => {
    if (toolMode === "pan") {
      dragRef.current.isPanning = true;
      dragRef.current.startClientX = e.clientX;
      dragRef.current.startClientY = e.clientY;
      dragRef.current.startPanX = pan.x;
      dragRef.current.startPanY = pan.y;
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    } else if (toolMode === "polyline") {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      setActivePolylinePoints((prev) => [...prev, { x, y }]);
    } else if (["line_solid", "line_dashed", "arrow", "rect", "pencil"].includes(toolMode)) {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      setDrawingShape({ x1: x, y1: y, x2: x, y2: y, points: [{ x, y }] });
      (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    } else if (toolMode === "text") {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      setTextInputPrompt({ x, y });
      setTextVal("");
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragRef.current.isPanning) {
      const dx = e.clientX - dragRef.current.startClientX;
      const dy = e.clientY - dragRef.current.startClientY;
      setPan({
        x: Math.round(dragRef.current.startPanX + dx),
        y: Math.round(dragRef.current.startPanY + dy),
      });
    } else if (dragRef.current.isDraggingLotCorner) {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      const { lotId, lotCornerIndex } = dragRef.current;
      setSketch((prev) => ({
        ...prev,
        lots: prev.lots.map((l) => {
          if (l.id !== lotId) return l;
          const pts =
            l.points && l.points.length >= 3
              ? [...l.points]
              : [
                { x: l.x, y: l.y },
                { x: l.x + l.width, y: l.y },
                { x: l.x + l.width, y: l.y + l.height },
                { x: l.x, y: l.y + l.height },
              ];
          const nextPts = pts.map((p, i) => (i === lotCornerIndex ? { x, y } : p));
          return { ...l, points: nextPts };
        }),
      }));
    } else if (dragRef.current.isDraggingShapePoint) {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      const { shapeId, pointKey } = dragRef.current;
      setSketch((prev) => ({
        ...prev,
        shapes: (prev.shapes || []).map((s) => {
          if (s.id !== shapeId) return s;
          if (pointKey === "start") return { ...s, x1: x, y1: y };
          if (pointKey === "end") return { ...s, x2: x, y2: y };
          if (typeof pointKey === "number" && s.points) {
            return {
              ...s,
              points: s.points.map((pt, i) => (i === pointKey ? { x, y } : pt)),
            };
          }
          return s;
        }),
      }));
    } else if (dragRef.current.isDraggingLot) {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      let nextX = x - dragRef.current.lotOffsetX;
      let nextY = y - dragRef.current.lotOffsetY;
      if (snapToGrid) {
        nextX = Math.round(nextX / 10) * 10;
        nextY = Math.round(nextY / 10) * 10;
      }
      const deltaX = nextX - dragRef.current.startLotX;
      const deltaY = nextY - dragRef.current.startLotY;
      setSketch((prev) => ({
        ...prev,
        lots: prev.lots.map((l) => {
          if (l.id !== dragRef.current.lotId) return l;
          const movedPoints = l.points
            ? l.points.map((p) => ({
              x: Math.round(p.x + deltaX),
              y: Math.round(p.y + deltaY),
            }))
            : undefined;
          return {
            ...l,
            x: Math.round(nextX),
            y: Math.round(nextY),
            points: movedPoints,
          };
        }),
      }));
      dragRef.current.startLotX = nextX;
      dragRef.current.startLotY = nextY;
    } else if (drawingShape) {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      if (toolMode === "pencil") {
        setDrawingShape((prev) =>
          prev
            ? {
              ...prev,
              x2: x,
              y2: y,
              points: [...(prev.points || []), { x, y }],
            }
            : null
        );
      } else {
        setDrawingShape((prev) => (prev ? { ...prev, x2: x, y2: y } : null));
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragRef.current.isPanning) dragRef.current.isPanning = false;
    if (dragRef.current.isDraggingLot) dragRef.current.isDraggingLot = false;
    if (dragRef.current.isDraggingLotCorner) dragRef.current.isDraggingLotCorner = false;
    if (dragRef.current.isDraggingShapePoint) dragRef.current.isDraggingShapePoint = false;

    if (drawingShape) {
      const { x1, y1, x2, y2, points } = drawingShape;
      const dist = Math.hypot(x2 - x1, y2 - y1);

      if (toolMode === "pencil" && points && points.length > 2) {
        const pathData = `M ${points.map((p) => `${p.x} ${p.y}`).join(" L ")}`;
        const newShape: DrawnShape = {
          id: `shape-${Date.now().toString().slice(-4)}`,
          type: "pencil",
          x1,
          y1,
          pathData,
          color: activeColor,
          strokeWidth: activeStrokeWidth,
        };
        setSketch((prev) => ({ ...prev, shapes: [...(prev.shapes || []), newShape] }));
      } else if (toolMode === "rect" && (Math.abs(x2 - x1) > 5 || Math.abs(y2 - y1) > 5)) {
        const minX = Math.min(x1, x2);
        const minY = Math.min(y1, y2);
        const w = Math.abs(x2 - x1);
        const h = Math.abs(y2 - y1);
        const newShape: DrawnShape = {
          id: `shape-${Date.now().toString().slice(-4)}`,
          type: "rect",
          x1: minX,
          y1: minY,
          width: w,
          height: h,
          color: activeColor,
          strokeWidth: activeStrokeWidth,
          fill: `${activeColor}20`,
        };
        setSketch((prev) => ({ ...prev, shapes: [...(prev.shapes || []), newShape] }));
      } else if (dist > 5 && ["line_solid", "line_dashed", "arrow"].includes(toolMode)) {
        const newShape: DrawnShape = {
          id: `shape-${Date.now().toString().slice(-4)}`,
          type: toolMode as "line_solid" | "line_dashed" | "arrow",
          x1,
          y1,
          x2,
          y2,
          color: activeColor,
          strokeWidth: activeStrokeWidth,
        };
        setSketch((prev) => ({ ...prev, shapes: [...(prev.shapes || []), newShape] }));
      }
      setDrawingShape(null);
    }
  };

  const handleLotPointerDown = (e: React.PointerEvent, lot: PlottedLot) => {
    e.stopPropagation();
    if (toolMode === "eraser") {
      setSketch((prev) => ({ ...prev, lots: prev.lots.filter((l) => l.id !== lot.id) }));
      if (selectedLotId === lot.id) setSelectedLotId(null);
      return;
    }
    setSelectedLotId(lot.id);
    setSelectedShapeId(null);
    if (toolMode === "select") {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      dragRef.current = {
        ...dragRef.current,
        isDraggingLot: true,
        lotId: lot.id,
        startLotX: lot.x,
        startLotY: lot.y,
        startClientX: e.clientX,
        startClientY: e.clientY,
        lotOffsetX: x - lot.x,
        lotOffsetY: y - lot.y,
      };
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    }
  };

  const handleLotCornerPointerDown = (
    e: React.PointerEvent,
    lotId: string,
    cornerIndex: number
  ) => {
    e.stopPropagation();
    dragRef.current = {
      ...dragRef.current,
      isDraggingLotCorner: true,
      lotId,
      lotCornerIndex: cornerIndex,
    };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const handleShapePointPointerDown = (
    e: React.PointerEvent,
    shapeId: string,
    pointKey: "start" | "end" | number
  ) => {
    e.stopPropagation();
    dragRef.current = {
      ...dragRef.current,
      isDraggingShapePoint: true,
      shapeId,
      pointKey,
    };
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const handleApplyLotPreset = (preset: "slant_left" | "slant_right" | "trapezoid" | "corner_road") => {
    if (!selectedLot) return;
    const { x, y, width: w, height: h } = selectedLot;
    let points: { x: number; y: number }[] = [];
    if (preset === "slant_left") {
      points = [
        { x: x + 12, y },
        { x: x + w + 12, y },
        { x: x + w, y: y + h },
        { x, y: y + h },
      ];
    } else if (preset === "slant_right") {
      points = [
        { x: x - 12, y },
        { x: x + w - 12, y },
        { x: x + w, y: y + h },
        { x, y: y + h },
      ];
    } else if (preset === "trapezoid") {
      points = [
        { x: x + 10, y },
        { x: x + w - 10, y },
        { x: x + w, y: y + h },
        { x, y: y + h },
      ];
    } else if (preset === "corner_road") {
      points = [
        { x, y },
        { x: x + w - 12, y },
        { x: x + w, y: y + 12 },
        { x: x + w, y: y + h },
        { x, y: y + h },
      ];
    }
    handleUpdateLot({ points });
  };

  const handleAddLotVertex = () => {
    if (!selectedLot) return;
    const pts =
      selectedLot.points && selectedLot.points.length >= 3
        ? [...selectedLot.points]
        : [
          { x: selectedLot.x, y: selectedLot.y },
          { x: selectedLot.x + selectedLot.width, y: selectedLot.y },
          { x: selectedLot.x + selectedLot.width, y: selectedLot.y + selectedLot.height },
          { x: selectedLot.x, y: selectedLot.y + selectedLot.height },
        ];
    const pLast = pts[pts.length - 1];
    const pFirst = pts[0];
    const mid = {
      x: Math.round((pLast.x + pFirst.x) / 2) - 8,
      y: Math.round((pLast.y + pFirst.y) / 2),
    };
    pts.push(mid);
    handleUpdateLot({ points: pts });
  };

  const handleEraseShape = (e: React.MouseEvent, shapeId: string) => {
    e.stopPropagation();
    if (toolMode === "eraser") {
      setSketch((prev) => ({ ...prev, shapes: (prev.shapes || []).filter((s) => s.id !== shapeId) }));
    }
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (toolMode === "select") {
      setSelectedLotId(null);
      setSelectedShapeId(null);
    } else if (toolMode === "add_lot") {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      const newLot: PlottedLot = {
        id: `plot-${Date.now().toString().slice(-4)}`,
        blok: "A",
        nomor: sketch.lots.length + 1,
        x: Math.max(10, x - 15),
        y: Math.max(10, y - 18),
        width: 32,
        height: 38,
        rotation: 0,
        kategori: "subsidi",
        status: "kavling",
        tipeUnit: "SERENA 36",
        harga: 166000000,
        luasBangunan: 36,
        luasLahan: 60,
        kamarTidur: 2,
        kamarMandi: 1,
      };
      setSketch((prev) => ({ ...prev, lots: [...prev.lots, newLot] }));
      setSelectedLotId(newLot.id);
      setSelectedShapeId(null);
      setToolMode("select");
    } else if (toolMode === "add_road") {
      const { x, y } = screenToSvg(e.clientX, e.clientY);
      const newRoad: RoadLabel = {
        id: `rd-${Date.now().toString().slice(-4)}`,
        text: "Jalan 8 Meter",
        x,
        y,
        rotation: 0,
      };
      setSketch((prev) => ({ ...prev, roads: [...prev.roads, newRoad] }));
      setToolMode("select");
    }
  };

  const handleAddText = () => {
    if (!textInputPrompt || !textVal.trim()) {
      setTextInputPrompt(null);
      return;
    }
    const newShape: DrawnShape = {
      id: `text-${Date.now().toString().slice(-4)}`,
      type: "text",
      x1: textInputPrompt.x,
      y1: textInputPrompt.y,
      text: textVal.trim(),
      color: activeColor,
      strokeWidth: activeStrokeWidth,
    };
    setSketch((prev) => ({ ...prev, shapes: [...(prev.shapes || []), newShape] }));
    setTextInputPrompt(null);
    setTextVal("");
    setToolMode("select");
  };

  const handleUpdateLot = (partial: Partial<PlottedLot>) => {
    if (!selectedLotId) return;
    setSketch((prev) => ({
      ...prev,
      lots: prev.lots.map((l) => (l.id === selectedLotId ? { ...l, ...partial } : l)),
    }));
  };

  return (
    <div
      ref={studioRef}
      className={`flex flex-col gap-3 select-none ${isFullscreen
          ? "fixed inset-0 z-50 bg-[#F8FAFC] w-screen h-screen overflow-hidden p-3"
          : "relative w-full"
        }`}
    >
      {/* Top Header Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg p-3 flex items-center justify-between gap-3 shadow-xs shrink-0">
        <div className="flex items-center gap-3">
          <Link
            href={`/listing/${propertyId}/siteplan`}
            className="inline-flex items-center gap-1.5 text-xs text-[#0099E5] font-semibold hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Publik
          </Link>
          <span className="text-slate-300">|</span>
          <h2 className="text-sm font-bold text-[#0F172A] truncate max-w-[280px] sm:max-w-md">
            Developer Studio: {propertyTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Toolbar Position Switcher */}
          <button
            type="button"
            onClick={() => setToolbarPos(toolbarPos === "left" ? "right" : "left")}
            className="px-2.5 py-1.5 rounded-md border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
            title="Pindah posisi toolbar ke kiri atau kanan"
          >
            {toolbarPos === "left" ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            <span>Tool di {toolbarPos === "left" ? "Kanan" : "Kiri"}</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-md border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
            title={isFullscreen ? "Keluar Fullscreen (Esc)" : "Layar Penuh (Fullscreen)"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4 text-purple-600" /> : <Maximize2 className="w-4 h-4 text-[#0099E5]" />}
          </button>

          <button
            type="button"
            disabled={isDetecting}
            onClick={handleResetToBlueprint}
            className="px-2.5 py-1.5 rounded-md bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 disabled:opacity-50 text-xs font-bold flex items-center gap-1 cursor-pointer"
            title="Auto-detect kavling dari gambar blueprint yang sedang aktif"
          >
            <Sparkles className={`w-3.5 h-3.5 text-amber-600 ${isDetecting ? "animate-spin" : ""}`} />
            {isDetecting ? "Mendeteksi..." : "Auto-Sketch"}
          </button>

          <label className="px-2.5 py-1.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100 text-xs font-bold flex items-center gap-1 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-purple-600" /> Upload Blueprint
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleUploadBlueprint(e.target.files[0])}
            />
          </label>

          {sketch.backgroundImage && (
            <button
              type="button"
              onClick={handleRemoveBgImage}
              className="px-2 py-1.5 rounded-md text-red-600 hover:bg-red-50 text-xs font-semibold border border-red-200 cursor-pointer"
              title="Hapus gambar blueprint dari latar belakang"
            >
              Hapus Gambar Latar
            </button>
          )}

          <button
            type="button"
            onClick={handleClearAllLots}
            className="px-2.5 py-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
            title="Kosongkan total: hapus semua kavling dan hapus gambar blueprint"
          >
            <Eraser className="w-3.5 h-3.5" /> Kosongkan Total
          </button>

          <button
            type="button"
            onClick={handleSave}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold text-white flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer ${isSaved ? "bg-emerald-600" : "bg-[#0099E5] hover:bg-[#0084C7]"
              }`}
          >
            {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {isSaved ? "Tersimpan!" : "Simpan Denah"}
          </button>
        </div>
      </div>

      {/* Main Studio Body: Canvas + Dockable Excalidraw Tool Palette + Inspector */}
      <div
        className={`relative flex-1 w-full bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex flex-row ${isFullscreen ? "h-[calc(100vh-70px)]" : "h-[620px]"
          }`}
      >
        {/* Docked Excalidraw Toolbar (Position Left or Right) */}
        <aside
          className={`w-14 sm:w-16 bg-white border-y-0 border-[#E2E8F0] flex flex-col items-center py-2.5 px-1.5 gap-2 z-20 shrink-0 shadow-xs ${toolbarPos === "left" ? "order-1 border-r" : "order-3 border-l"
            }`}
        >
          {/* Main Drawing Tools */}
          <div className="flex flex-col gap-1 w-full items-center">
            {[
              { id: "select", icon: MousePointer, label: "Pilih / Geser Kavling & Garis" },
              { id: "pan", icon: Move, label: "Geser Denah (Pan)" },
              { id: "pencil", icon: Pencil, label: "Coretan Pensil Bebas" },
              { id: "line_solid", icon: Minus, label: "Garis Lurus" },
              { id: "line_dashed", icon: Spline, label: "Garis Putus-Putus" },
              { id: "arrow", icon: ArrowRight, label: "Panah Ukuran" },
              { id: "polyline", icon: Route, label: "Garis Berbelok / Bertitik (Polyline)" },
              { id: "rect", icon: Square, label: "Kotak Fasum / Area" },
              { id: "text", icon: Type, label: "Teks Catatan" },
              { id: "add_lot", icon: Plus, label: "+ Plot Kavling" },
              { id: "eraser", icon: Eraser, label: "Penghapus Objek" },
            ].map((tool) => {
              const Icon = tool.icon;
              const isActive = toolMode === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setToolMode(tool.id as ToolMode)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all cursor-pointer ${isActive
                      ? "bg-[#0099E5] text-white shadow-xs scale-105"
                      : "text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                    }`}
                  title={tool.label}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>

          <div className="w-full border-t border-[#E2E8F0] my-1" />

          {/* Color Palette Picker */}
          <div className="flex flex-col gap-1.5 items-center">
            {COLOR_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setActiveColor(c)}
                style={{ backgroundColor: c }}
                className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${activeColor === c ? "ring-2 ring-offset-1 ring-[#0099E5] scale-110" : "border-slate-300"
                  }`}
                title={`Warna: ${c}`}
              />
            ))}
          </div>

          {/* Stroke Width Toggle */}
          <div className="mt-auto flex flex-col gap-1 items-center w-full pt-1 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setActiveStrokeWidth((w) => (w === 1 ? 2 : w === 2 ? 4 : 1))}
              className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-slate-100 text-[#0F172A] border border-[#CBD5E1]"
              title="Ketebalan Garis"
            >
              {activeStrokeWidth}px
            </button>
          </div>
        </aside>

        {/* Center SVG Interactive Canvas Workspace */}
        <main
          className={`order-2 flex-1 relative bg-[#F8FAFC] overflow-hidden flex items-center justify-center touch-none ${toolMode === "pan"
              ? "cursor-grab"
              : toolMode === "eraser"
                ? "cursor-not-allowed"
                : ["pencil", "line_solid", "line_dashed", "arrow", "rect", "text"].includes(toolMode)
                  ? "cursor-crosshair"
                  : "cursor-default"
            }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* Canvas Floating Overlay Controls */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-white p-1.5 rounded-lg border border-[#E2E8F0] shadow-2xs">
            <button
              type="button"
              onClick={() => setShowGrid(!showGrid)}
              className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer ${showGrid ? "bg-slate-100 text-[#0F172A]" : "text-[#64748B]"
                }`}
            >
              <Grid className="w-3.5 h-3.5" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setSnapToGrid(!snapToGrid)}
              className={`px-2 py-1 rounded text-xs font-semibold cursor-pointer ${snapToGrid ? "bg-[#F8FAFC] text-[#006397] border border-[#E2E8F0]" : "text-[#64748B]"
                }`}
            >
              Snap: {snapToGrid ? "ON" : "OFF"}
            </button>
            <div className="h-4 w-px bg-slate-200 mx-0.5" />
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              className="p-1 rounded hover:bg-slate-100 cursor-pointer text-[#64748B]"
              title="Perkecil Kanvas"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold num-tabular px-1">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
              className="p-1 rounded hover:bg-slate-100 cursor-pointer text-[#64748B]"
              title="Perbesar Kanvas"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="px-2 py-1 rounded text-xs text-[#64748B] hover:bg-slate-100 cursor-pointer font-medium"
              title="Reset Zoom & Pan ke 100%"
            >
              100% Reset
            </button>

            {sketch.backgroundImage && (
              <>
                <div className="h-4 w-px bg-slate-200 mx-0.5" />
                <button
                  type="button"
                  onClick={() => setShowBgImage(!showBgImage)}
                  className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${showBgImage
                      ? "bg-amber-100 text-amber-900 border border-amber-300"
                      : "bg-slate-100 text-slate-500 border border-transparent"
                    }`}
                  title={showBgImage ? "Sembunyikan Gambar Blueprint" : "Tampilkan Gambar Blueprint"}
                >
                  {showBgImage ? <Eye className="w-3.5 h-3.5 text-amber-600" /> : <EyeOff className="w-3.5 h-3.5" />}
                  Blueprint: {showBgImage ? "ON" : "OFF"}
                </button>
              </>
            )}
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 960 800"
            onClick={handleCanvasClick}
            className="w-full h-full select-none"
          >
            <defs>
              <pattern id="cad-grid-minor" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.8" />
              </pattern>
              <pattern id="cad-grid-major" width="100" height="100" patternUnits="userSpaceOnUse">
                <rect width="100" height="100" fill="url(#cad-grid-minor)" />
                <path d="M 100 0 L 0 0 0 100" fill="none" stroke="#CBD5E1" strokeWidth="1.2" />
              </pattern>
              <marker id="arrowHead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill={activeColor} />
              </marker>
            </defs>

            {/* Grid Pattern */}
            {showGrid && <rect width="100%" height="100%" fill="url(#cad-grid-major)" />}

            {/* Canvas Pan & Zoom Group with SVG Ref for 100% On-Point Coordinate Calculation */}
            <g
              ref={contentGroupRef}
              transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}
              style={{ transformOrigin: "480px 400px" }}
            >
              {/* Blueprint background image */}
              {showBgImage && sketch.backgroundImage && (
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

              {/* Render Saved Shapes (Lines, Dashes, Arrows, Polylines, Rectangles, Pencil Paths, Text) */}
              {(sketch.shapes || []).map((s) => {
                const isSelectedShape = selectedShapeId === s.id;
                if (s.type === "line_solid" || s.type === "line_dashed") {
                  return (
                    <g key={s.id}>
                      <line
                        x1={s.x1}
                        y1={s.y1}
                        x2={s.x2 ?? s.x1}
                        y2={s.y2 ?? s.y1}
                        stroke={isSelectedShape ? "#0099E5" : s.color}
                        strokeWidth={isSelectedShape ? s.strokeWidth + 2 : s.strokeWidth}
                        strokeDasharray={s.type === "line_dashed" ? "6 4" : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (toolMode === "eraser") {
                            handleEraseShape(e, s.id);
                          } else if (toolMode === "select") {
                            setSelectedShapeId(s.id);
                            setSelectedLotId(null);
                          }
                        }}
                        className={
                          toolMode === "eraser"
                            ? "hover:stroke-red-500 cursor-pointer"
                            : "cursor-pointer hover:stroke-[#0099E5]"
                        }
                      />
                      {isSelectedShape && toolMode === "select" && (
                        <>
                          <circle
                            cx={s.x1}
                            cy={s.y1}
                            r={6}
                            className="fill-white stroke-[#0099E5] stroke-2 hover:fill-[#0099E5] hover:scale-125 cursor-move"
                            onPointerDown={(e) => handleShapePointPointerDown(e, s.id, "start")}
                          >
                            <title>Tarik ujung awal garis</title>
                          </circle>
                          <circle
                            cx={s.x2 ?? s.x1}
                            cy={s.y2 ?? s.y1}
                            r={6}
                            className="fill-white stroke-[#0099E5] stroke-2 hover:fill-[#0099E5] hover:scale-125 cursor-move"
                            onPointerDown={(e) => handleShapePointPointerDown(e, s.id, "end")}
                          >
                            <title>Tarik ujung akhir garis</title>
                          </circle>
                        </>
                      )}
                    </g>
                  );
                }
                if (s.type === "arrow") {
                  return (
                    <g key={s.id}>
                      <line
                        x1={s.x1}
                        y1={s.y1}
                        x2={s.x2 ?? s.x1}
                        y2={s.y2 ?? s.y1}
                        stroke={isSelectedShape ? "#0099E5" : s.color}
                        strokeWidth={isSelectedShape ? s.strokeWidth + 2 : s.strokeWidth}
                        markerEnd="url(#arrowHead)"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (toolMode === "eraser") {
                            handleEraseShape(e, s.id);
                          } else if (toolMode === "select") {
                            setSelectedShapeId(s.id);
                            setSelectedLotId(null);
                          }
                        }}
                        className={
                          toolMode === "eraser"
                            ? "hover:stroke-red-500 cursor-pointer"
                            : "cursor-pointer hover:stroke-[#0099E5]"
                        }
                      />
                      {isSelectedShape && toolMode === "select" && (
                        <>
                          <circle
                            cx={s.x1}
                            cy={s.y1}
                            r={6}
                            className="fill-white stroke-[#0099E5] stroke-2 hover:fill-[#0099E5] hover:scale-125 cursor-move"
                            onPointerDown={(e) => handleShapePointPointerDown(e, s.id, "start")}
                          >
                            <title>Tarik pangkal panah</title>
                          </circle>
                          <circle
                            cx={s.x2 ?? s.x1}
                            cy={s.y2 ?? s.y1}
                            r={6}
                            className="fill-white stroke-[#0099E5] stroke-2 hover:fill-[#0099E5] hover:scale-125 cursor-move"
                            onPointerDown={(e) => handleShapePointPointerDown(e, s.id, "end")}
                          >
                            <title>Tarik ujung panah</title>
                          </circle>
                        </>
                      )}
                    </g>
                  );
                }
                if (s.type === "polyline" && s.points && s.points.length > 1) {
                  return (
                    <g key={s.id}>
                      <polyline
                        points={s.points.map((p) => `${p.x},${p.y}`).join(" ")}
                        fill="none"
                        stroke={isSelectedShape ? "#0099E5" : s.color}
                        strokeWidth={isSelectedShape ? s.strokeWidth + 2 : s.strokeWidth}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (toolMode === "eraser") {
                            handleEraseShape(e, s.id);
                          } else if (toolMode === "select") {
                            setSelectedShapeId(s.id);
                            setSelectedLotId(null);
                          }
                        }}
                        className={
                          toolMode === "eraser"
                            ? "hover:stroke-red-500 cursor-pointer"
                            : "cursor-pointer hover:stroke-[#0099E5]"
                        }
                      />
                      {isSelectedShape &&
                        toolMode === "select" &&
                        s.points.map((pt, pIdx) => (
                          <circle
                            key={`poly-handle-${pIdx}`}
                            cx={pt.x}
                            cy={pt.y}
                            r={6}
                            className="fill-white stroke-[#0099E5] stroke-2 hover:fill-[#0099E5] hover:scale-125 cursor-move"
                            onPointerDown={(e) => handleShapePointPointerDown(e, s.id, pIdx)}
                          >
                            <title>{`Tarik titik sudut garis ${pIdx + 1}`}</title>
                          </circle>
                        ))}
                    </g>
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
                      fill={s.fill || "rgba(0, 153, 229, 0.15)"}
                      stroke={isSelectedShape ? "#0099E5" : s.color}
                      strokeWidth={isSelectedShape ? s.strokeWidth + 2 : s.strokeWidth}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (toolMode === "eraser") {
                          handleEraseShape(e, s.id);
                        } else if (toolMode === "select") {
                          setSelectedShapeId(s.id);
                          setSelectedLotId(null);
                        }
                      }}
                      className={toolMode === "eraser" ? "hover:stroke-red-500 cursor-pointer" : "cursor-pointer"}
                    />
                  );
                }
                if (s.type === "pencil" && s.pathData) {
                  return (
                    <path
                      key={s.id}
                      d={s.pathData}
                      fill="none"
                      stroke={isSelectedShape ? "#0099E5" : s.color}
                      strokeWidth={isSelectedShape ? s.strokeWidth + 2 : s.strokeWidth}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (toolMode === "eraser") {
                          handleEraseShape(e, s.id);
                        } else if (toolMode === "select") {
                          setSelectedShapeId(s.id);
                          setSelectedLotId(null);
                        }
                      }}
                      className={toolMode === "eraser" ? "hover:stroke-red-500 cursor-pointer" : "cursor-pointer"}
                    />
                  );
                }
                if (s.type === "text" && s.text) {
                  return (
                    <text
                      key={s.id}
                      x={s.x1}
                      y={s.y1}
                      fill={isSelectedShape ? "#0099E5" : s.color}
                      className="font-bold text-[12px] drop-shadow-xs select-none cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (toolMode === "eraser") {
                          handleEraseShape(e, s.id);
                        } else if (toolMode === "select") {
                          setSelectedShapeId(s.id);
                          setSelectedLotId(null);
                        }
                      }}
                    >
                      {s.text}
                    </text>
                  );
                }
                return null;
              })}

              {/* Currently Active Live Drawing Preview */}
              {drawingShape && (
                <>
                  {toolMode === "pencil" && drawingShape.points && (
                    <path
                      d={`M ${drawingShape.points.map((p) => `${p.x} ${p.y}`).join(" L ")}`}
                      fill="none"
                      stroke={activeColor}
                      strokeWidth={activeStrokeWidth}
                      strokeLinecap="round"
                    />
                  )}
                  {toolMode === "rect" && (
                    <rect
                      x={Math.min(drawingShape.x1, drawingShape.x2)}
                      y={Math.min(drawingShape.y1, drawingShape.y2)}
                      width={Math.abs(drawingShape.x2 - drawingShape.x1)}
                      height={Math.abs(drawingShape.y2 - drawingShape.y1)}
                      fill={`${activeColor}20`}
                      stroke={activeColor}
                      strokeWidth={activeStrokeWidth}
                    />
                  )}
                  {toolMode === "arrow" && (
                    <line
                      x1={drawingShape.x1}
                      y1={drawingShape.y1}
                      x2={drawingShape.x2}
                      y2={drawingShape.y2}
                      stroke={activeColor}
                      strokeWidth={activeStrokeWidth}
                      markerEnd="url(#arrowHead)"
                    />
                  )}
                  {(toolMode === "line_solid" || toolMode === "line_dashed") && (
                    <line
                      x1={drawingShape.x1}
                      y1={drawingShape.y1}
                      x2={drawingShape.x2}
                      y2={drawingShape.y2}
                      stroke={activeColor}
                      strokeWidth={activeStrokeWidth}
                      strokeDasharray={toolMode === "line_dashed" ? "6 4" : undefined}
                    />
                  )}
                </>
              )}

              {/* Currently Active Polyline Preview */}
              {toolMode === "polyline" && activePolylinePoints.length > 0 && (
                <g>
                  <polyline
                    points={activePolylinePoints.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill="none"
                    stroke={activeColor}
                    strokeWidth={activeStrokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="4 4"
                  />
                  {activePolylinePoints.map((pt, idx) => (
                    <circle key={`active-poly-${idx}`} cx={pt.x} cy={pt.y} r={4} fill={activeColor} />
                  ))}
                </g>
              )}

              {/* Roads */}
              {sketch.roads.map((rd) => (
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

              {/* Plotted Lots (Supports Rectangular & Slanted/Polygon Shapes with Corner Handles) */}
              {sketch.lots.map((lot) => {
                const isSelected = lot.id === selectedLotId;
                const fill = STATUS_COLOR[lot.status] || "#94A3B8";
                const hasPoints = lot.points && lot.points.length >= 3;
                const centerX = hasPoints
                  ? Math.round(lot.points!.reduce((sum, p) => sum + p.x, 0) / lot.points!.length)
                  : lot.x + lot.width / 2;
                const centerY = hasPoints
                  ? Math.round(lot.points!.reduce((sum, p) => sum + p.y, 0) / lot.points!.length)
                  : lot.y + lot.height / 2;

                const lotCorners = hasPoints
                  ? lot.points!
                  : [
                    { x: lot.x, y: lot.y },
                    { x: lot.x + lot.width, y: lot.y },
                    { x: lot.x + lot.width, y: lot.y + lot.height },
                    { x: lot.x, y: lot.y + lot.height },
                  ];

                return (
                  <g
                    key={lot.id}
                    transform={hasPoints ? undefined : `rotate(${lot.rotation} ${centerX} ${centerY})`}
                  >
                    <g
                      onPointerDown={(e) => handleLotPointerDown(e, lot)}
                      className={
                        toolMode === "eraser" ? "cursor-not-allowed hover:opacity-60" : "cursor-move group"
                      }
                    >
                      {hasPoints ? (
                        <polygon
                          points={lot.points!.map((p) => `${p.x},${p.y}`).join(" ")}
                          fill={isSelected ? "#F59E0B" : fill}
                          stroke={isSelected ? "#0099E5" : "#0F172A"}
                          strokeWidth={isSelected ? "2.5" : "1"}
                          className="transition-colors hover:brightness-110"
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
                          className="transition-colors hover:brightness-110"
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

                    {/* Draggable Corner Handles for Slanting / Polygon Shaping */}
                    {isSelected &&
                      toolMode === "select" &&
                      lotCorners.map((pt, cIdx) => (
                        <circle
                          key={`lot-${lot.id}-corner-${cIdx}`}
                          cx={pt.x}
                          cy={pt.y}
                          r={5.5}
                          className="fill-white stroke-[#0099E5] stroke-2 hover:fill-[#0099E5] hover:scale-125 cursor-crosshair transition-transform"
                          onPointerDown={(e) => handleLotCornerPointerDown(e, lot.id, cIdx)}
                        >
                          <title>Tarik sudut untuk memiringkan atau mengubah bentuk bidang kavling</title>
                        </circle>
                      ))}
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Active Polyline Helper Floating Badge */}
          {toolMode === "polyline" && activePolylinePoints.length > 0 && (
            <div className="absolute top-14 left-3 z-20 flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-[#0099E5] shadow-md text-xs">
              <span className="font-bold text-[#0F172A]">
                Garis Berbelok: {activePolylinePoints.length} titik dibuat
              </span>
              <button
                type="button"
                onClick={finishPolyline}
                className="px-2.5 py-1 rounded bg-[#0099E5] text-white font-bold cursor-pointer hover:bg-[#0084C7]"
              >
                Selesai (Enter)
              </button>
              <button
                type="button"
                onClick={() => setActivePolylinePoints([])}
                className="text-[#64748B] hover:text-red-600 font-semibold cursor-pointer px-1"
              >
                Batal
              </button>
            </div>
          )}

          {/* Selected Shape Mini Floating Toolbar */}
          {selectedShape && (
            <div className="absolute top-3 right-3 z-20 flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-[#0099E5] shadow-md text-xs">
              <span className="font-bold text-[#0099E5] uppercase tracking-wide">
                Garis / Objek Terpilih
              </span>
              <div className="h-4 w-px bg-slate-200" />
              <button
                type="button"
                onClick={() => {
                  setSketch((prev) => ({
                    ...prev,
                    shapes: (prev.shapes || []).filter((s) => s.id !== selectedShape.id),
                  }));
                  setSelectedShapeId(null);
                }}
                className="px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100 font-bold flex items-center gap-1 cursor-pointer"
                title="Hapus garis/objek ini (Delete)"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus
              </button>
              <button
                type="button"
                onClick={() => setSelectedShapeId(null)}
                className="text-slate-400 hover:text-slate-600 text-xs px-1 cursor-pointer inline-flex items-center"
                title="Batal pilih"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </main>

        {/* Collapsible / Slide-in Lot Inspector Panel */}
        {selectedLot && (
          <aside className="w-64 bg-white border-l border-[#E2E8F0] p-3.5 flex flex-col gap-2.5 z-20 overflow-y-auto shrink-0 shadow-md">
            <div className="flex items-center justify-between pb-1 border-b border-[#E2E8F0]">
              <span className="font-extrabold text-[#0099E5] text-sm">
                Kavling {selectedLot.blok}-{selectedLot.nomor}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const next: PlottedLot = {
                      ...selectedLot,
                      id: `plot-${Date.now().toString().slice(-4)}`,
                      nomor: Number(selectedLot.nomor) + 1,
                      x: selectedLot.x + 15,
                      y: selectedLot.y + 15,
                    };
                    setSketch((prev) => ({ ...prev, lots: [...prev.lots, next] }));
                    setSelectedLotId(next.id);
                  }}
                  className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-[#0F172A] cursor-pointer"
                  title="Duplikasi kavling"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSketch((prev) => ({ ...prev, lots: prev.lots.filter((l) => l.id !== selectedLot.id) }));
                    setSelectedLotId(null);
                  }}
                  className="p-1 rounded bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                  title="Hapus kavling"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Blok & Nomor */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-[#64748B] block font-semibold mb-0.5">Blok</label>
                <input
                  type="text"
                  value={selectedLot.blok}
                  onChange={(e) => handleUpdateLot({ blok: e.target.value.toUpperCase() })}
                  className="border border-[#CBD5E1] p-1.5 rounded text-xs w-full font-bold uppercase focus:outline-none focus:border-[#0099E5]"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#64748B] block font-semibold mb-0.5">Nomor</label>
                <input
                  type="text"
                  value={String(selectedLot.nomor)}
                  onChange={(e) => handleUpdateLot({ nomor: Number(e.target.value.replace(/\D/g, "")) || 1 })}
                  className="border border-[#CBD5E1] p-1.5 rounded text-xs w-full font-bold focus:outline-none focus:border-[#0099E5]"
                />
              </div>
            </div>

            {/* Status Unit */}
            <div>
              <label className="text-[10px] text-[#64748B] block font-semibold mb-0.5">Status Unit</label>
              <select
                value={selectedLot.status}
                onChange={(e) => handleUpdateLot({ status: e.target.value as KavlingStatus })}
                className="border border-[#CBD5E1] p-1.5 rounded text-xs w-full bg-white font-semibold focus:outline-none focus:border-[#0099E5]"
              >
                <option value="kavling">Kavling</option>
                <option value="pembangunan">Pembangunan</option>
                <option value="ready_stock">Ready Stok</option>
                <option value="proses_bank">Proses Bank</option>
                <option value="dipesan">Dipesan</option>
                <option value="terjual">Terjual</option>
              </select>
            </div>

            {/* Harga Jual */}
            <div>
              <label className="text-[10px] text-[#64748B] block font-semibold mb-0.5">Harga Jual (Rp)</label>
              <input
                type="text"
                value={String(selectedLot.harga)}
                onChange={(e) => handleUpdateLot({ harga: Number(e.target.value.replace(/\D/g, "")) || 0 })}
                className="border border-[#CBD5E1] p-1.5 rounded text-xs w-full font-bold text-[#0099E5] focus:outline-none focus:border-[#0099E5]"
              />
            </div>

            {/* LB & LT */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-[#64748B] block font-semibold mb-0.5">LB (m²)</label>
                <input
                  type="text"
                  value={String(selectedLot.luasBangunan)}
                  onChange={(e) => handleUpdateLot({ luasBangunan: Number(e.target.value.replace(/\D/g, "")) || 0 })}
                  className="border border-[#CBD5E1] p-1.5 rounded text-xs w-full font-bold focus:outline-none focus:border-[#0099E5]"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#64748B] block font-semibold mb-0.5">LT (m²)</label>
                <input
                  type="text"
                  value={String(selectedLot.luasLahan)}
                  onChange={(e) => handleUpdateLot({ luasLahan: Number(e.target.value.replace(/\D/g, "")) || 0 })}
                  className="border border-[#CBD5E1] p-1.5 rounded text-xs w-full font-bold focus:outline-none focus:border-[#0099E5]"
                />
              </div>
            </div>

            {/* Dimensi & Rotasi */}
            <div className="pt-2 border-t border-[#E2E8F0]">
              <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider block mb-1">
                Dimensi & Posisi
              </span>
              <div className="grid grid-cols-2 gap-2 mb-2">
                <div>
                  <label className="text-[10px] text-[#64748B] block mb-0.5">Lebar</label>
                  <input
                    type="text"
                    value={String(selectedLot.width)}
                    onChange={(e) => handleUpdateLot({ width: Number(e.target.value.replace(/\D/g, "")) || 10 })}
                    className="border border-[#CBD5E1] p-1 rounded text-xs w-full"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#64748B] block mb-0.5">Tinggi</label>
                  <input
                    type="text"
                    value={String(selectedLot.height)}
                    onChange={(e) => handleUpdateLot({ height: Number(e.target.value.replace(/\D/g, "")) || 10 })}
                    className="border border-[#CBD5E1] p-1 rounded text-xs w-full"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#64748B] mb-0.5">
                <span>Rotasi: {selectedLot.rotation}°</span>
              </div>
              <input
                type="range"
                min="-90"
                max="90"
                value={selectedLot.rotation}
                onChange={(e) => handleUpdateLot({ rotation: Number(e.target.value) })}
                className="w-full accent-[#0099E5] cursor-pointer"
              />
            </div>

            {/* Bentuk Bidang & Kemiringan Ujung Kavling */}
            <div className="pt-2 border-t border-[#E2E8F0]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">
                  Bentuk Bidang & Kemiringan
                </span>
                {selectedLot.points && selectedLot.points.length >= 3 && (
                  <button
                    type="button"
                    onClick={() => handleUpdateLot({ points: undefined })}
                    className="text-[10px] text-red-600 hover:underline cursor-pointer font-semibold"
                    title="Kembalikan ke kotak standar"
                  >
                    Reset Kotak
                  </button>
                )}
              </div>
              <p className="text-[10px] text-[#64748B] mb-2 leading-tight flex items-start gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-[#0091DA] shrink-0 mt-0.5" />
                <span>Tarik langsung lingkaran sudut pada kavling di denah untuk memiringkan bebas, atau klik preset cepat:</span>
              </p>
              <div className="grid grid-cols-2 gap-1.5 mb-2">
                <button
                  type="button"
                  onClick={() => handleApplyLotPreset("slant_left")}
                  className="p-1.5 rounded border border-[#CBD5E1] bg-slate-50 hover:bg-slate-100 text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  title="Kemiringan sejajar ke kiri"
                >
                  <Compass className="w-3 h-3 text-[#0091DA]" /> Miring Kiri
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyLotPreset("slant_right")}
                  className="p-1.5 rounded border border-[#CBD5E1] bg-slate-50 hover:bg-slate-100 text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  title="Kemiringan sejajar ke kanan"
                >
                  <Compass className="w-3 h-3 text-[#0091DA]" /> Miring Kanan
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyLotPreset("trapezoid")}
                  className="p-1.5 rounded border border-[#CBD5E1] bg-slate-50 hover:bg-slate-100 text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  title="Ujung atas menyempit"
                >
                  <Shapes className="w-3 h-3 text-[#0091DA]" /> Trapesium
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyLotPreset("corner_road")}
                  className="p-1.5 rounded border border-[#CBD5E1] bg-slate-50 hover:bg-slate-100 text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  title="Kavling sudut tikungan jalan (5 titik)"
                >
                  <Route className="w-3 h-3 text-[#0091DA]" /> Sudut Tikungan
                </button>
              </div>
              <button
                type="button"
                onClick={handleAddLotVertex}
                className="w-full py-1.5 rounded border border-[#0099E5] bg-[#F8FAFC] text-[#006397] hover:bg-[#F1F5F9] text-[10px] font-bold cursor-pointer transition-colors"
              >
                + Tambah Titik Sudut Poligon
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSelectedLotId(null)}
              className="mt-auto py-1 text-center text-xs text-[#64748B] hover:text-[#0F172A] border border-[#E2E8F0] rounded"
            >
              Tutup Inspektor
            </button>
          </aside>
        )}
      </div>

      {/* Text Tool Floating Prompt */}
      {textInputPrompt && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-4 border border-[#E2E8F0] shadow-xl flex flex-col gap-2.5">
            <h4 className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
              <Type className="w-4 h-4 text-[#0099E5]" /> Tambah Catatan Teks Denah
            </h4>
            <input
              type="text"
              autoFocus
              placeholder="Contoh: POS SATPAM, TAMAN FASUM, DRAINASE"
              value={textVal}
              onChange={(e) => setTextVal(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddText()}
              className="border border-[#CBD5E1] rounded p-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setTextInputPrompt(null)}
                className="px-2.5 py-1 text-xs text-[#64748B]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAddText}
                className="px-3.5 py-1 text-xs font-bold bg-[#0099E5] text-white rounded"
              >
                Pasang Teks
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blueprint Upload Choice Modal */}
      {showBlueprintDialog && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-5 border border-[#E2E8F0] shadow-2xl flex flex-col gap-3">
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600" /> Blueprint Gambar Berhasil Dimuat
            </h3>
            <p className="text-xs text-[#64748B]">
              Pilih cara menerapkan blueprint ini tanpa menimpa kavling lama:
            </p>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                disabled={isDetecting}
                onClick={applyBlueprintWithAutoDetect}
                className="w-full p-3 rounded-lg rk-btn-primary disabled:opacity-60 text-white text-xs font-bold text-left flex flex-col gap-0.5 cursor-pointer shadow-xs"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  {isDetecting
                    ? "Sedang Menganalisis Gambar & Memetakan Kavling..."
                    : "Auto-Detect & Plot Kavling Sesuai Blueprint Ini"}
                </span>
                <span className="text-[10px] font-normal text-sky-100">
                  Mendeteksi bidang tanah secara otomatis dari gambar yang Anda upload tanpa menimpa denah awal.
                </span>
              </button>

              <button
                type="button"
                onClick={applyBlueprintImageOnly}
                className="w-full p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-[#CBD5E1] text-[#0F172A] text-xs font-bold text-left flex flex-col gap-0.5 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#0091DA]" />
                  Jadikan Gambar Latar Saja (Plot Kavling Bebas)
                </span>
                <span className="text-[10px] font-normal text-[#64748B]">
                  Gunakan gambar blueprint sebagai latar belakang penjiplakan, tanpa kavling otomatis.
                </span>
              </button>
            </div>

            <div className="flex justify-end pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setShowBlueprintDialog(false)}
                className="text-xs text-[#64748B] hover:text-[#0F172A]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
