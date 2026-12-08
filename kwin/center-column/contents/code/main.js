// 3-column x 2-row tiling grid on Meta+Shift+arrows (mirrors Meta+arrow quick tiling).
// Left/Right: snap to / step between thirds; past the screen edge -> adjacent monitor.
// Up/Down: untiled -> center column full height; full -> top/bottom half; opposite half -> full.
const TOL = 48;
const near = (a, b) => Math.abs(a - b) < TOL;

function areaFor(w, output) {
    return output ? workspace.clientArea(KWin.MaximizeArea, output, workspace.currentDesktop)
                  : workspace.clientArea(KWin.MaximizeArea, w);
}

// Derive current grid cell from geometry: {col: 0..2, row: "full"|"top"|"bottom"} or null.
function cellOf(w, area) {
    const g = w.frameGeometry, cw = area.width / 3, hh = area.height / 2;
    let col = -1;
    for (let c = 0; c < 3; c++)
        if (near(g.x, area.x + c * cw) && near(g.width, cw)) col = c;
    if (col < 0) return null;
    let row = null;
    if (near(g.y, area.y) && near(g.height, area.height)) row = "full";
    else if (near(g.y, area.y) && near(g.height, hh)) row = "top";
    else if (near(g.y, area.y + hh) && near(g.height, hh)) row = "bottom";
    return row ? { col: col, row: row } : null;
}

function place(w, area, col, row) {
    try { if (w.tile) w.tile = null; } catch (e) {}
    w.setMaximize(false, false);
    const x0 = area.x + Math.round(col * area.width / 3);
    const x1 = area.x + Math.round((col + 1) * area.width / 3);
    const hh = Math.round(area.height / 2);
    const y = row === "bottom" ? area.y + hh : area.y;
    const h = row === "full" ? area.height : (row === "top" ? hh : area.height - hh);
    w.frameGeometry = { x: x0, y: y, width: x1 - x0, height: h };
}

function activeTileable() {
    const w = workspace.activeWindow;
    return (w && w.normalWindow && w.moveable && w.resizeable) ? w : null;
}

// Neighbouring screen in direction dir (-1 left, +1 right), by x position.
function adjacentOutput(w, dir) {
    const cur = w.output.geometry;
    let best = null;
    for (const o of workspace.screens) {
        const g = o.geometry;
        if (dir < 0 ? g.x < cur.x : g.x > cur.x)
            if (!best || (dir < 0 ? g.x > best.geometry.x : g.x < best.geometry.x)) best = o;
    }
    return best;
}

function horizontal(dir) {
    const w = activeTileable(); if (!w) return;
    const area = areaFor(w);
    const cell = cellOf(w, area);
    if (!cell) return place(w, area, dir < 0 ? 0 : 2, "full");
    const col = cell.col + dir;
    if (col >= 0 && col <= 2) return place(w, area, col, cell.row);
    const out = adjacentOutput(w, dir);
    if (!out) return;
    workspace.sendClientToScreen(w, out);
    place(w, areaFor(w, out), dir < 0 ? 2 : 0, cell.row);
}

function vertical(dir) {           // -1 up, +1 down
    const w = activeTileable(); if (!w) return;
    const area = areaFor(w);
    const cell = cellOf(w, area);
    if (!cell) return place(w, area, 1, "full");
    const toward = dir < 0 ? "top" : "bottom";
    const row = cell.row === "full" ? toward : (cell.row === toward ? toward : "full");
    place(w, area, cell.col, row);
}

registerShortcut("Center Column", "Grid Tile Up (center column / top half)", "Meta+Shift+Up", () => vertical(-1));
registerShortcut("Grid Tile Down", "Grid Tile Down (center column / bottom half)", "Meta+Shift+Down", () => vertical(1));
registerShortcut("Grid Tile Left", "Grid Tile Left (thirds, wraps to screen)", "Meta+Shift+Left", () => horizontal(-1));
registerShortcut("Grid Tile Right", "Grid Tile Right (thirds, wraps to screen)", "Meta+Shift+Right", () => horizontal(1));
