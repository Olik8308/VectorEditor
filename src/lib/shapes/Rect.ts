import { Shape } from "./shape";
import type { Bounds } from "./types";
import type { RasterRenderer } from "../math/raster/RasterRenderer";

export class Rect extends Shape {
  constructor(
    public w: number,
    public h: number
  ) {
    super();
  }

drawRaster(
  r: RasterRenderer
): void {
  const points = [
    this.transformPointToDevice(
      -this.w / 2,
      -this.h / 2
    ),
    this.transformPointToDevice(
      this.w / 2,
      -this.h / 2
    ),
    this.transformPointToDevice(
      this.w / 2,
      this.h / 2
    ),
    this.transformPointToDevice(
      -this.w / 2,
      this.h / 2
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

  return (
    p.x >= -this.w / 2 &&
    p.x <= this.w / 2 &&
    p.y >= -this.h / 2 &&
    p.y <= this.h / 2
  );
}

getBounds(): Bounds {
  const points = [
    this.transformPointToDevice(
      -this.w / 2,
      -this.h / 2
    ),
    this.transformPointToDevice(
      this.w / 2,
      -this.h / 2
    ),
    this.transformPointToDevice(
      this.w / 2,
      this.h / 2
    ),
    this.transformPointToDevice(
      -this.w / 2,
      this.h / 2
    )
  ];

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

getLocalBounds(): Bounds {
  return {
    minX: -this.w / 2,
    minY: -this.h / 2,
    maxX: this.w / 2,
    maxY: this.h / 2
  };
}

toJSON() {
  return {
    type: "rect",
    w: this.w,
    h: this.h,
    transform: this.transform,
    fillStyle: this.fillStyle,
    fillOpacity: this.fillOpacity,
    strokeStyle: this.strokeStyle,
    strokeOpacity: this.strokeOpacity,
    strokeWidth: this.strokeWidth
  };
}

clone(): Rect {
  const copy = new Rect(
    this.w,
    this.h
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