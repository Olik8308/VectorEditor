import { Shape } from "./shape";
import type { Bounds } from "./types";
import type { RasterRenderer } from "../math/raster/RasterRenderer";

export class Line extends Shape {
  constructor(
    public x1: number,
    public y1: number,
    public x2: number,
    public y2: number
  ) {
    super();
  }

  drawRaster(
    r: RasterRenderer
  ): void {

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

    r.strokeLine(
      p1.x,
      p1.y,
      p2.x,
      p2.y,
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

    const dx =
      this.x2 - this.x1;

    const dy =
      this.y2 - this.y1;

    const len2 =
      dx * dx + dy * dy;

    if (len2 === 0) {
      return false;
    }

    const t = Math.max(
      0,
      Math.min(
        1,
        (
          (p.x - this.x1) * dx +
          (p.y - this.y1) * dy
        ) / len2
      )
    );

    const cx =
      this.x1 + dx * t;

    const cy =
      this.y1 + dy * t;

    const dist =
      Math.hypot(
        p.x - cx,
        p.y - cy
      );

    return dist <=
      Math.max(
        5,
        this.strokeWidth
      );
  }
getLocalBounds(): Bounds {
  return {
    minX: Math.min(
      this.x1,
      this.x2
    ),
    minY: Math.min(
      this.y1,
      this.y2
    ),
    maxX: Math.max(
      this.x1,
      this.x2
    ),
    maxY: Math.max(
      this.y1,
      this.y2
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

  return {
    minX: Math.min(
      p1.x,
      p2.x
    ),
    minY: Math.min(
      p1.y,
      p2.y
    ),
    maxX: Math.max(
      p1.x,
      p2.x
    ),
    maxY: Math.max(
      p1.y,
      p2.y
    )
  };
}
toJSON() {
  return {
    type: "line",
    x1: this.x1,
    y1: this.y1,
    x2: this.x2,
    y2: this.y2,
    transform: this.transform,
    fillStyle: this.fillStyle,
    fillOpacity: this.fillOpacity,
    strokeStyle: this.strokeStyle,
    strokeOpacity: this.strokeOpacity,
    strokeWidth: this.strokeWidth
  };
}
clone(): Line {

  const copy = new Line(
    this.x1,
    this.y1,
    this.x2,
    this.y2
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