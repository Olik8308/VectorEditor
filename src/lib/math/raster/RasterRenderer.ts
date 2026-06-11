export type RGBA = {
  r: number;
  g: number;
  b: number;
  a: number;
};

export type LineAlg = "bresenham" | "wu";

export function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

export function hexToRGBA(
  hex: string,
  alpha = 255
): RGBA {
  hex = hex.replace("#", "");

  if (hex.length === 3) {
    hex =
      hex[0] + hex[0] +
      hex[1] + hex[1] +
      hex[2] + hex[2];
  }

  const num = parseInt(hex, 16);

  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
    a: alpha
  };
}

export class RasterRenderer {
  private ctx: CanvasRenderingContext2D;
  private imageData: ImageData | null = null;
  private buf!: Uint8ClampedArray;

  width = 0;
  height = 0;
  dpr = 1;

  private canvas: HTMLCanvasElement;
  private _onWindowResize: () => void;

  private lineAlg: LineAlg = "bresenham";

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("No 2D context");
    }

    this.ctx = ctx;

    this._onWindowResize = () => this.resize();

    window.addEventListener(
      "resize",
      this._onWindowResize
    );

    this.resize();
  }

  dispose() {
    window.removeEventListener(
      "resize",
      this._onWindowResize
    );
  }

  setLineAlgorithm(a: LineAlg) {
    this.lineAlg = a;
  }

  getLineAlgorithm(): LineAlg {
    return this.lineAlg;
  }

  drawLine(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: RGBA
  ) {
    if (this.lineAlg === "wu") {
      this.drawLineWu(
        x0,
        y0,
        x1,
        y1,
        color
      );
    } else {
      this.drawLineBrassenham(
        x0,
        y0,
        x1,
        y1,
        color
      );
    }
  }


  private idx(
  x: number,
  y: number
): number {
  return (y * this.width + x) * 4;
}

  setPixel(
  x: number,
  y: number,
  color: RGBA
) {
  x = Math.round(x);
  y = Math.round(y);

  if (
    x < 0 ||
    y < 0 ||
    x >= this.width ||
    y >= this.height
  ) {
    return;
  }

  const i = this.idx(x, y);

  this.buf[i] = color.r;
  this.buf[i + 1] = color.g;
  this.buf[i + 2] = color.b;
  this.buf[i + 3] = color.a;
}

  private blendPixel(
  x: number,
  y: number,
  color: RGBA,
  alphaFactor = 1
) {
  x = Math.round(x);
  y = Math.round(y);

  if (
    x < 0 ||
    y < 0 ||
    x >= this.width ||
    y >= this.height
  ) {
    return;
  }

  const i = this.idx(x, y);

  const srcA =
    (color.a / 255) * alphaFactor;

  const dstA =
    this.buf[i + 3] / 255;

  const outA =
    srcA + dstA * (1 - srcA);

  if (outA <= 0) {
    return;
  }

  const srcR = color.r / 255;
  const srcG = color.g / 255;
  const srcB = color.b / 255;

  const dstR = this.buf[i] / 255;
  const dstG = this.buf[i + 1] / 255;
  const dstB = this.buf[i + 2] / 255;

  const outR =
    (srcR * srcA +
      dstR * dstA * (1 - srcA)) /
    outA;

  const outG =
    (srcG * srcA +
      dstG * dstA * (1 - srcA)) /
    outA;

  const outB =
    (srcB * srcA +
      dstB * dstA * (1 - srcA)) /
    outA;

  this.buf[i] = clampByte(outR * 255);
  this.buf[i + 1] = clampByte(outG * 255);
  this.buf[i + 2] = clampByte(outB * 255);
  this.buf[i + 3] = clampByte(outA * 255);
}

  resize() {
  const dpr =
    window.devicePixelRatio || 1;

  this.dpr = dpr;

  const rect =
    this.canvas.getBoundingClientRect();

  this.width = Math.max(
    1,
    Math.floor(rect.width * dpr)
  );

  this.height = Math.max(
    1,
    Math.floor(rect.height * dpr)
  );

  this.canvas.width = this.width;
  this.canvas.height = this.height;

  this.imageData =
    this.ctx.createImageData(
      this.width,
      this.height
    );

  this.buf = this.imageData.data;
}

  beginFrame(clear = true) {
  if (clear) {
    this.buf.fill(0);
  }
}

  commit() {
  if (!this.imageData) {
    return;
  }

  this.ctx.putImageData(
    this.imageData,
    0,
    0
  );
}

drawLineBrassenham(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: RGBA
) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);

  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);

  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;

  let err = dx - dy;

  while (true) {
    this.setPixel(x0, y0, color);

    if (x0 === x1 && y0 === y1) {
      break;
    }

    const e2 = err * 2;

    if (e2 > -dy) {
      err -= dy;
      x0 += sx;
    }

    if (e2 < dx) {
      err += dx;
      y0 += sy;
    }
  }
}

drawLineWu(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: RGBA
) {
  const ipart = (x: number) => Math.floor(x);
  const round = (x: number) => Math.round(x);
  const fpart = (x: number) => x - Math.floor(x);
  const rfpart = (x: number) => 1 - fpart(x);

  const steep =
    Math.abs(y1 - y0) >
    Math.abs(x1 - x0);

  if (steep) {
    [x0, y0] = [y0, x0];
    [x1, y1] = [y1, x1];
  }

  if (x0 > x1) {
    [x0, x1] = [x1, x0];
    [y0, y1] = [y1, y0];
  }

  const dx = x1 - x0;
  const dy = y1 - y0;

  const gradient =
    dx === 0 ? 1 : dy / dx;

  let xEnd = round(x0);
  let yEnd =
    y0 +
    gradient * (xEnd - x0);

  let xGap =
    rfpart(x0 + 0.5);

  let xPixel1 = xEnd;
  let yPixel1 = ipart(yEnd);

  if (steep) {
    this.blendPixel(
      yPixel1,
      xPixel1,
      color,
      rfpart(yEnd) * xGap
    );

    this.blendPixel(
      yPixel1 + 1,
      xPixel1,
      color,
      fpart(yEnd) * xGap
    );
  } else {
    this.blendPixel(
      xPixel1,
      yPixel1,
      color,
      rfpart(yEnd) * xGap
    );

    this.blendPixel(
      xPixel1,
      yPixel1 + 1,
      color,
      fpart(yEnd) * xGap
    );
  }

  let intery =
    yEnd + gradient;

  xEnd = round(x1);

  yEnd =
    y1 +
    gradient * (xEnd - x1);

  xGap =
    fpart(x1 + 0.5);

  const xPixel2 = xEnd;
  const yPixel2 = ipart(yEnd);

  if (steep) {
    this.blendPixel(
      yPixel2,
      xPixel2,
      color,
      rfpart(yEnd) * xGap
    );

    this.blendPixel(
      yPixel2 + 1,
      xPixel2,
      color,
      fpart(yEnd) * xGap
    );
  } else {
    this.blendPixel(
      xPixel2,
      yPixel2,
      color,
      rfpart(yEnd) * xGap
    );

    this.blendPixel(
      xPixel2,
      yPixel2 + 1,
      color,
      fpart(yEnd) * xGap
    );
  }

  if (steep) {
    for (
      let x = xPixel1 + 1;
      x < xPixel2;
      x++
    ) {
      this.blendPixel(
        ipart(intery),
        x,
        color,
        rfpart(intery)
      );

      this.blendPixel(
        ipart(intery) + 1,
        x,
        color,
        fpart(intery)
      );

      intery += gradient;
    }
  } else {
    for (
      let x = xPixel1 + 1;
      x < xPixel2;
      x++
    ) {
      this.blendPixel(
        x,
        ipart(intery),
        color,
        rfpart(intery)
      );

      this.blendPixel(
        x,
        ipart(intery) + 1,
        color,
        fpart(intery)
      );

      intery += gradient;
    }
  }
}

private drawHSpan(
  y: number,
  x0: number,
  x1: number,
  color: RGBA
) {
  const start = Math.round(
    Math.min(x0, x1)
  );

  const end = Math.round(
    Math.max(x0, x1)
  );

  for (let x = start; x <= end; x++) {
    this.setPixel(x, y, color);
  }
}

fillPolygon(
  points: {
    x: number;
    y: number;
  }[],
  color: RGBA
) {
  if (points.length < 3) {
    return;
  }

  let minY = points[0].y;
  let maxY = points[0].y;

  for (const p of points) {
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }

  for (
    let y = Math.floor(minY);
    y <= Math.ceil(maxY);
    y++
  ) {
    const intersections: number[] = [];

    for (
      let i = 0;
      i < points.length;
      i++
    ) {
      const p1 = points[i];
      const p2 =
        points[
          (i + 1) %
            points.length
        ];

      if (
        (p1.y <= y &&
          p2.y > y) ||
        (p2.y <= y &&
          p1.y > y)
      ) {
        const t =
          (y - p1.y) /
          (p2.y - p1.y);

        intersections.push(
          p1.x +
            t *
              (p2.x -
                p1.x)
        );
      }
    }

    intersections.sort(
      (a, b) => a - b
    );

    for (
      let i = 0;
      i <
      intersections.length - 1;
      i += 2
    ) {
      this.drawHSpan(
        y,
        intersections[i],
        intersections[i + 1],
        color
      );
    }
  }
}

fillCircle(
  cx: number,
  cy: number,
  radius: number,
  color: RGBA
) {
  const r2 = radius * radius;

  for (
    let y = Math.floor(cy - radius);
    y <= Math.ceil(cy + radius);
    y++
  ) {
    const dy = y - cy;

    const dx = Math.sqrt(
      r2 - dy * dy
    );

    this.drawHSpan(
      y,
      cx - dx,
      cx + dx,
      color
    );
  }
}

strokeLine(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: RGBA,
  width = 1
) {
  const dx = x1 - x0;
  const dy = y1 - y0;

  const len = Math.hypot(dx, dy);

  if (len === 0) {
    return;
  }

  const nx = -dy / len;
  const ny = dx / len;

  const half = width / 2;

  const poly = [
    {
      x: x0 + nx * half,
      y: y0 + ny * half
    },
    {
      x: x0 - nx * half,
      y: y0 - ny * half
    },
    {
      x: x1 - nx * half,
      y: y1 - ny * half
    },
    {
      x: x1 + nx * half,
      y: y1 + ny * half
    }
  ];

  this.fillPolygon(poly, color);

  this.fillCircle(
    x0,
    y0,
    half,
    color
  );

  this.fillCircle(
    x1,
    y1,
    half,
    color
  );
}

strokePolygon(
  points: {
    x: number;
    y: number;
  }[],
  color: RGBA,
  width = 1
) {
  if (points.length < 2) {
    return;
  }

  for (
    let i = 0;
    i < points.length;
    i++
  ) {
    const a = points[i];

    const b =
      points[
        (i + 1) %
          points.length
      ];

    this.strokeLine(
      a.x,
      a.y,
      b.x,
      b.y,
      color,
      width
    );
  }

  for (const p of points) {
    this.fillCircle(
      p.x,
      p.y,
      width / 2,
      color
    );
  }
}
}