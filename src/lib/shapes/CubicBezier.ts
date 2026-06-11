import { Shape } from "./shape";
import type { Bounds } from "./types";
import type { RasterRenderer } from "../math/raster/RasterRenderer";

export class CubicBezier extends Shape {
  public closed = true;
  constructor(
    public x0: number,
    public y0: number,

    public x1: number,
    public y1: number,

    public x2: number,
    public y2: number,

    public x3: number,
    public y3: number
  ) {
    super();
  }

  evalLocal(t: number) {

    const mt = 1 - t;

    return {
      x:
        mt * mt * mt * this.x0 +
        3 * mt * mt * t * this.x1 +
        3 * mt * t * t * this.x2 +
        t * t * t * this.x3,

      y:
        mt * mt * mt * this.y0 +
        3 * mt * mt * t * this.y1 +
        3 * mt * t * t * this.y2 +
        t * t * t * this.y3
    };
  }

drawRaster(
  r: RasterRenderer
): void {

  const pts =
    this.flattenDevicePoints();

  for (
    let i = 0;
    i < pts.length - 1;
    i++
  ) {
  if (this.closed) {

  const start =
    this.transformPointToDevice(
      this.x0,
      this.y0
    );

  const end =
    this.transformPointToDevice(
      this.x3,
      this.y3
    );

  r.strokeLine(
    end.x,
    end.y,
    start.x,
    start.y,
    {
      r: 0,
      g: 0,
      b: 0,
      a: Math.round(
        this.strokeOpacity * 255
      )
    },
    this.strokeWidth
  );

}

    r.strokeLine(
      pts[i].x,
      pts[i].y,
      pts[i + 1].x,
      pts[i + 1].y,
      {
        r: 0,
        g: 0,
        b: 0,
        a: Math.round(
          this.strokeOpacity * 255
        )
      },
      this.strokeWidth
    );
  }
}
private distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {

  const dx = x2 - x1;
  const dy = y2 - y1;

  if (
    dx === 0 &&
    dy === 0
  ) {
    return Math.hypot(
      px - x1,
      py - y1
    );
  }

  const t = Math.max(
    0,
    Math.min(
      1,
      (
        (px - x1) * dx +
        (py - y1) * dy
      ) /
      (
        dx * dx +
        dy * dy
      )
    )
  );

  const cx =
    x1 + t * dx;

  const cy =
    y1 + t * dy;

  return Math.hypot(
    px - cx,
    py - cy
  );
}
hitTest(
  px: number,
  py: number
): boolean {

  const pts =
    this.flattenDevicePoints();

  for (
    let i = 0;
    i < pts.length - 1;
    i++
  ) {

    const dist =
      this.distanceToSegment(
        px,
        py,
        pts[i].x,
        pts[i].y,
        pts[i + 1].x,
        pts[i + 1].y
      );

    if (dist <= 5) {
      return true;
    }
  }

  return false;
}

  getLocalBounds(): Bounds {
    return {
      minX: Math.min(
        this.x0,
        this.x1,
        this.x2,
        this.x3
      ),

      minY: Math.min(
        this.y0,
        this.y1,
        this.y2,
        this.y3
      ),

      maxX: Math.max(
        this.x0,
        this.x1,
        this.x2,
        this.x3
      ),

      maxY: Math.max(
        this.y0,
        this.y1,
        this.y2,
        this.y3
      )
    };
  }

  getBounds(): Bounds {

    const points = [];

    for (
      let i = 0;
      i <= 50;
      i++
    ) {

      const p =
        this.evalLocal(
          i / 50
        );

      points.push(
        this.transformPointToDevice(
          p.x,
          p.y
        )
      );
    }

    return {
      minX: Math.min(
        ...points.map(
          p => p.x
        )
      ),

      minY: Math.min(
        ...points.map(
          p => p.y
        )
      ),

      maxX: Math.max(
        ...points.map(
          p => p.x
        )
      ),

      maxY: Math.max(
        ...points.map(
          p => p.y
        )
      )
    };
  }

  toJSON() {
    return {
      type: "cubicBezier",

      x0: this.x0,
      y0: this.y0,

      x1: this.x1,
      y1: this.y1,

      x2: this.x2,
      y2: this.y2,

      x3: this.x3,
      y3: this.y3,

      transform:
        this.transform,

      fillStyle:
        this.fillStyle,

      fillOpacity:
        this.fillOpacity,

      strokeStyle:
        this.strokeStyle,

      strokeOpacity:
        this.strokeOpacity,

      strokeWidth:
        this.strokeWidth
    };
  }

  clone(): CubicBezier {

    const copy =
      new CubicBezier(
        this.x0,
        this.y0,

        this.x1,
        this.y1,

        this.x2,
        this.y2,

        this.x3,
        this.y3
      );

    copy.transform = {
      ...this.transform
    };

    copy.fillStyle =
      this.fillStyle;

    copy.fillOpacity =
      this.fillOpacity;

    copy.strokeStyle =
      this.strokeStyle;

    copy.strokeOpacity =
      this.strokeOpacity;

    copy.strokeWidth =
      this.strokeWidth;

    return copy;
  }
getControlPoints() {
  return [
    {
      x: this.x0,
      y: this.y0
    },
    {
      x: this.x1,
      y: this.y1
    },
    {
      x: this.x2,
      y: this.y2
    },
    {
      x: this.x3,
      y: this.y3
    }
  ];
}
setControlPoint(
  idx: number,
  pt: {
    x: number;
    y: number;
  }
) {

  switch (idx) {

    case 0:
      this.x0 = pt.x;
      this.y0 = pt.y;
      break;

    case 1:
      this.x1 = pt.x;
      this.y1 = pt.y;
      break;

    case 2:
      this.x2 = pt.x;
      this.y2 = pt.y;
      break;

    case 3:
      this.x3 = pt.x;
      this.y3 = pt.y;
      break;
  }
}
flattenDevicePoints(
  segments = 50
) {

  const points = [];

  for (
    let i = 0;
    i <= segments;
    i++
  ) {

    const p =
      this.evalLocal(
        i / segments
      );

    points.push(
      this.transformPointToDevice(
        p.x,
        p.y
      )
    );
  }

  return points;
}
}