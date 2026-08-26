/**
 * Adapter that lets d3-geo build a reusable `Path2D` instead of mutating the
 * canvas context's implicit current path.
 *
 * WHY THIS EXISTS: the canvas current path is NOT saved/restored by
 * `ctx.save()`/`ctx.restore()`. Any helper that calls `beginPath()` silently
 * destroys its caller's path, and the caller's next `fill()`/`stroke()` then
 * operates on whatever the helper left behind — which is how territory
 * hatching ended up stroking lines across the whole map.
 *
 * Building an explicit Path2D removes that entire class of bug: every draw call
 * names the geometry it means to draw, and paths can be reused for fill, stroke,
 * clip and hit-testing without being rebuilt.
 *
 * d3-geo only ever calls these five methods on its context.
 */
export class Path2DContext {
  path = new Path2D();

  beginPath(): void {
    this.path = new Path2D();
  }
  moveTo(x: number, y: number): void {
    this.path.moveTo(x, y);
  }
  lineTo(x: number, y: number): void {
    this.path.lineTo(x, y);
  }
  arc(x: number, y: number, radius: number, startAngle: number, endAngle: number): void {
    this.path.arc(x, y, radius, startAngle, endAngle);
  }
  closePath(): void {
    this.path.closePath();
  }
}
