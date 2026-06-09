import { Shape } from "./shape";
import type { Bounds } from "./types";
import type { RasterRenderer } from "../math/raster/RasterRenderer";

export class Oval extends Shape {
  constructor(
    public rx: number,
    public ry: number
  ) {
    super();
  }
drawRaster(
  r: RasterRenderer
): void {

  const points = [];

  const segments = 32;

  for (
    let i = 0;
    i < segments;
    i++
  ) {
    const a =
      (i / segments) *
      Math.PI * 2;

    points.push(
      this.transformPointToDevice(
        Math.cos(a) * this.rx,
        Math.sin(a) * this.ry
      )
    );
  }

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

  return (
    (p.x * p.x) /
      (this.rx * this.rx) +
    (p.y * p.y) /
      (this.ry * this.ry)
  ) <= 1;
}
getLocalBounds(): Bounds {
  return {
    minX: -this.rx,
    minY: -this.ry,
    maxX: this.rx,
    maxY: this.ry
  };
}
getBounds(): Bounds {

  const points = [];

  const segments = 32;

  for (
    let i = 0;
    i < segments;
    i++
  ) {
    const a =
      (i / segments) *
      Math.PI * 2;

    points.push(
      this.transformPointToDevice(
        Math.cos(a) * this.rx,
        Math.sin(a) * this.ry
      )
    );
  }

  return {
    minX: Math.min(
      ...points.map(p => p.x)
    ),
    minY: Math.min(
      ...points.map(p => p.y)
    ),
    maxX: Math.max(
      ...points.map(p => p.x)
    ),
    maxY: Math.max(
      ...points.map(p => p.y)
    )
  };
}
toJSON() {
  return {
    type: "oval",
    rx: this.rx,
    ry: this.ry,
    transform: this.transform,
    fillStyle: this.fillStyle,
    fillOpacity: this.fillOpacity,
    strokeStyle: this.strokeStyle,
    strokeOpacity: this.strokeOpacity,
    strokeWidth: this.strokeWidth
  };
}
clone(): Oval {

  const copy = new Oval(
    this.rx,
    this.ry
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
