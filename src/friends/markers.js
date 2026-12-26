import { Vector3 } from 'three';

export const markerIcons = `<svg viewBox="-12 -12 24 24" aria-hidden="true">
      <path fill="#171327" stroke="currentColor" stroke-width="1.5" d="M0 -10 7 0 0 10 -7 0Z"/>
      <path fill="currentColor" d="M0 -5 3 0 0 5 -3 0Z"/>
    </svg>
    <svg viewBox="-12 -12 24 24" aria-hidden="true">
      <path fill="currentColor" stroke="#24172b" stroke-width="1.5" stroke-linejoin="round" d="M11 0 -8 -8 -4 0 -8 8Z"/>
    </svg>`;

const write = (el, str) => { if (el.textContent !== str) el.textContent = str; };
const hide = (el, hidden) => { if (el.hidden !== hidden) el.hidden = hidden; };

// Keep labels within the viewport without asking the browser to measure
// three moving nodes on every frame. The width bound matches .legend.
function project(marker, view, camera, bounds) {
  const { w, h, em, halfWidth, bottom, top, topAt, side, insetX = 0 } = bounds;
  const { body, meters } = marker;
  view.copy(body.position);
  view.y += marker.downed ? 1.9 : 2.23;
  view.applyMatrix4(camera.matrixWorldInverse);
  const projection = camera.projectionMatrix.elements;
  const depth = -view.z;
  // In third person a wizard alongside your own can still be well in
  // front of the camera, even at arm's length.
  const range = Math.max(meters, depth);
  if (range <= 1.8) return false;
  let x = view.x * w * projection[0], y = -view.y * h * projection[5];
  const limitX = Math.max(1, w - em - insetX);
  // Behind the camera, point to the nearer turn without flipping at the seam.
  if (Math.abs(view.x) > .04 * Math.abs(depth)) marker.side = Math.sign(view.x);
  if (depth <= 0) {
    x = marker.side * Math.max(Math.abs(x), -depth * w, 1);
    y *= Math.max(0, 1 + depth / Math.max(.01, Math.abs(view.x)));
  }
  const limitY = top != null && y < 0 ? Math.max(1, -top) : bottom;
  const edge = Math.max(Math.abs(x) / limitX, Math.abs(y) / limitY);
  let outside = depth < edge;
  const scale = Math.max(depth, edge);
  x /= scale;
  y /= scale;
  if (!Number.isFinite(x + y)) return false;
  // Let the caption slide in at the edges without turning a visible
  // friend's diamond into an off-screen arrow.
  const room = w - halfWidth - 3 - insetX;
  marker.textAt = Math.max(-room, Math.min(room, x));
  // A party list can push the label down even when the wizard is in view.
  // Keep the diamond there. Only real side arrows get inline captions.
  const inline = bounds.inlineEdges && outside && Math.abs(x) >= limitX - 1 ? Math.sign(x) : 0;
  const inset = inline ? -inline * em : Math.round(marker.textAt - x);
  if (marker.inset !== inset) {
    marker.inset = inset;
    marker.legend.style.left = inset + 'px';
  }
  if (bounds.inlineEdges && marker.inline !== inline) {
    marker.inline = inline;
    marker.legend.style.transform = inline < 0 ? 'translateY(50%)' : inline > 0 ? 'translate(-100%,50%)' : '';
    marker.legend.style.bottom = inline ? '0' : '';
  }
  marker.top = topAt ? topAt(marker.textAt) : top;
  // Allow the touch HUD to reserve both lower corners for thumb controls.
  if (side != null && outside && Math.abs(x) > limitX - 1) y = Math.min(y, side);
  y = Math.min(y, bottom);
  if (y < marker.top) {
    y = marker.top;
    if (!bounds.inlineEdges) outside = true;
  }
  const { diamond, arrow, distance } = marker;
  if (marker.atEdge !== outside) {
    marker.atEdge = outside;
    diamond.style.display = outside ? 'none' : '';
    arrow.style.display = outside ? '' : 'none';
  }
  if (outside) arrow.style.transform = 'rotate(' + Math.atan2(y, x) + 'rad)';
  const caption = marker.downed || outside || meters >= 20 ? Math.round(meters) + ' m' : '';
  write(distance, caption);
  hide(distance, !caption);

  // Fade near the reticle, where even a small diamond can hide the impact.
  const centre = outside || marker.downed ? 0 : Math.max(0, 1 - Math.hypot(x / (h * .4), y / (h * .32)));
  marker.x = x;
  marker.y = Math.max(marker.top, y - h * .12 * centre);
  const opacity = (Math.min(1, (range - 1.8) / 1.4) * (1 - .82 * centre)).toFixed(2);
  if (marker.pin.style.opacity !== opacity) marker.pin.style.opacity = opacity;
  return true;
}

// Project the interpolated models after the camera moves. Each mode supplies
// its own HUD margins. Layout reads are confined to viewport or HUD changes.
export function createMarkerRenderer(markers, camera, measure) {
  const view = new Vector3(), visible = [], placed = [];
  let bounds, lastTouch, lastVariant;
  return function draw(touch, variant) {
    if (touch == null) { bounds = null; return; }
    const w = window.innerWidth * .5, h = window.innerHeight * .5;
    if (!bounds || w !== bounds.w || h !== bounds.h || touch !== lastTouch || variant !== lastVariant) {
      bounds = measure(w, h, touch, variant);
      lastTouch = touch;
      lastVariant = variant;
    }
    const { halfWidth, bottom, gap } = bounds;
    visible.length = placed.length = 0;
    for (const marker of markers) {
      const { body, meters, pin } = marker;
      if (!marker.listed || !body?.position || body.visible === false || !Number.isFinite(meters) ||
          !project(marker, view, camera, bounds)) {
        hide(pin, true);
        continue;
      }
      hide(pin, false);
      visible.push(marker);
    }
    // A distant arrow can slide along the edge. Keep overhead pins anchored
    // to their wizards first, with stable seat order for ties.
    if (bounds.inlineEdges && visible.length > 1) visible.sort((a,b) => a.atEdge - b.atEdge);
    for (const marker of visible) {
      // Stable seat order avoids swapping labels when friends stand in a
      // line. Only displace overlapping labels, preferring space overhead.
      const at = marker.y;
      let offset = Infinity;
      for (let step = 0; step <= placed.length * 2; step++) {
        const y = step === 0 ? at : placed[(step - 1) >> 1].y + (step % 2 ? -gap : gap);
        const change = Math.abs(y - at);
        if (y < marker.top || y > bottom || change >= offset) continue;
        let free = true;
        for (const other of placed) {
          if (Math.abs(marker.textAt - other.textAt) < halfWidth * 2 && Math.abs(y - other.y) < gap - .01) { free = false; break; }
        }
        if (free) { marker.y = y; offset = change; if (!change) break; }
      }
      placed.push(marker);
      if (bounds.top != null && placed.length === 3 && offset === Infinity) {
        // Three names fit on a short phone, but only if the first two can
        // also move. Reflow the stack in screen order, clear of both bars.
        placed.sort((a, b) => a.y - b.y);
        const start = Math.max(placed[0].top, placed[1].top, placed[2].top, Math.min(bottom - 2 * gap, placed[1].y - gap));
        placed.forEach((item, i) => { item.y = start + i * gap; });
      }
    }
    for (const marker of placed) {
      marker.pin.style.transform = 'translate3d(' + Math.round(w + marker.x) + 'px,' + Math.round(h + marker.y) + 'px,0)';
    }
  };
}
