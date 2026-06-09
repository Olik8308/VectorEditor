import { Rect } from "./shapes/Rect";
import { Oval } from "./shapes/Oval";
import { Triangle } from "./shapes/Triangle";
import { Line } from "./shapes/Line";
import { QuadraticBezier } from "./shapes/QuadraticBezier";
import { CubicBezier } from "./shapes/CubicBezier";
import { PathBezier } from "./shapes/PathBezier";

export function shapeFromJSON(
  data: any
) {

  let shape;

  switch (data.type) {

    case "rect":
      shape = new Rect(
        data.w,
        data.h
      );
      break;

    case "oval":
      shape = new Oval(
        data.rx,
        data.ry
      );
      break;

    case "line":
      shape = new Line(
        data.x1,
        data.y1,
        data.x2,
        data.y2
      );
      break;

    case "triangle":
      shape = new Triangle(
        data.x1,
        data.y1,
        data.x2,
        data.y2,
        data.x3,
        data.y3
      );
      break;

    case "quadraticBezier":
      shape =
        new QuadraticBezier(
          data.x0,
          data.y0,
          data.x1,
          data.y1,
          data.x2,
          data.y2
        );
      break;

    case "cubicBezier":
      shape =
        new CubicBezier(
          data.x0,
          data.y0,
          data.x1,
          data.y1,
          data.x2,
          data.y2,
          data.x3,
          data.y3
        );
      break;

    case "pathBezier":
      shape =
        new PathBezier(
          data.anchors,
          data.closed
        );
      break;

    default:
      return null;
  }

  shape.transform =
    data.transform;

  shape.fillStyle =
    data.fillStyle;

  shape.fillOpacity =
    data.fillOpacity;

  shape.strokeStyle =
    data.strokeStyle;

  shape.strokeOpacity =
    data.strokeOpacity;

  shape.strokeWidth =
    data.strokeWidth;

  return shape;
}