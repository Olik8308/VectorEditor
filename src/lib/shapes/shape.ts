import { mat3, type Mat3 } from "../math/mat3";
import type { Bounds, Transform } from "./types";
import type { RasterRenderer } from "../math/raster/RasterRenderer";

let nextShapeId = 1;

export abstract class Shape {
  readonly id = nextShapeId++;

  transform: Transform = {
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1
  };

  fillStyle = "#ffffff";
  fillOpacity = 1;

  strokeStyle = "#000000";
  strokeOpacity = 1;

  strokeWidth = 1;
  getLocalToDeviceMatrix(): Mat3 {
  return mat3.fromTransform(
    this.transform.x,
    this.transform.y,
    this.transform.rotation,
    this.transform.scaleX,
    this.transform.scaleY
  );
}
getDeviceToLocalMatrix(): Mat3 {
  const inv = mat3.invert(
    this.getLocalToDeviceMatrix()
  );

  if (!inv) {
    return mat3.identity();
  }

  return inv;
}
transformPointToDevice(
  px: number,
  py: number
) {
  return mat3.transformPoint(
    this.getLocalToDeviceMatrix(),
    px,
    py
  );
}

transformPointToLocal(
  px: number,
  py: number
) {
  return mat3.transformPoint(
    this.getDeviceToLocalMatrix(),
    px,
    py
  );
}
getCenter() {
  const b = this.getBounds();

  return {
    x: (b.minX + b.maxX) / 2,
    y: (b.minY + b.maxY) / 2
  };
}
resizeFromDeviceAABB(
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
) {
  const local = this.getLocalBounds();

  const localWidth =
    local.maxX - local.minX;

  const localHeight =
    local.maxY - local.minY;

  const newWidth =
    maxX - minX;

  const newHeight =
    maxY - minY;

  this.transform.x =
    (minX + maxX) / 2;

  this.transform.y =
    (minY + maxY) / 2;

  if (localWidth !== 0) {
    this.transform.scaleX =
      newWidth / localWidth;
  }

  if (localHeight !== 0) {
    this.transform.scaleY =
      newHeight / localHeight;
  }
}
setBounds(
  minX: number,
  minY: number,
  maxX: number,
  maxY: number
) {
  this.resizeFromDeviceAABB(
    minX,
    minY,
    maxX,
    maxY
  );
}

  abstract drawRaster(
    r: RasterRenderer
  ): void;

  abstract hitTest(
    px: number,
    py: number
  ): boolean;

  abstract getBounds(): Bounds;

  abstract getLocalBounds(): Bounds;

  abstract toJSON(): unknown;

  abstract clone(): Shape;
}