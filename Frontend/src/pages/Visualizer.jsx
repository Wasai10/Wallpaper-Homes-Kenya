import React, { useState, useEffect, useRef, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/common/Footer";
import RoomCanvas from "../components/visualizer/RoomCanvas";
import RoomUploader from "../components/visualizer/RoomUploader";
import SampleRoomGrid from "../components/visualizer/SampleRoomGrid";
import WallpaperPicker from "../components/visualizer/WallpaperPicker";
import { validateQuad, orderQuadClockwise } from "../components/visualizer/perspectiveEngine";
import { rooms as sampleRoomsData, getSampleRooms } from "../data/rooms";
import { api, FALLBACK_WALLPAPERS } from "../services/api";
import { useCart } from "../context/CartContext";
import {
  FaImages,
  FaCamera,
  FaArrowLeft,
  FaArrowRight,
  FaUndo,
  FaTrashAlt,
  FaVectorSquare,
  FaDownload,
  FaShoppingCart,
  FaCalculator,
  FaExternalLinkAlt,
  FaCheck,
  FaSlidersH,
  FaColumns,
  FaEye,
  FaEyeSlash,
  FaSyncAlt,
  FaExclamationCircle,
} from "react-icons/fa";
import "../assets/css/visualizer.scss";

const DEFAULT_TILE_SCALE = 0.2;
const DEFAULT_BLEND = 0.86;

export default function Visualizer() {
  const { addToCart } = useCart();
  const canvasRef = useRef(null);
  const uploadedUrlRef = useRef(null);

  // Step workflow: "choose" (Step 1) | "select-wall" (Step 2) | "style" (Step 3)
  const [step, setStep] = useState("choose");
  // Landing sub-mode: null (two big option cards) | "samples" | "upload"
  const [sourceMode, setSourceMode] = useState(null);

  // Sample rooms & Catalogue wallpapers (live API with local fallback)
  const [sampleRooms, setSampleRooms] = useState(sampleRoomsData);
  const [wallpapers, setWallpapers] = useState(FALLBACK_WALLPAPERS);
  const [loadingCatalogue, setLoadingCatalogue] = useState(false);

  // Active room state (either sample room or customer-uploaded photo)
  const [activeSourceType, setActiveSourceType] = useState("sample"); // "sample" | "upload"
  const [selectedSampleRoom, setSelectedSampleRoom] = useState(null);
  const [uploadedPhoto, setUploadedPhoto] = useState(null);

  // Wall selection coordinates (normalized 0..1)
  const [wallQuad, setWallQuad] = useState([]);
  const [draftPoints, setDraftPoints] = useState([]);
  const [usingCustomSampleWall, setUsingCustomSampleWall] = useState(false);

  // Wallpaper styling controls
  const [selectedWallpaper, setSelectedWallpaper] = useState(FALLBACK_WALLPAPERS[0] || null);
  const [tileScale, setTileScale] = useState(DEFAULT_TILE_SCALE);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [blendStrength, setBlendStrength] = useState(DEFAULT_BLEND);
  const [fitMode, setFitMode] = useState("continuous"); // "continuous" | "repeat"
  const [zoom, setZoom] = useState(1);

  // Comparison & UX states
  const [compareMode, setCompareMode] = useState("after"); // "after" | "split" | "before"
  const [splitPosition, setSplitPosition] = useState(50);
  const [savedCompareList, setSavedCompareList] = useState([]);
  const [addedToCartToast, setAddedToCartToast] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Load sample rooms & live wallpaper catalogue
  useEffect(() => {
    let mounted = true;
    setLoadingCatalogue(true);

    Promise.all([getSampleRooms(), api.getProducts()])
      .then(([loadedRooms, loadedWallpapers]) => {
        if (!mounted) return;
        if (loadedRooms && loadedRooms.length > 0) {
          setSampleRooms(loadedRooms);
        }
        if (loadedWallpapers && loadedWallpapers.length > 0) {
          // Ensure every catalogue wallpaper has its extracted seamless pattern_image attached
          const patternBySlug = new Map(
            FALLBACK_WALLPAPERS.map((w) => [w.slug, w])
          );
          const enriched = loadedWallpapers.map((w) => {
            const local = patternBySlug.get(w.slug);
            return {
              ...w,
              pattern_image: w.pattern_image || local?.pattern_image || w.primary_image,
              panel_image: w.panel_image || local?.panel_image || local?.pattern_image || w.primary_image,
            };
          });
          setWallpapers(enriched);
          setSelectedWallpaper((prev) => prev || enriched[0]);
        }
      })
      .finally(() => {
        if (mounted) setLoadingCatalogue(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Cleanup uploaded photo object URL from browser memory on unmount
  useEffect(() => {
    return () => {
      if (uploadedUrlRef.current) {
        URL.revokeObjectURL(uploadedUrlRef.current);
        uploadedUrlRef.current = null;
      }
    };
  }, []);

  // Validate current draft wall selection points
  const quadValidation = useMemo(() => validateQuad(draftPoints), [draftPoints]);

  // Active image URL & display label
  const activeRoomImage =
    activeSourceType === "upload" ? uploadedPhoto?.url : selectedSampleRoom?.image;

  const activeRoomName =
    activeSourceType === "upload"
      ? uploadedPhoto?.name?.replace(/\.[^/.]+$/, "") || "Your Uploaded Room"
      : selectedSampleRoom?.name || "Sample Room";

  const activeClipMasks =
    activeSourceType === "sample" && !usingCustomSampleWall
      ? selectedSampleRoom?.clipMasks || null
      : null;

  // --- Handlers: Step 1 (Room Selection / Upload) ---
  const handleSelectSampleRoom = (room) => {
    setActiveSourceType("sample");
    setSelectedSampleRoom(room);
    setWallQuad(room.walls[0]);
    setDraftPoints(room.walls[0]);
    setUsingCustomSampleWall(false);
    setCompareMode("after");
    setTileScale(DEFAULT_TILE_SCALE);
    setOffsetX(0);
    setOffsetY(0);
    setBlendStrength(DEFAULT_BLEND);
    setStep("style");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePhotoUpload = (photoObj) => {
    // Release previous uploaded photo memory immediately
    if (uploadedUrlRef.current && uploadedUrlRef.current !== photoObj.url) {
      URL.revokeObjectURL(uploadedUrlRef.current);
    }
    uploadedUrlRef.current = photoObj.url;
    setUploadedPhoto(photoObj);
    setActiveSourceType("upload");
    setDraftPoints([]);
    setWallQuad([]);
  };

  const handlePhotoRemove = () => {
    if (uploadedUrlRef.current) {
      URL.revokeObjectURL(uploadedUrlRef.current);
      uploadedUrlRef.current = null;
    }
    setUploadedPhoto(null);
    setDraftPoints([]);
    setWallQuad([]);
    if (activeSourceType === "upload" && step !== "choose") {
      setStep("choose");
      setSourceMode("upload");
    }
  };

  const handleContinueFromUpload = () => {
    if (!uploadedPhoto) return;
    setActiveSourceType("upload");
    setStep("select-wall");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --- Handlers: Step 2 (Wall Selection) ---
  const handleEnterWallEditor = () => {
    setDraftPoints(wallQuad.length === 4 ? wallQuad : []);
    setStep("select-wall");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUndoPoint = () => {
    setDraftPoints((prev) => prev.slice(0, -1));
  };

  const handleResetSelection = () => {
    setDraftPoints([]);
  };

  const handleQuickFillWall = () => {
    setDraftPoints([
      [0.12, 0.1],
      [0.88, 0.1],
      [0.88, 0.72],
      [0.12, 0.72],
    ]);
  };

  const handleRestoreSampleDefaultWall = () => {
    if (!selectedSampleRoom) return;
    const defaultQuad = selectedSampleRoom.walls[0];
    setDraftPoints(defaultQuad);
    setWallQuad(defaultQuad);
    setUsingCustomSampleWall(false);
    setStep("style");
  };

  const handleConfirmWallSelection = () => {
    if (!quadValidation.valid) return;
    const ordered = quadValidation.ordered || orderQuadClockwise(draftPoints);
    setWallQuad(ordered);
    setDraftPoints(ordered);
    if (activeSourceType === "sample") {
      setUsingCustomSampleWall(true);
    }
    setCompareMode("after");
    setStep("style");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // --- Handlers: Step 3 (Wallpaper Styling, Compare, Download, Cart) ---
  const handleToggleCompare = (wp) => {
    setSavedCompareList((prev) => {
      const exists = prev.some((item) => item.id === wp.id);
      if (exists) return prev.filter((item) => item.id !== wp.id);
      if (prev.length >= 4) {
        return [...prev.slice(1), wp];
      }
      return [...prev, wp];
    });
  };

  const handleResetControls = () => {
    setTileScale(DEFAULT_TILE_SCALE);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
    setBlendStrength(DEFAULT_BLEND);
  };

  const handleDownloadPreview = async () => {
    if (!canvasRef.current || isDownloading) return;
    setIsDownloading(true);
    setDownloadSuccess(false);

    const safeRoom = activeRoomName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const safeWp = (selectedWallpaper?.slug || "wallpaper").replace(/[^a-z0-9-]+/gi, "");
    const filename = `wallpaper-homes-kenya-${safeRoom}-${safeWp}.png`;

    const ok = await canvasRef.current.exportVisualization(filename);
    setIsDownloading(false);
    if (ok) {
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 2600);
    }
  };

  const handleAddToCart = () => {
    if (!selectedWallpaper) return;
    addToCart(selectedWallpaper, 1);
    setAddedToCartToast(true);
    setTimeout(() => setAddedToCartToast(false), 3000);
  };

  // Step index for progress bar
  const currentStepNumber = step === "choose" ? 1 : step === "select-wall" ? 2 : 3;

  return (
    <div className="visualizer-page">
      <Navbar />

      {/* Top Studio Header + Step Progress Bar */}
      <section className="vz-hero-banner">
        <div className="vz-container">
          <div className="vz-hero-banner__inner">
            <div>
              <span className="vz-eyebrow">Interactive Room Studio</span>
              <h1>Wallpaper Room Visualizer</h1>
              <p>
                Preview authentic Wallpaper Homes Kenya designs on curated sample rooms or
                upload a photograph of your own wall.
              </p>
            </div>

            {/* Step Progress Indicator */}
            <ol className="vz-stepper" aria-label="Visualizer progress">
              <li
                className={`vz-stepper__item ${
                  currentStepNumber === 1 ? "is-active" : currentStepNumber > 1 ? "is-done" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => setStep("choose")}
                  className="vz-stepper__btn"
                >
                  <span className="vz-stepper__num">
                    {currentStepNumber > 1 ? <FaCheck /> : "1"}
                  </span>
                  <span className="vz-stepper__label">Choose Room</span>
                </button>
              </li>

              <li className="vz-stepper__line" aria-hidden="true" />

              <li
                className={`vz-stepper__item ${
                  currentStepNumber === 2 ? "is-active" : currentStepNumber > 2 ? "is-done" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (activeRoomImage) handleEnterWallEditor();
                  }}
                  disabled={!activeRoomImage}
                  className="vz-stepper__btn"
                >
                  <span className="vz-stepper__num">
                    {currentStepNumber > 2 ? <FaCheck /> : "2"}
                  </span>
                  <span className="vz-stepper__label">Select Wall</span>
                </button>
              </li>

              <li className="vz-stepper__line" aria-hidden="true" />

              <li
                className={`vz-stepper__item ${currentStepNumber === 3 ? "is-active" : ""}`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (activeRoomImage && wallQuad.length === 4) setStep("style");
                  }}
                  disabled={!activeRoomImage || wallQuad.length !== 4}
                  className="vz-stepper__btn"
                >
                  <span className="vz-stepper__num">3</span>
                  <span className="vz-stepper__label">Style &amp; Compare</span>
                </button>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <main className="vz-container vz-main">
        {/* ================================================================
            STEP 1: LANDING — TWO CLEAR OPTIONS (SAMPLE ROOMS OR UPLOAD)
           ================================================================ */}
        {step === "choose" && (
          <div className="vz-stage-choose">
            <div className="vz-option-cards">
              {/* OPTION A: EXPLORE SAMPLE ROOMS */}
              <div
                className={`vz-option-card ${sourceMode === "samples" ? "is-selected" : ""}`}
                onClick={() => setSourceMode("samples")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSourceMode("samples");
                  }
                }}
              >
                <div className="vz-option-card__visual">
                  <img
                    src={sampleRooms[0]?.image}
                    alt="Modern living room sample preview"
                  />
                  <span className="vz-option-card__tag">Option A • Instant Preview</span>
                </div>

                <div className="vz-option-card__content">
                  <div className="vz-option-card__title-row">
                    <div className="vz-option-card__icon">
                      <FaImages />
                    </div>
                    <div>
                      <h2>Explore Sample Rooms</h2>
                      <p>
                        Browse {sampleRooms.length} curated interiors — living rooms,
                        bedrooms, dining rooms, home offices &amp; hallways.
                      </p>
                    </div>
                  </div>

                  <div className="vz-option-card__mini-strip">
                    {sampleRooms.slice(0, 4).map((r) => (
                      <img key={r.id} src={r.image} alt={r.name} />
                    ))}
                  </div>

                  <button
                    type="button"
                    className={`vz-btn vz-btn--full ${
                      sourceMode === "samples" ? "vz-btn--gold" : "vz-btn--dark"
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSourceMode("samples");
                    }}
                  >
                    Browse Sample Rooms <FaArrowRight />
                  </button>
                </div>
              </div>

              {/* OPTION B: UPLOAD YOUR OWN ROOM */}
              <div
                className={`vz-option-card ${sourceMode === "upload" ? "is-selected" : ""}`}
                onClick={() => setSourceMode("upload")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSourceMode("upload");
                  }
                }}
              >
                <div className="vz-option-card__visual vz-option-card__visual--upload">
                  <img
                    src={uploadedPhoto?.url || sampleRooms[1]?.image}
                    alt="Upload your own room wall"
                  />
                  <span className="vz-option-card__tag vz-option-card__tag--gold">
                    Option B • Your Real Space
                  </span>
                </div>

                <div className="vz-option-card__content">
                  <div className="vz-option-card__title-row">
                    <div className="vz-option-card__icon vz-option-card__icon--gold">
                      <FaCamera />
                    </div>
                    <div>
                      <h2>Upload Your Own Room</h2>
                      <p>
                        Use a photo of your actual wall, mark the 4 corners, and preview
                        wallpapers with true perspective mapping.
                      </p>
                    </div>
                  </div>

                  <ul className="vz-option-card__bullets">
                    <li>Supports JPG, JPEG, PNG &amp; WEBP photos</li>
                    <li>Works on straight or angled perspective walls</li>
                    <li>Private — stays in your browser, never uploaded</li>
                  </ul>

                  <button
                    type="button"
                    className={`vz-btn vz-btn--full ${
                      sourceMode === "upload" ? "vz-btn--gold" : "vz-btn--outline-dark"
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSourceMode("upload");
                    }}
                  >
                    Upload Your Room Photo <FaArrowRight />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Panel Below Option Cards */}
            {sourceMode === "samples" && (
              <div className="vz-expand-panel">
                <SampleRoomGrid
                  rooms={sampleRooms}
                  selectedRoomId={selectedSampleRoom?.id}
                  onSelectRoom={handleSelectSampleRoom}
                />
              </div>
            )}

            {sourceMode === "upload" && (
              <div className="vz-expand-panel">
                <RoomUploader
                  uploadedPhoto={uploadedPhoto}
                  onPhotoSelect={handlePhotoUpload}
                  onPhotoRemove={handlePhotoRemove}
                  onContinue={handleContinueFromUpload}
                />
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            STEP 2: MANUAL 4-CORNER WALL SELECTION
           ================================================================ */}
        {step === "select-wall" && activeRoomImage && (
          <div className="vz-stage-select">
            <div className="vz-toolbar">
              <button
                type="button"
                className="vz-btn vz-btn--outline-dark vz-btn--sm"
                onClick={() => {
                  setStep("choose");
                  setSourceMode(activeSourceType === "upload" ? "upload" : "samples");
                }}
              >
                <FaArrowLeft /> Back to Room
              </button>

              <div className="vz-toolbar__title">
                <FaVectorSquare />
                <span>Mark the 4 Corners of Your Wall</span>
              </div>

              <div className="vz-toolbar__right">
                <span className="vz-corner-counter">
                  Corners: <strong>{draftPoints.length} / 4</strong>
                </span>
              </div>
            </div>

            <div className="vz-select-layout">
              {/* Interactive Canvas */}
              <div className="vz-select-canvas-wrap">
                <RoomCanvas
                  roomImage={activeRoomImage}
                  walls={draftPoints.length === 4 ? [draftPoints] : []}
                  mode="select"
                  draftPoints={draftPoints}
                  onDraftPointsChange={setDraftPoints}
                  isQuadValid={quadValidation.valid}
                />

                {draftPoints.length === 4 && !quadValidation.valid && (
                  <div className="vz-alert vz-alert--error mt-3" role="alert">
                    <FaExclamationCircle />
                    <span>{quadValidation.error}</span>
                  </div>
                )}

                {draftPoints.length === 4 && quadValidation.valid && (
                  <div className="vz-alert vz-alert--success mt-3" role="status">
                    <FaCheck />
                    <span>
                      Wall outline looks great! Drag any numbered pin (1–4) to fine-tune, or
                      continue to apply wallpapers.
                    </span>
                  </div>
                )}
              </div>

              {/* Right Instruction & Action Sidebar */}
              <aside className="vz-select-panel">
                <h3>How to Select Your Wall</h3>
                <ol className="vz-step-guide">
                  <li>
                    <strong>Click or tap 4 corners</strong> around the wall you want to
                    wallpaper (top-left, top-right, bottom-right, bottom-left).
                  </li>
                  <li>
                    <strong>Drag any numbered marker</strong> to align edges tightly along
                    ceilings, baseboards, or angled corners.
                  </li>
                  <li>
                    <strong>Perspective supported:</strong> Angled walls automatically warp
                    the wallpaper pattern in 3D perspective.
                  </li>
                </ol>

                <div className="vz-select-actions">
                  <button
                    type="button"
                    className="vz-btn vz-btn--outline-dark vz-btn--sm"
                    onClick={handleUndoPoint}
                    disabled={draftPoints.length === 0}
                  >
                    <FaUndo /> Undo Point
                  </button>
                  <button
                    type="button"
                    className="vz-btn vz-btn--outline-dark vz-btn--sm"
                    onClick={handleResetSelection}
                    disabled={draftPoints.length === 0}
                  >
                    <FaTrashAlt /> Reset All
                  </button>
                </div>

                {draftPoints.length === 0 && (
                  <button
                    type="button"
                    className="vz-btn vz-btn--subtle vz-btn--full mt-2"
                    onClick={handleQuickFillWall}
                  >
                    <FaVectorSquare /> Place 4 Starter Pins to Drag
                  </button>
                )}

                {activeSourceType === "sample" && (
                  <button
                    type="button"
                    className="vz-btn vz-btn--subtle vz-btn--full mt-2"
                    onClick={handleRestoreSampleDefaultWall}
                  >
                    <FaSyncAlt /> Restore Pre-Mapped Room Wall
                  </button>
                )}

                <div className="vz-select-panel__footer">
                  <button
                    type="button"
                    className="vz-btn vz-btn--gold vz-btn--lg vz-btn--full"
                    disabled={!quadValidation.valid}
                    onClick={handleConfirmWallSelection}
                  >
                    Apply Wallpapers <FaArrowRight />
                  </button>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* ================================================================
            STEP 3: WALLPAPER APPLICATION, PATTERN CONTROLS & CATALOGUE
           ================================================================ */}
        {step === "style" && activeRoomImage && (
          <div className="vz-stage-style">
            {/* Top Preview Toolbar */}
            <div className="vz-toolbar vz-toolbar--studio">
              <div className="vz-toolbar__left">
                <button
                  type="button"
                  className="vz-btn vz-btn--outline-dark vz-btn--sm"
                  onClick={() => {
                    setStep("choose");
                    setSourceMode(activeSourceType === "upload" ? "upload" : "samples");
                  }}
                >
                  <FaArrowLeft /> Change Room
                </button>

                <button
                  type="button"
                  className="vz-btn vz-btn--outline-dark vz-btn--sm"
                  onClick={handleEnterWallEditor}
                >
                  <FaVectorSquare /> Adjust Wall
                </button>
              </div>

              {/* Before / After / Split Toggle */}
              <div className="vz-compare-switch" role="group" aria-label="Before and after comparison">
                <button
                  type="button"
                  className={compareMode === "after" ? "active" : ""}
                  onClick={() => setCompareMode("after")}
                >
                  <FaEye /> Styled
                </button>
                <button
                  type="button"
                  className={compareMode === "split" ? "active" : ""}
                  onClick={() => setCompareMode("split")}
                  disabled={!selectedWallpaper}
                >
                  <FaColumns /> Split Compare
                </button>
                <button
                  type="button"
                  className={compareMode === "before" ? "active" : ""}
                  onClick={() => setCompareMode("before")}
                >
                  <FaEyeSlash /> Original
                </button>
              </div>

              {/* Download Visualization */}
              <div className="vz-toolbar__right">
                <button
                  type="button"
                  className="vz-btn vz-btn--dark vz-btn--sm"
                  onClick={handleDownloadPreview}
                  disabled={isDownloading || !selectedWallpaper}
                >
                  {downloadSuccess ? (
                    <>
                      <FaCheck /> Saved PNG
                    </>
                  ) : (
                    <>
                      <FaDownload /> {isDownloading ? "Exporting..." : "Download Image"}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="vz-studio-layout">
              {/* Left Column: Live Canvas Preview + Pattern Controls */}
              <div className="vz-studio-main">
                <div className="vz-preview-card">
                  <RoomCanvas
                    ref={canvasRef}
                    roomImage={activeRoomImage}
                    walls={wallQuad.length === 4 ? [wallQuad] : []}
                    clipMasks={activeClipMasks}
                    wallpaper={selectedWallpaper}
                    tileScale={tileScale}
                    offsetX={offsetX}
                    offsetY={offsetY}
                    blendStrength={blendStrength}
                    fitMode={fitMode}
                    zoom={zoom}
                    mode="preview"
                    compareMode={compareMode}
                    splitPosition={splitPosition}
                    onSplitChange={setSplitPosition}
                  />

                  <div className="vz-preview-caption">
                    <span>
                      Room: <strong>{activeRoomName}</strong>
                    </span>
                    {compareMode === "split" && (
                      <span className="vz-preview-caption__hint">
                        Drag the gold divider left or right to compare before &amp; after
                      </span>
                    )}
                  </div>
                </div>

                {/* Pattern Size, Position & Lighting Controls */}
                <div className="vz-controls-card">
                  <div className="vz-controls-card__header">
                    <div className="vz-controls-card__title">
                      <FaSlidersH />
                      <h3>Pattern &amp; Realism Controls</h3>
                    </div>
                    <button
                      type="button"
                      className="vz-link-reset"
                      onClick={handleResetControls}
                    >
                      <FaSyncAlt /> Reset to Default
                    </button>
                  </div>

                  <div className="vz-compare-switch mb-3" role="group" aria-label="Wallpaper fit mode">
                    <button
                      type="button"
                      className={fitMode === "continuous" ? "active" : ""}
                      onClick={() => setFitMode("continuous")}
                    >
                      One Continuous Image
                    </button>
                    <button
                      type="button"
                      className={fitMode === "repeat" ? "active" : ""}
                      onClick={() => setFitMode("repeat")}
                    >
                      Repeating Pattern
                    </button>
                  </div>

                  <div className="vz-sliders-grid">
                    {fitMode === "continuous" ? (
                    <div className="vz-slider-group">
                      <div className="vz-slider-label">
                        <label htmlFor="vz-zoom-range">Zoom</label>
                        <span>{Math.round(zoom * 100)}%</span>
                      </div>
                      <div className="vz-slider-row">
                        <button
                          type="button"
                          className="vz-nudge-btn"
                          onClick={() => setZoom((v) => Math.max(1, Number((v - 0.1).toFixed(2))))}
                          aria-label="Zoom out"
                        >
                          −
                        </button>
                        <input
                          id="vz-zoom-range"
                          type="range"
                          min="1"
                          max="3"
                          step="0.05"
                          value={zoom}
                          onChange={(e) => setZoom(parseFloat(e.target.value))}
                        />
                        <button
                          type="button"
                          className="vz-nudge-btn"
                          onClick={() => setZoom((v) => Math.min(3, Number((v + 0.1).toFixed(2))))}
                          aria-label="Zoom in"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    ) : (
                    <div className="vz-slider-group">
                      <div className="vz-slider-label">
                        <label htmlFor="vz-scale-range">Pattern Size</label>
                        <span>{Math.round(tileScale * 100)}%</span>
                      </div>
                      <div className="vz-slider-row">
                        <button
                          type="button"
                          className="vz-nudge-btn"
                          onClick={() =>
                            setTileScale((v) => Math.max(0.06, Number((v - 0.02).toFixed(2))))
                          }
                          aria-label="Reduce pattern size"
                        >
                          −
                        </button>
                        <input
                          id="vz-scale-range"
                          type="range"
                          min="0.06"
                          max="0.55"
                          step="0.01"
                          value={tileScale}
                          onChange={(e) => setTileScale(parseFloat(e.target.value))}
                        />
                        <button
                          type="button"
                          className="vz-nudge-btn"
                          onClick={() =>
                            setTileScale((v) => Math.min(0.55, Number((v + 0.02).toFixed(2))))
                          }
                          aria-label="Increase pattern size"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    )}

                    {/* Horizontal Pattern Position */}
                    <div className="vz-slider-group">
                      <div className="vz-slider-label">
                        <label htmlFor="vz-offset-x">Horizontal Shift</label>
                        <span>{Math.round(offsetX * 100)}%</span>
                      </div>
                      <input
                        id="vz-offset-x"
                        type="range"
                        min="-0.5"
                        max="0.5"
                        step="0.02"
                        value={offsetX}
                        onChange={(e) => setOffsetX(parseFloat(e.target.value))}
                      />
                    </div>

                    {/* Vertical Pattern Position */}
                    <div className="vz-slider-group">
                      <div className="vz-slider-label">
                        <label htmlFor="vz-offset-y">Vertical Shift</label>
                        <span>{Math.round(offsetY * 100)}%</span>
                      </div>
                      <input
                        id="vz-offset-y"
                        type="range"
                        min="-0.5"
                        max="0.5"
                        step="0.02"
                        value={offsetY}
                        onChange={(e) => setOffsetY(parseFloat(e.target.value))}
                      />
                    </div>

                    {/* Room Lighting & Shadow Realism */}
                    <div className="vz-slider-group">
                      <div className="vz-slider-label">
                        <label htmlFor="vz-blend">Room Shadow Blend</label>
                        <span>{Math.round(blendStrength * 100)}%</span>
                      </div>
                      <input
                        id="vz-blend"
                        type="range"
                        min="0.5"
                        max="1"
                        step="0.02"
                        value={blendStrength}
                        onChange={(e) => setBlendStrength(parseFloat(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Selected Product Card + Full Catalogue Picker */}
              <aside className="vz-studio-sidebar">
                {/* Connected Catalogue Product Card */}
                {selectedWallpaper ? (
                  <div className="vz-product-box">
                    <div className="vz-product-box__top">
                      <img
                        src={selectedWallpaper.primary_image}
                        alt={selectedWallpaper.name}
                        className="vz-product-box__img"
                      />
                      <div className="vz-product-box__meta">
                        <span className="vz-product-box__cat">
                          {selectedWallpaper.category?.name || "Wallpaper Collection"}
                        </span>
                        <h4>{selectedWallpaper.name}</h4>
                        <div className="vz-product-box__price">
                          KSh {Number(selectedWallpaper.price).toLocaleString()}
                          <small> / roll</small>
                        </div>
                        <span className="vz-product-box__spec">
                          Roll: {selectedWallpaper.roll_width || 0.53}m ×{" "}
                          {selectedWallpaper.roll_length || 10.05}m (~
                          {selectedWallpaper.coverage_area || 5.33} m²)
                        </span>
                      </div>
                    </div>

                    <div className="vz-product-box__actions">
                      <button
                        type="button"
                        className="vz-btn vz-btn--gold vz-btn--full"
                        onClick={handleAddToCart}
                      >
                        {addedToCartToast ? (
                          <>
                            <FaCheck /> Added to Cart
                          </>
                        ) : (
                          <>
                            <FaShoppingCart /> Add to Cart
                          </>
                        )}
                      </button>

                      <div className="vz-product-box__sub-actions">
                        <Link
                          to={`/calculator?product=${encodeURIComponent(
                            selectedWallpaper.slug
                          )}`}
                          className="vz-btn vz-btn--dark vz-btn--sm"
                        >
                          <FaCalculator /> Get Quotation
                        </Link>
                        <Link
                          to={`/product/${selectedWallpaper.slug}`}
                          className="vz-btn vz-btn--outline-dark vz-btn--sm"
                        >
                          Details <FaExternalLinkAlt />
                        </Link>
                      </div>

                      {addedToCartToast && (
                        <div className="vz-cart-added-link">
                          Added 1 roll to your cart.{" "}
                          <Link to="/cart">View Cart &amp; Checkout →</Link>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="vz-product-box vz-product-box--empty">
                    <p>Select any wallpaper below to preview it on your wall.</p>
                  </div>
                )}

                {/* Live Wallpaper Catalogue Browser */}
                <div className="vz-catalogue-panel">
                  <div className="vz-catalogue-panel__head">
                    <h3>Choose a Wallpaper</h3>
                    <span>{wallpapers.length} designs</span>
                  </div>

                  <WallpaperPicker
                    wallpapers={wallpapers}
                    loading={loadingCatalogue}
                    selectedWallpaper={selectedWallpaper}
                    onSelectWallpaper={(wp) => {
                      setSelectedWallpaper(wp);
                      if (compareMode === "before") setCompareMode("after");
                    }}
                    savedCompareList={savedCompareList}
                    onToggleCompare={handleToggleCompare}
                  />
                </div>
              </aside>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
