import { Shape } from "./shape";
import type { Bounds } from "./types";
import type { RasterRenderer } from "../math/raster/RasterRenderer";

type Point = {
  x: number;
  y: number;
};

export class PathBezier extends Shape {

  constructor(
    public anchors: Point[] = [],
    public closed = false
  ) {
    super();
  }

  getControlPoints() {
    return this.anchors;
  }

  setControlPoint(
    idx: number,
    localPt: Point
  ) {
    if (
      idx >= 0 &&
      idx < this.anchors.length
    ) {
      this.anchors[idx] = localPt;
    }
  }

  addPointLocal(
    localPt: Point,
    insertAtIndex?: number
  ) {

    if (
      insertAtIndex === undefined
    ) {
      this.anchors.push(localPt);
      return;
    }

    this.anchors.splice(
      insertAtIndex,
      0,
      localPt
    );
  }

  removePoint(
    index: number
  ) {

    if (
      index >= 0 &&
      index < this.anchors.length
    ) {
      this.anchors.splice(
        index,
        1
      );
    }
  }

  flattenDevicePoints() {

    return this.anchors.map(
      p =>
        this.transformPointToDevice(
          p.x,
          p.y
        )
    );
  }

  drawRaster(
    r: RasterRenderer
  ): void {

    const pts =
      this.flattenDevicePoints();

    if (pts.length < 2) {
      return;
    }

    for (
      let i = 0;
      i < pts.length - 1;
      i++
    ) {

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

    if (this.closed) {

      r.strokeLine(
        pts[pts.length - 1].x,
        pts[pts.length - 1].y,
        pts[0].x,
        pts[0].y,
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

  if (pts.length < 2) {
    return false;
  }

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

  if (
    this.closed &&
    pts.length > 2
  ) {

    const dist =
      this.distanceToSegment(
        px,
        py,
        pts[pts.length - 1].x,
        pts[pts.length - 1].y,
        pts[0].x,
        pts[0].y
      );

    if (dist <= 5) {
      return true;
    }
  }

  return false;
}
getLocalBounds(): Bounds {

  if (
    this.anchors.length === 0
  ) {
    return {
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0
    };
  }

  return {
    minX: Math.min(
      ...this.anchors.map(
        p => p.x
      )
    ),

    minY: Math.min(
      ...this.anchors.map(
        p => p.y
      )
    ),

    maxX: Math.max(
      ...this.anchors.map(
        p => p.x
      )
    ),

    maxY: Math.max(
      ...this.anchors.map(
        p => p.y
      )
    )
  };
}
  getBounds(): Bounds {

    const pts =
      this.flattenDevicePoints();

    if (pts.length === 0) {
      return {
        minX: 0,
        minY: 0,
        maxX: 0,
        maxY: 0
      };
    }

    return {
      minX: Math.min(
        ...pts.map(
          p => p.x
        )
      ),

      minY: Math.min(
        ...pts.map(
          p => p.y
        )
      ),

      maxX: Math.max(
        ...pts.map(
          p => p.x
        )
      ),

      maxY: Math.max(
        ...pts.map(
          p => p.y
        )
      )
    };
  }

  toJSON() {
    return {
      type: "pathBezier",

      anchors:
        this.anchors,

      closed:
        this.closed,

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

  clone(): PathBezier {

    const copy =
      new PathBezier(
        [...this.anchors],
        this.closed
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
}