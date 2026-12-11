import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import { FaArrowsAltH } from "react-icons/fa";
import { renderRoomWithWallpaper, orderQuadClockwise } from "./perspectiveEngine";

/**
 * Interactive RoomCanvas
 *
 * Supports two modes:
 * 1. "select"  – Customer clicks 4 corners on the room photo and drags numbered pins to fine-tune the wall quad.
 * 2. "preview" – Renders perspective-warped wallpaper with realistic lighting/shadow multiply blend,
 *                plus Before / After toggle, draggable Split-View comparison, and clean PNG export.
 */
const RoomCanvas = forwardRef(function RoomCanvas(
  {
    roomImage,
    walls,
    clipMasks = null,
    wallpaper = null,
    tileScale = 0.2,
    offsetX = 0,
    offsetY = 0,
    blendStrength = 0.86,
    fitMode = "continuous",
    zoom = 1,
    mode = "preview",
    compareMode = "after", // "after" | "before" | "split"
    splitPosition = 50,
    onSplitChange,
    draftPoints = [],
    onDraftPointsChange,
    isQuadValid = true,
  },
  ref
) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const roomImgRef = useRef(null);
  const wpImgRef = useRef(null);

  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState("");
  const [draggingPinIdx, setDraggingPinIdx] = useState(null);
  const [draggingSplit, setDraggingSplit] = useState(false);

  // Load room image whenever roomImage changes
  useEffect(() => {
    let cancelled = false;
    setRenderError("");
    setIsRendering(true);

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      roomImgRef.current = img;
      drawCurrentState();
      setIsRendering(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      roomImgRef.current = null;
      setIsRendering(false);
      setRenderError("Unable to load the room image. Please try another room or re-upload.");
    };
    img.src = roomImage;

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomImage]);

  // Load wallpaper image whenever selected wallpaper changes
  useEffect(() => {
    let cancelled = false;
    setRenderError("");

    const wpSrc =
      (fitMode === "continuous"
        ? wallpaper?.panel_image || wallpaper?.pattern_image
        : wallpaper?.pattern_image || wallpaper?.panel_image) ||
      wallpaper?.primary_image ||
      wallpaper?.image ||
      null;
    if (!wpSrc) {
      wpImgRef.current = null;
      drawCurrentState();
      return;
    }

    setIsRendering(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      wpImgRef.current = img;
      drawCurrentState();
      setIsRendering(false);
    };
    img.onerror = () => {
      if (cancelled) return;
      wpImgRef.current = null;
      setIsRendering(false);
      setRenderError("Could not load the selected wallpaper texture. Please pick another design.");
    };
    img.src = wpSrc;

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallpaper?.id, wallpaper?.pattern_image, wallpaper?.panel_image, wallpaper?.primary_image, wallpaper?.image, fitMode]);

  // Redraw when geometry, scale, offset, lighting blend, or mode changes
  useEffect(() => {
    drawCurrentState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walls, clipMasks, tileScale, offsetX, offsetY, blendStrength, mode, compareMode, zoom]);

  const drawCurrentState = () => {
    const canvas = canvasRef.current;
    const roomImg = roomImgRef.current;
    if (!canvas || !roomImg) return;

    const showOriginalOnly = mode === "select" || compareMode === "before" || !wpImgRef.current;

    try {
      renderRoomWithWallpaper(canvas, roomImg, wpImgRef.current, {
        walls,
        clipMasks,
        tileScale,
        offsetX,
        offsetY,
        blendStrength,
        fitMode,
        zoom,
        showOriginal: showOriginalOnly,
      });
    } catch (err) {
      console.error("Visualizer render error:", err);
      setRenderError("Something went wrong while applying the wallpaper. Try resetting the wall selection.");
    }
  };

  // Expose clean high-resolution PNG export (excludes all UI markers & split slider)
  useImperativeHandle(ref, () => ({
    exportVisualization: (filename = "wallpaper-homes-kenya-preview.png") => {
      const roomImg = roomImgRef.current;
      if (!roomImg) return false;

      const exportCanvas = document.createElement("canvas");
      renderRoomWithWallpaper(exportCanvas, roomImg, wpImgRef.current, {
        walls,
        clipMasks,
        tileScale,
        offsetX,
        offsetY,
        blendStrength,
        fitMode,
        zoom,
        showOriginal: false,
      });

      return new Promise((resolve) => {
        exportCanvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(false);
              return;
            }
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            resolve(true);
          },
          "image/png",
          0.95
        );
      });
    },
  }));

  // Convert pointer event into normalized [x, y] in [0..1]
  const getNormalizedCoords = (e) => {
    const container = containerRef.current;
    if (!container) return [0, 0];
    const rect = container.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    return [Number(x.toFixed(4)), Number(y.toFixed(4))];
  };

  // Click canvas to add a new corner marker (up to 4) in select mode
  const handleStageClick = (e) => {
    if (mode !== "select") return;
    if (draggingPinIdx !== null) return;
    if (!onDraftPointsChange || draftPoints.length >= 4) return;

    const pt = getNormalizedCoords(e);
    const next = [...draftPoints, pt];
    onDraftPointsChange(next.length === 4 ? orderQuadClockwise(next) : next);
  };

  // Pointer drag handlers for corner pins
  const handlePinPointerDown = (e, idx) => {
    if (mode !== "select") return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingPinIdx(idx);
  };

  const handlePinPointerMove = (e, idx) => {
    if (draggingPinIdx !== idx || !onDraftPointsChange) return;
    e.stopPropagation();
    const pt = getNormalizedCoords(e);
    const updated = draftPoints.map((p, i) => (i === idx ? pt : p));
    onDraftPointsChange(updated);
  };

  const handlePinPointerUp = (e) => {
    if (draggingPinIdx === null) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingPinIdx(null);
  };

  // Pointer drag handlers for split-screen before/after slider
  const handleSplitPointerDown = (e) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingSplit(true);
  };

  const handleSplitPointerMove = (e) => {
    if (!draggingSplit || !onSplitChange) return;
    const [nx] = getNormalizedCoords(e);
    onSplitChange(Math.round(nx * 100));
  };

  const handleSplitPointerUp = (e) => {
    if (!draggingSplit) return;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDraggingSplit(false);
  };

  const svgPointsStr = draftPoints
    .map(([x, y]) => `${(x * 100).toFixed(2)},${(y * 100).toFixed(2)}`)
    .join(" ");

  const showSplitOverlay =
    mode === "preview" && compareMode === "split" && Boolean(wallpaper);

  return (
    <div
      ref={containerRef}
      className={`vz-canvas-stage ${mode === "select" ? "is-select-mode" : ""} ${
        draggingPinIdx !== null ? "is-dragging-pin" : ""
      }`}
      onClick={handleStageClick}
    >
      {/* Main Perspective-Rendered Canvas */}
      <canvas ref={canvasRef} className="vz-canvas" />

      {/* Split Comparison Original Room Layer (Left side = Before, Right side = After) */}
      {showSplitOverlay && (
        <>
          <img
            src={roomImage}
            alt="Original room before wallpaper"
            className="vz-split-before-img"
            style={{
              clipPath: `inset(0 ${100 - splitPosition}% 0 0)`,
            }}
            draggable={false}
          />

          <div
            className="vz-split-divider"
            style={{ left: `${splitPosition}%` }}
            onPointerDown={handleSplitPointerDown}
            onPointerMove={handleSplitPointerMove}
            onPointerUp={handleSplitPointerUp}
            onPointerCancel={handleSplitPointerUp}
            role="slider"
            aria-label="Before and after comparison slider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={splitPosition}
            tabIndex={0}
            onKeyDown={(e) => {
              if (!onSplitChange) return;
              if (e.key === "ArrowLeft") onSplitChange(Math.max(0, splitPosition - 5));
              if (e.key === "ArrowRight") onSplitChange(Math.min(100, splitPosition + 5));
            }}
          >
            <div className="vz-split-handle">
              <FaArrowsAltH />
            </div>
          </div>

          <span className="vz-compare-tag vz-compare-tag--before">Before</span>
          <span className="vz-compare-tag vz-compare-tag--after">After</span>
        </>
      )}

      {/* Before / After badge when toggled */}
      {mode === "preview" && compareMode === "before" && wallpaper && (
        <span className="vz-compare-tag vz-compare-tag--before">Original Room</span>
      )}

      {/* Interactive Wall Selection Overlay (Select Mode) */}
      {mode === "select" && (
        <div className="vz-select-overlay">
          {draftPoints.length >= 2 && (
            <svg
              className="vz-select-svg"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {draftPoints.length === 4 ? (
                <polygon
                  points={svgPointsStr}
                  className={`vz-select-poly ${isQuadValid ? "is-valid" : "is-invalid"}`}
                />
              ) : (
                <polyline points={svgPointsStr} className="vz-select-line" />
              )}
            </svg>
          )}

          {draftPoints.map(([x, y], idx) => (
            <button
              key={idx}
              type="button"
              className={`vz-corner-pin ${draggingPinIdx === idx ? "is-dragging" : ""} ${
                draftPoints.length === 4 && !isQuadValid ? "is-invalid" : ""
              }`}
              style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
              }}
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => handlePinPointerDown(e, idx)}
              onPointerMove={(e) => handlePinPointerMove(e, idx)}
              onPointerUp={handlePinPointerUp}
              onPointerCancel={handlePinPointerUp}
              aria-label={`Wall corner ${idx + 1} (drag to adjust)`}
              title={`Corner ${idx + 1} — drag to adjust`}
            >
              <span>{idx + 1}</span>
            </button>
          ))}

          {draftPoints.length < 4 && (
            <div className="vz-select-hint">
              Tap or click corner <strong>{draftPoints.length + 1} of 4</strong> on the wall
            </div>
          )}
        </div>
      )}

      {/* Loading Indicator */}
      {isRendering && (
        <div className="vz-canvas-loader" aria-live="polite">
          <div className="vz-spinner" />
          <span>Rendering preview...</span>
        </div>
      )}

      {/* Render Error Banner */}
      {renderError && (
        <div className="vz-canvas-error" role="alert">
          {renderError}
        </div>
      )}
    </div>
  );
});

export default RoomCanvas;
