// jsui: the setlist view. stage_click.js sends 'setlist <json>'.
// Concert mode: cover flow, the current song big in the middle with the 2 previous and 2 next songs on the sides,
// and a SONG n / total counter with a progress bar above. A click on a card launches that song.
// FIRST SONG and the arrows send 'firstsong' / 'browse -1|1': they move the view (center) without launching anything.
// Edit mode: the whole setlist as a grid; a click selects, dragging a title sends 'drop from to'.
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;
var data = {rows: [], current: -1, center: -1, edit: 0};
var BG = [0.055, 0.065, 0.085, 1], ROW = [0.12, 0.15, 0.2, 1], CURRENT = [0.16, 0.34, 0.33, 1], ONAIR = [1, 0.27, 0.13, 1], TEXT = [1, 1, 1, 1];
var PROGRESS = [0.36, 0.85, 0.68, 1], MUTED = [0.6, 0.66, 0.74, 1], BUTTON = [0.16, 0.2, 0.27, 1];
var MAXROWS = 8, MINROWS = 4, GAP = 8, COLGAP = 16;
var press = -1, pressX = 0, pressY = 0, dragging = false, dragX = 0, dragY = 0, target = -1;
function setlist(json) {
    try { data = JSON.parse(String(json)); } catch(e) { return; }
    if (press >= data.rows.length || !data.edit) { press = -1; dragging = false; }
    mgraphics.redraw();
}
function size() { var s = mgraphics.size; return {w: s[0], h: s[1]}; }
function rgba(c, a) { mgraphics.set_source_rgba(c[0], c[1], c[2], a === undefined ? c[3] : a); }
function fill(c, x, y, w, h, r) { rgba(c); mgraphics.rectangle_rounded(x, y, w, h, r || 10, r || 10); mgraphics.fill(); }
// Text truncated with an ellipsis to maxW; align 0 = left from x, 1 = centred on x.
function text(t, x, y, font, c, a, maxW, align) {
    var g = mgraphics;
    g.set_font_size(font);
    t = String(t);
    if (g.text_measure(t)[0] > maxW) { while (t.length > 1 && g.text_measure(t + '…')[0] > maxW) t = t.slice(0, -1); t += '…'; }
    rgba(c, a);
    g.move_to(align ? x - g.text_measure(t)[0] / 2 : x, y);
    g.show_text(t);
}

// ---- Concert mode: cover flow ----
var KPI_H = 52;
function center() { return data.center >= 0 && data.center < data.rows.length ? data.center : data.current; }
// Buttons in the counter band: FIRST SONG and previous on the left, next on the right.
function buttons(S) {
    var c = center(), n = data.rows.length;
    return [{cmd: ['firstsong'], x: 0, y: 2, w: 120, h: 32, label: 'FIRST SONG', on: n > 0},
        {cmd: ['browse', -1], x: 130, y: 2, w: 56, h: 32, arrow: -1, on: c > 0},
        {cmd: ['browse', 1], x: S.w - 56, y: 2, w: 56, h: 32, arrow: 1, on: c >= 0 && c < n - 1}];
}
function paintButtons(S) {
    var b = buttons(S), g = mgraphics;
    for (var k = 0; k < b.length; k++) {
        var o = b[k], a = o.on ? 1 : 0.35;
        fill([BUTTON[0], BUTTON[1], BUTTON[2], a], o.x, o.y, o.w, o.h);
        if (o.label) { text(o.label, o.x + o.w / 2, o.y + o.h / 2 + 5, 13, TEXT, a, o.w - 8, 1); continue; }
        // Triangle pointing left or right.
        var cx = o.x + o.w / 2, cy = o.y + o.h / 2;
        rgba(TEXT, a);
        g.move_to(cx + 7 * o.arrow, cy); g.line_to(cx - 6 * o.arrow, cy - 8); g.line_to(cx - 6 * o.arrow, cy + 8); g.close_path(); g.fill();
    }
}
function hitButton(x, y, S) {
    var b = buttons(S);
    for (var k = 0; k < b.length; k++) if (b[k].on && x >= b[k].x && x <= b[k].x + b[k].w && y >= b[k].y && y <= b[k].y + b[k].h) return b[k].cmd;
    return null;
}
// Card rectangles for offsets -2..2 around the current song: the middle card is the biggest, the outer ones the smallest.
function flow(w, h) {
    var ch = h - KPI_H, scale = [0.58, 0.8, 1, 0.8, 0.58], width = [0.13, 0.2, 0.3, 0.2, 0.13], gap = w * (1 - 0.96) / 4, x = 0, cards = [];
    for (var k = 0; k < 5; k++) {
        var cw = w * width[k], hh = ch * scale[k];
        cards.push({off: k - 2, x: x, y: KPI_H + (ch - hh) / 2, w: cw, h: hh, scale: scale[k]});
        x += cw + gap;
    }
    return cards;
}
function paintFlow(S) {
    var n = data.rows.length, ci = data.current, mid = center(), cards = flow(S.w, S.h), k;
    if (!n || mid < 0) { text('No songs: add one below', S.w / 2, S.h / 2, 20, MUTED, 1, S.w, 1); return; }
    paintButtons(S);
    // Counter and progress through the set; while browsing, which song the middle card is.
    text('SONG ' + (ci + 1) + ' / ' + n + (mid !== ci ? '   (viewing ' + (mid + 1) + ')' : ''), S.w / 2, 26, 24, TEXT, 1, S.w - 420, 1);
    fill(ROW, 0, 42, S.w, 5, 2);
    if (ci >= 0) fill(PROGRESS, 0, 42, Math.max(5, S.w * (ci + 1) / n), 5, 2);
    for (k = 0; k < cards.length; k++) {
        var c = cards[k], i = mid + c.off, row = data.rows[i], a = c.off ? (Math.abs(c.off) === 1 ? 0.85 : 0.55) : 1;
        if (!row) {
            if (Math.abs(c.off) === 1) text(c.off < 0 ? 'START' : 'END', c.x + c.w / 2, c.y + c.h / 2 + 6, 16, MUTED, 0.6, c.w, 1);
            continue;
        }
        fill(i === ci ? CURRENT : ROW, c.x, c.y, c.w, c.h, 14);
        var big = Math.round(34 * Math.pow(c.scale, 1.5)), small = Math.max(11, Math.round(17 * c.scale));
        text('#' + (i + 1), c.x + 12, c.y + small + 8, small, MUTED, a, c.w - 24, 0);
        text(row.name, c.x + c.w / 2, c.y + c.h / 2 + big * 0.35, big, TEXT, a, c.w - 20, 1);
        text(row.bpm + ' BPM' + (row.parts ? '  /  ' + row.parts + ' parts' : ''), c.x + c.w / 2, c.y + c.h - 14, small, i === ci ? TEXT : MUTED, a, c.w - 20, 1);
    }
}
function hitFlow(x, y, S) {
    var cards = flow(S.w, S.h);
    for (var k = 0; k < cards.length; k++) {
        var c = cards[k], i = center() + c.off;
        if (x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h && data.rows[i]) return i;
    }
    return -1;
}

// ---- Edit mode: the whole setlist as a grid ----
// Column-major: at least 2 columns, at most 8 rows per column, rows of 45 px at most.
function layout(n, w, h) {
    var cols = Math.max(2, Math.ceil(n / MAXROWS)), per = Math.max(MINROWS, Math.ceil(n / cols));
    var pitch = Math.min(45 + GAP, h / per), rowH = Math.max(10, pitch - GAP);
    return {n: n, w: w, h: h, cols: cols, per: per, pitch: pitch, rowH: rowH,
        colW: (w - (cols - 1) * COLGAP) / cols, font: Math.max(10, Math.min(16, Math.round(rowH * 0.4)))};
}
function grid() { var S = size(); return layout(data.rows.length, S.w, S.h); }
function cell(i, L) { return {x: Math.floor(i / L.per) * (L.colW + COLGAP), y: (i % L.per) * L.pitch}; }
// Row under (x, y), or -1. 'near' snaps to the closest row (drop target) instead of requiring a hit inside a row.
function hit(x, y, L, near) {
    if (x < 0 || y < 0 || x > L.w || y > L.h || !L.n) return -1;
    var col = Math.min(L.cols - 1, Math.floor(x / (L.colW + COLGAP))), r = Math.min(L.per - 1, Math.floor(y / L.pitch)), i = col * L.per + r;
    if (near) return Math.min(L.n - 1, i);
    if (x - col * (L.colW + COLGAP) > L.colW || y - r * L.pitch > L.rowH || i >= L.n) return -1;
    return i;
}
function label(t, x, y, L) { text(t, x + 12, y + L.rowH / 2 + L.font * 0.35, L.font, TEXT, 1, L.colW - 24, 0); }
function paintGrid() {
    var L = grid(), i, c;
    for (i = 0; i < L.n; i++) {
        c = cell(i, L);
        if (dragging && i === press) { fill([ROW[0], ROW[1], ROW[2], 0.45], c.x, c.y, L.colW, L.rowH); continue; }
        fill(i === data.current ? ONAIR : ROW, c.x, c.y, L.colW, L.rowH);
        label(data.rows[i].text, c.x, c.y, L);
    }
    if (!dragging) return;
    // Insertion bar where the song will land, then the dragged title under the cursor.
    if (target >= 0 && target !== press) {
        c = cell(target, L);
        fill(ONAIR, c.x, target > press ? Math.min(L.h - 4, c.y + L.rowH + GAP / 2 - 2) : Math.max(0, c.y - GAP / 2 - 2), L.colW, 4, 2);
    }
    var gx = dragX - (pressX - cell(press, L).x), gy = dragY - (pressY - cell(press, L).y);
    fill([ONAIR[0], ONAIR[1], ONAIR[2], 0.9], gx, gy, L.colW, L.rowH);
    label(data.rows[press].text, gx, gy, L);
}

function paint() {
    var S = size();
    rgba(BG); mgraphics.rectangle(0, 0, S.w, S.h); mgraphics.fill();
    mgraphics.select_font_face('Arial');
    if (data.edit) paintGrid(); else paintFlow(S);
}
function onclick(x, y) {
    press = -1; dragging = false;
    if (!data.edit) {
        var S = size(), b = hitButton(x, y, S), j = b ? -1 : hitFlow(x, y, S);
        if (b) outlet.apply(this, [0].concat(b)); else if (j >= 0) outlet(0, 'choose', j);
        return;
    }
    var i = hit(x, y, grid(), false);
    if (i < 0) return;
    press = i; pressX = x; pressY = y;
    outlet(0, 'choose', i);
}
onclick.local = 1;
function ondblclick(x, y) {
    if (!data.edit) return;
    var i = hit(x, y, grid(), false);
    if (i >= 0) outlet(0, 'rename', i);
}
ondblclick.local = 1;
function ondrag(x, y, but) {
    if (!data.edit || press < 0) return;
    if (but) {
        if (!dragging && Math.abs(x - pressX) + Math.abs(y - pressY) > 6) dragging = true;
        if (dragging) { dragX = x; dragY = y; target = hit(x, y, grid(), true); mgraphics.redraw(); }
        return;
    }
    var from = press, to = target, moved = dragging;
    press = -1; dragging = false; target = -1; mgraphics.redraw();
    if (moved && to >= 0 && to !== from) outlet(0, 'drop', from, to);
}
ondrag.local = 1;
function onresize() { mgraphics.redraw(); }
onresize.local = 1;
