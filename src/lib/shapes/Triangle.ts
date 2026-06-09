import { Shape } from "./shape";
import type { Bounds } from "./types";
import type { RasterRenderer } from "../math/raster/RasterRenderer";

export class Triangle extends Shape {

  constructor(
    public x1: number,
    public y1: number,
    public x2: number,
    public y2: number,
    public x3: number,
    public y3: number
  ) {
    super();
  }
drawRaster(
  r: RasterRenderer
): void {

  const points = [
    this.transformPointToDevice(
      this.x1,
      this.y1
    ),
    this.transformPointToDevice(
      this.x2,
      this.y2
    ),
    this.transformPointToDevice(
      this.x3,
      this.y3
    )
  ];

  r.fillPolygon(
    points,
    {
      r: 255,
      g: 255,
      b: 255,
      a: Math.round(
        this.fillOpacity * 255
      )
    }
  );

  r.strokePolygon(
    points,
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
hitTest(
  px: number,
  py: number
): boolean {

  const p =
    this.transformPointToLocal(
      px,
      py
    );

  function sign(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number
  ) {
    return (
      (x1 - x3) *
      (y2 - y3) -
      (x2 - x3) *
      (y1 - y3)
    );
  }

  const d1 = sign(
    p.x,
    p.y,
    this.x1,
    this.y1,
    this.x2,
    this.y2
  );

  const d2 = sign(
    p.x,
    p.y,
    this.x2,
    this.y2,
    this.x3,
    this.y3
  );

  const d3 = sign(
    p.x,
    p.y,
    this.x3,
    this.y3,
    this.x1,
    this.y1
  );

  const hasNeg =
    d1 < 0 ||
    d2 < 0 ||
    d3 < 0;

  const hasPos =
    d1 > 0 ||
    d2 > 0 ||
    d3 > 0;

  return !(
    hasNeg &&
    hasPos
  );
}
getLocalBounds(): Bounds {
  return {
    minX: Math.min(
      this.x1,
      this.x2,
      this.x3
    ),
    minY: Math.min(
      this.y1,
      this.y2,
      this.y3
    ),
    maxX: Math.max(
      this.x1,
      this.x2,
      this.x3
    ),
    maxY: Math.max(
      this.y1,
      this.y2,
      this.y3
    )
  };
}
getBounds(): Bounds {

  const p1 =
    this.transformPointToDevice(
      this.x1,
      this.y1
    );

  const p2 =
    this.transformPointToDevice(
      this.x2,
      this.y2
    );

  const p3 =
    this.transformPointToDevice(
      this.x3,
      this.y3
    );

  return {
    minX: Math.min(
      p1.x,
      p2.x,
      p3.x
    ),
    minY: Math.min(
      p1.y,
      p2.y,
      p3.y
    ),
    maxX: Math.max(
      p1.x,
      p2.x,
      p3.x
    ),
    maxY: Math.max(
      p1.y,
      p2.y,
      p3.y
    )
  };
}
toJSON() {
  return {
    type: "triangle",
    x1: this.x1,
    y1: this.y1,
    x2: this.x2,
    y2: this.y2,
    x3: this.x3,
    y3: this.y3,
    transform: this.transform,
    fillStyle: this.fillStyle,
    fillOpacity: this.fillOpacity,
    strokeStyle: this.strokeStyle,
    strokeOpacity: this.strokeOpacity,
    strokeWidth: this.strokeWidth
  };
}
clone(): Triangle {

  const copy =
    new Triangle(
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
}