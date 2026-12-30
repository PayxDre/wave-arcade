// Fill in what older TV browsers are missing
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { const [a, b, c, d] = Array.isArray(r) ? r : [r, r, r, r]; this.moveTo(x + a, y); this.arcTo(x + w, y, x + w, y + h, b); this.arcTo(x + w, y + h, x, y + h, c); this.arcTo(x, y + h, x, y, d); this.arcTo(x, y, x + w, y, a); this.closePath(); };
if (!Array.prototype.flatMap) Array.prototype.flatMap = function (f) { return [].concat(...this.map(f)); };
if (!window.PointerEvent) for (const [a, b] of [['mousemove', 'pointermove'], ['mousedown', 'pointerdown']]) addEventListener(a, e => { const n = new Event(b, { bubbles: true }); n.clientX = e.clientX; n.clientY = e.clientY; e.target.dispatchEvent(n); });
if (!Object.fromEntries) Object.fromEntries = list => { const o = {}; for (const [k, v] of list) o[k] = v; return o; };
