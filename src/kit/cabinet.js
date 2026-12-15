// Arcade cabinet side panels for wide screens (iPad, computer). The play area
// stays the same size on every device; the space left and right of it gets
// two panels, drawn in the same pixel size as the game.
//   mountCabinet(game, { draw(ctx, side, w, h, data), minWidth })
//   -> { update(data) }   (call update when score / lives / level change)
// Panels only appear when a strip is at least `minWidth` game pixels wide.
export function mountCabinet(game, { draw, minWidth = 24 }) {
  const mk = (side) => {
    const c = document.createElement('canvas');
    c.className = 'cabinet';
    c.dataset.side = side;
    Object.assign(c.style, {
      position: 'fixed',
      imageRendering: 'pixelated',
      pointerEvents: 'none',
      zIndex: '1',
      display: 'none',
    });
    document.body.appendChild(c);
    return c;
  };
  const panels = { left: mk('left'), right: mk('right') };
  const data = {};
  const H = game.scale.gameSize.height;

  function redraw() {
    for (const [side, c] of Object.entries(panels)) {
      if (c.style.display === 'none') continue;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, c.width, c.height);
      draw(g, side, c.width, c.height, data);
    }
  }

  function place() {
    const r = game.canvas.getBoundingClientRect();
    if (!r.height) return;
    const scale = r.height / H; // CSS pixels per game pixel
    const spaces = { left: r.left, right: window.innerWidth - r.right };
    for (const [side, c] of Object.entries(panels)) {
      const w = Math.floor(spaces[side] / scale);
      if (w < minWidth) {
        c.style.display = 'none';
        continue;
      }
      c.width = w;
      c.height = H;
      Object.assign(c.style, {
        display: 'block',
        width: `${w * scale}px`,
        height: `${r.height}px`,
        top: `${r.top}px`,
        left: side === 'left' ? `${r.left - w * scale}px` : `${r.right}px`,
      });
    }
    redraw();
  }

  game.scale.on('resize', () => requestAnimationFrame(place));
  window.addEventListener('resize', () => requestAnimationFrame(place));
  requestAnimationFrame(place);
  return {
    update(d) {
      Object.assign(data, d);
      redraw();
    },
    refresh: place,
  };
}
