// A stirring gesture: calls onTurn() at every full turn of the finger round the centre, either way; or, since nobody
// draws a perfect circle on a phone, whenever the finger has rubbed about as long a way, however crooked.
export function turns(target, onTurn) {
  let last = null, acc = 0, at = null, way = 0;
  const angle = (e) => { const r = target.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); };
  target.addEventListener('pointerdown', (e) => { last = angle(e); at = [e.clientX, e.clientY]; try { target.setPointerCapture(e.pointerId); } catch { /* */ } });
  target.addEventListener('pointermove', (e) => {
    if (last == null) return;
    const a = angle(e); let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    last = a; acc += d;
    way += Math.hypot(e.clientX - at[0], e.clientY - at[1]); at = [e.clientX, e.clientY];
    if (Math.abs(acc) >= 1.8 * Math.PI || way >= 1.6 * target.getBoundingClientRect().width) { acc = 0; way = 0; onTurn(); }
  });
  const up = () => { last = null; };
  target.addEventListener('pointerup', up); target.addEventListener('pointercancel', up);
  target.style.touchAction = 'none';
}
