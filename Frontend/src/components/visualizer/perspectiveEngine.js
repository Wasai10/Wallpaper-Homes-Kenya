/**
 * Perspective Wallpaper Rendering & Wall Geometry Engine
 * Pure HTML5 Canvas projective texture mapping (no third-party dependencies).
 *
 * Maps a seamlessly tiled wallpaper texture onto any convex 4-corner wall
 * quadrilateral using exact 3x3 homography (Heckbert closed-form) + subdivided
 * triangle mesh rendering so angled walls exhibit realistic 3D foreshortening.
 */

const MESH_DIVISIONS = 16; // 16x16 grid = 512 triangles (smooth perspective, fast on mobile)
const MAX_TEXTURE_DIM = 1400; // Caps offscreen tile buffer for crispness & low RAM usage

/**
 * Compute exact 3x3 projective homography mapping the unit square:
 *   (0,0) -> p0 (Top-Left)
 *   (1,0) -> p1 (Top-Right)
 *   (1,1) -> p2 (Bottom-Right)
 *   (0,1) -> p3 (Bottom-Left)
 */
export function computeUnitSquareHomography(pts) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = pts;

  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;

  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;

  const det = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(det) < 1e-8) {
    // Degenerate or pure parallelogram -> affine fallback
    return {
      a: x1 - x0,
      b: x3 - x0,
      c: x0,
      d: y1 - y0,
      e: y3 - y0,
      f: y0,
      g: 0,
      h: 0,
    };
  }

  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;

  return {
    a: x1 - x0 + g * x1,
    b: x3 - x0 + h * x3,
    c: x0,
    d: y1 - y0 + g * y1,
    e: y3 - y0 + h * y3,
    f: y0,
    g,
    h,
  };
}

/**
 * Project a normalized wall-plane coordinate (u, v) in [0,1]^2 to canvas pixels.
 */
export function projectPoint(H, u, v) {
  const w = H.g * u + H.h * v + 1;
  if (Math.abs(w) < 1e-8) return [H.c, H.f];
  return [(H.a * u + H.b * v + H.c) / w, (H.d * u + H.e * v + H.f) / w];
}

/**
 * Order 4 arbitrary corner points clockwise starting from Top-Left: [TL, TR, BR, BL].
 */
export function orderQuadClockwise(points) {
  if (!points || points.length !== 4) return points;
  const cx = points.reduce((s, p) => s + p[0], 0) / 4;
  const cy = points.reduce((s, p) => s + p[1], 0) / 4;

  // Sort by angle around centroid (screen coords: +x right, +y down => ascending atan2 is clockwise)
  const sorted = [...points].sort(
    (a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)
  );

  // Rotate array so the top-left-most corner (smallest x + y) is index 0
  let tlIdx = 0;
  let minSum = Infinity;
  sorted.forEach((p, i) => {
    const sum = p[0] + p[1];
    if (sum < minSum) {
      minSum = sum;
      tlIdx = i;
    }
  });

  return [
    sorted[tlIdx],
    sorted[(tlIdx + 1) % 4],
    sorted[(tlIdx + 2) % 4],
    sorted[(tlIdx + 3) % 4],
  ];
}

/**
 * Check if two segments (p1-p2) and (p3-p4) properly intersect.
 */
function segmentsIntersect(p1, p2, p3, p4) {
  const ccw = (a, b, c) => (c[1] - a[1]) * (b[0] - a[0]) > (b[1] - a[1]) * (c[0] - a[0]);
  return (
    ccw(p1, p3, p4) !== ccw(p2, p3, p4) && ccw(p1, p2, p3) !== ccw(p1, p2, p4)
  );
}

/**
 * Validate 4 normalized wall corners for convexity, non-self-intersection, and minimum area.
 */
export function validateQuad(points) {
  if (!Array.isArray(points) || points.length < 4) {
    return {
      valid: false,
      error: `Select all 4 corners of the wall (${points?.length || 0} of 4 placed).`,
    };
  }

  // Check duplicate/too-close points
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      const dist = Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
      if (dist < 0.025) {
        return {
          valid: false,
          error: "Two corner markers are too close together. Drag them further apart.",
        };
      }
    }
  }

  // Check self-intersection (bowtie shape)
  if (
    segmentsIntersect(points[0], points[1], points[2], points[3]) ||
    segmentsIntersect(points[1], points[2], points[3], points[0])
  ) {
    return {
      valid: false,
      error: "The wall outline crosses itself. Place or drag the 4 corners around the wall in order (e.g. Top-Left → Top-Right → Bottom-Right → Bottom-Left).",
    };
  }

  // Check convexity via cross products
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = points[i];
    const b = points[(i + 1) % 4];
    const c = points[(i + 2) % 4];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(cross) < 1e-6) {
      return {
        valid: false,
        error: "Three corners are lined up in a straight line. Adjust one corner to form a 4-sided wall shape.",
      };
    }
    const curSign = cross > 0 ? 1 : -1;
    if (sign === 0) sign = curSign;
    else if (sign !== curSign) {
      return {
        valid: false,
        error: "Wall shape is bent inward (concave). Drag corners outward so all 4 corners form an open wall shape.",
      };
    }
  }

  // Shoelace area (normalized 0..1)
  let area = 0;
  for (let i = 0; i < 4; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % 4];
    area += x1 * y2 - x2 * y1;
  }
  area = Math.abs(area) / 2;

  if (area < 0.015) {
    return {
      valid: false,
      error: "Selected wall area is too small. Place markers across the full wall.",
    };
  }

  return {
    valid: true,
    area,
    ordered: orderQuadClockwise(points),
  };
}

/**
 * Draw a single affine-mapped textured triangle with tiny outward expansion
 * to eliminate hairline anti-aliasing seams between adjacent mesh triangles.
 */
function drawTexturedTriangle(
  ctx,
  img,
  sx0,
  sy0,
  sx1,
  sy1,
  sx2,
  sy2,
  dx0,
  dy0,
  dx1,
  dy1,
  dx2,
  dy2
) {
  const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
  if (Math.abs(denom) < 1e-6) return;

  const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
  const m12 = (sy1 * dy2 + sy0 * (dy1 - dy2) - sy2 * dy1 + (sy2 - sy1) * dy0) / denom;
  const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
  const m22 = -(sx1 * dy2 + sx0 * (dy1 - dy2) - sx2 * dy1 + (sx2 - sx1) * dy0) / denom;
  const dx =
    (sx0 * (sy2 * dx1 - sy1 * dx2) +
      sy0 * (sx1 * dx2 - sx2 * dx1) +
      (sx2 * sy1 - sx1 * sy2) * dx0) /
    denom;
  const dy =
    (sx0 * (sy2 * dy1 - sy1 * dy2) +
      sy0 * (sx1 * dy2 - sx2 * dy1) +
      (sx2 * sy1 - sx1 * sy2) * dy0) /
    denom;

  // Slightly expand clip triangle around its centroid by ~0.75px to prevent subpixel cracks
  const cx = (dx0 + dx1 + dx2) / 3;
  const cy = (dy0 + dy1 + dy2) / 3;
  const expand = (x, y) => {
    const vx = x - cx;
    const vy = y - cy;
    const len = Math.hypot(vx, vy) || 1;
    return [x + (vx / len) * 0.75, y + (vy / len) * 0.75];
  };

  const [ex0, ey0] = expand(dx0, dy0);
  const [ex1, ey1] = expand(dx1, dy1);
  const [ex2, ey2] = expand(dx2, dy2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(ex0, ey0);
  ctx.lineTo(ex1, ey1);
  ctx.lineTo(ex2, ey2);
  ctx.closePath();
  ctx.clip();
  ctx.setTransform(m11, m12, m21, m22, dx, dy);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/**
 * Create an offscreen tiled wallpaper surface scaled to match the wall's aspect ratio.
 */
function buildTiledWallTexture(wpImg, wallW, wallH, tileScale, offsetX = 0, offsetY = 0) {
  const maxDim = Math.max(wallW, wallH, 1);
  const scaleDown = maxDim > MAX_TEXTURE_DIM ? MAX_TEXTURE_DIM / maxDim : 1;
  const texW = Math.max(64, Math.round(wallW * scaleDown));
  const texH = Math.max(64, Math.round(wallH * scaleDown));

  const texCanvas = document.createElement("canvas");
  texCanvas.width = texW;
  texCanvas.height = texH;
  const tCtx = texCanvas.getContext("2d");

  const wpAspect = (wpImg.naturalHeight || 1) / (wpImg.naturalWidth || 1);
  const tileW = Math.max(16, texW * tileScale);
  const tileH = Math.max(16, tileW * wpAspect);

  // Tile offscreen stamp
  const tileStamp = document.createElement("canvas");
  tileStamp.width = Math.max(1, Math.round(tileW));
  tileStamp.height = Math.max(1, Math.round(tileH));
  tileStamp.getContext("2d").drawImage(wpImg, 0, 0, tileStamp.width, tileStamp.height);

  const pattern = tCtx.createPattern(tileStamp, "repeat");
  if (pattern) {
    const shiftX = ((offsetX * tileW) % tileW + tileW) % tileW;
    const shiftY = ((offsetY * tileH) % tileH + tileH) % tileH;
    tCtx.save();
    tCtx.translate(shiftX, shiftY);
    tCtx.fillStyle = pattern;
    tCtx.fillRect(-tileW, -tileH, texW + tileW * 2, texH + tileH * 2);
    tCtx.restore();
  }

  return texCanvas;
}

/**
 * Create a single continuous wallpaper surface: the panel image is scaled to COVER
 * the whole wall (like object-fit: cover) with optional zoom and pan — no repeats,
 * no tile seams, one whole image across the wall.
 */
function buildContinuousWallTexture(wpImg, wallW, wallH, zoom = 1, offsetX = 0, offsetY = 0) {
  const maxDim = Math.max(wallW, wallH, 1);
  const scaleDown = maxDim > MAX_TEXTURE_DIM ? MAX_TEXTURE_DIM / maxDim : 1;
  const texW = Math.max(64, Math.round(wallW * scaleDown));
  const texH = Math.max(64, Math.round(wallH * scaleDown));

  const texCanvas = document.createElement("canvas");
  texCanvas.width = texW;
  texCanvas.height = texH;
  const tCtx = texCanvas.getContext("2d");
  tCtx.imageSmoothingEnabled = true;
  tCtx.imageSmoothingQuality = "high";

  const iw = wpImg.naturalWidth || 1;
  const ih = wpImg.naturalHeight || 1;
  const coverScale = Math.max(texW / iw, texH / ih) * Math.max(1, zoom);
  const drawW = iw * coverScale;
  const drawH = ih * coverScale;

  // Pan within the overflow area: offset -0.5..0.5 maps across the full available range
  const overflowX = drawW - texW;
  const overflowY = drawH - texH;
  const dx = -overflowX / 2 - offsetX * overflowX;
  const dy = -overflowY / 2 - offsetY * overflowY;

  tCtx.drawImage(wpImg, dx, dy, drawW, drawH);
  return texCanvas;
}

/**
 * Render a room photo with perspective-warped wallpaper applied onto one or more walls.
 *
 * @param {HTMLCanvasElement} targetCanvas
 * @param {HTMLImageElement} roomImg
 * @param {HTMLImageElement|null} wpImg
 * @param {Object} config
 * @param {Array<Array<[number, number]>>} config.walls - Array of 4-corner quads (normalized 0..1)
 * @param {Array<Array<[number, number]>>} [config.clipMasks] - Optional detailed foreground cutout polygons (normalized 0..1)
 * @param {number} config.tileScale - Pattern scale (0.05..0.55)
 * @param {number} [config.offsetX=0] - Pattern horizontal shift (-0.5..0.5)
 * @param {number} [config.offsetY=0] - Pattern vertical shift (-0.5..0.5)
 * @param {number} [config.blendStrength=0.86] - Room shadow/lighting multiply opacity (0.5..1.0)
 * @param {boolean} [config.showOriginal=false] - If true, renders only the original room
 */
export function renderRoomWithWallpaper(targetCanvas, roomImg, wpImg, config) {
  const {
    walls = [],
    clipMasks = null,
    tileScale = 0.2,
    offsetX = 0,
    offsetY = 0,
    blendStrength = 0.86,
    showOriginal = false,
    fitMode = "continuous", // "continuous" (one whole image) | "repeat" (tiled pattern)
    zoom = 1,
  } = config;

  const ctx = targetCanvas.getContext("2d");
  const W = roomImg.naturalWidth;
  const H = roomImg.naturalHeight;

  if (targetCanvas.width !== W || targetCanvas.height !== H) {
    targetCanvas.width = W;
    targetCanvas.height = H;
  }

  // 1. Always draw the crisp original room photograph first
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(roomImg, 0, 0, W, H);

  if (showOriginal || !wpImg || !walls || walls.length === 0) {
    return;
  }

  // 2. Render each wall quad with exact projective perspective warping
  walls.forEach((rawQuad, wallIndex) => {
    if (!rawQuad || rawQuad.length < 4) return;
    const orderedQuad = orderQuadClockwise(rawQuad.slice(0, 4));
    const pixelQuad = orderedQuad.map(([x, y]) => [x * W, y * H]);

    const topLen = Math.hypot(
      pixelQuad[1][0] - pixelQuad[0][0],
      pixelQuad[1][1] - pixelQuad[0][1]
    );
    const bottomLen = Math.hypot(
      pixelQuad[2][0] - pixelQuad[3][0],
      pixelQuad[2][1] - pixelQuad[3][1]
    );
    const leftLen = Math.hypot(
      pixelQuad[3][0] - pixelQuad[0][0],
      pixelQuad[3][1] - pixelQuad[0][1]
    );
    const rightLen = Math.hypot(
      pixelQuad[2][0] - pixelQuad[1][0],
      pixelQuad[2][1] - pixelQuad[1][1]
    );

    const wallW = Math.max(topLen, bottomLen, 64);
    const wallH = Math.max(leftLen, rightLen, 64);

    // Prepare seamlessly tiled texture in wall-plane coordinates
    const texCanvas =
      fitMode === "continuous"
        ? buildContinuousWallTexture(wpImg, wallW, wallH, zoom, offsetX, offsetY)
        : buildTiledWallTexture(wpImg, wallW, wallH, tileScale, offsetX, offsetY);
    const homography = computeUnitSquareHomography(pixelQuad);

    // Draw perspective-mapped wallpaper onto an isolated offscreen layer
    const warpLayer = document.createElement("canvas");
    warpLayer.width = W;
    warpLayer.height = H;
    const wCtx = warpLayer.getContext("2d");

    const N = MESH_DIVISIONS;
    const tw = texCanvas.width;
    const th = texCanvas.height;

    for (let j = 0; j < N; j++) {
      const v0 = j / N;
      const v1 = (j + 1) / N;
      const sv0 = v0 * th;
      const sv1 = v1 * th;

      for (let i = 0; i < N; i++) {
        const u0 = i / N;
        const u1 = (i + 1) / N;
        const su0 = u0 * tw;
        const su1 = u1 * tw;

        const [dx00, dy00] = projectPoint(homography, u0, v0);
        const [dx10, dy10] = projectPoint(homography, u1, v0);
        const [dx11, dy11] = projectPoint(homography, u1, v1);
        const [dx01, dy01] = projectPoint(homography, u0, v1);

        // Upper-right triangle
        drawTexturedTriangle(
          wCtx,
          texCanvas,
          su0,
          sv0,
          su1,
          sv0,
          su1,
          sv1,
          dx00,
          dy00,
          dx10,
          dy10,
          dx11,
          dy11
        );
        // Lower-left triangle
        drawTexturedTriangle(
          wCtx,
          texCanvas,
          su0,
          sv0,
          su1,
          sv1,
          su0,
          sv1,
          dx00,
          dy00,
          dx11,
          dy11,
          dx01,
          dy01
        );
      }
    }

    // 3. Clip to detailed furniture-aware mask (if provided for sample room) or the wall quad
    const clipPoly =
      clipMasks && clipMasks[wallIndex] && clipMasks[wallIndex].length >= 3
        ? clipMasks[wallIndex].map(([x, y]) => [x * W, y * H])
        : pixelQuad;

    ctx.save();
    ctx.beginPath();
    clipPoly.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.clip();

    // Paint the perspective-warped wallpaper onto the clipped wall region
    ctx.drawImage(warpLayer, 0, 0);

    // 4. Composite room shadows, sunlight, and surface texture naturally onto the wallpaper
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = blendStrength;
    ctx.drawImage(roomImg, 0, 0, W, H);

    // Subtle soft-light pass preserves warm highlights without washing out pattern richness
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.16;
    ctx.drawImage(roomImg, 0, 0, W, H);

    ctx.restore();
  });
}

/**
 * Future AI Wall Detection Adapter Hook.
 * Designed so automatic segmentation (e.g., SAM or backend AI service) can plug in
 * without redesigning the Visualizer UI or rendering pipeline.
 */
export async function detectWallCornersAuto(/* imageElement */) {
  return {
    supported: false,
    provider: "manual",
    corners: null,
    message: "Manual 4-corner wall selection is active.",
  };
}
