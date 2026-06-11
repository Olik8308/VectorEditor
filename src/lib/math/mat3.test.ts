import { test, expect } from "vitest";
import { mat3, type Mat3 } from "./mat3";

function expectMatCloseTo(actual: Mat3, expected: Mat3, eps = 1e-9) {
  for (let i = 0; i < 9; i++) {
    expect(actual[i]).toBeCloseTo(expected[i], Math.log10(1 / eps));
  }
}

function expectAffine(m: Mat3) {
  expect(m[6]).toBeCloseTo(0);
  expect(m[7]).toBeCloseTo(0);
  expect(m[8]).toBeCloseTo(1);
}

test("identity: full matrix", () => {
  const I = mat3.identity();
  const expected: Mat3 = [1,0,0, 0,1,0, 0,0,1];
  expectMatCloseTo(I, expected);
  expectAffine(I);
});

test("translate: exact matrix and transformPoint", () => {
  const tx = 10, ty = -5;
  const T = mat3.translate(tx, ty);
  const expected: Mat3 = [1,0,tx, 0,1,ty, 0,0,1];
  expectMatCloseTo(T, expected);
  expectAffine(T);

  const p = mat3.transformPoint(T, 3, 4);

  expect(p.x).toBeCloseTo(3 + tx);
  expect(p.y).toBeCloseTo(4 + ty);
});

test("scale: exact matrix and point behavior", () => {
  const sx = 2, sy = 0.5;
  const S = mat3.scale(sx, sy);
  const expected: Mat3 = [sx,0,0, 0,sy,0, 0,0,1];
  expectMatCloseTo(S, expected);
  expectAffine(S);

  const p = mat3.transformPoint(S, 4, 6);

  expect(p.x).toBeCloseTo(4 * sx);
  expect(p.y).toBeCloseTo(6 * sy);
});

test("rotate: 0 and 90 degrees", () => {
  const r0 = mat3.rotate(0);

  expectMatCloseTo(r0, mat3.identity());
  expectAffine(r0);

  const angle = Math.PI / 2;

  const r90 = mat3.rotate(angle);

  const p = mat3.transformPoint(r90, 1, 0);

  expect(p.x).toBeCloseTo(0);
  expect(p.y).toBeCloseTo(1);
});

test("fromTransform", () => {
  const tx = 100;
  const ty = 50;
  const angle = Math.PI / 4;
  const sx = 2;
  const sy = 1;

  const M = mat3.fromTransform(tx, ty, angle, sx, sy);

  const p = mat3.transformPoint(M, 1, 0);

  expect(p.x).toBeCloseTo(101.414213562, 3);
  expect(p.y).toBeCloseTo(51.414213562, 3);

  expectAffine(M);
});

test("multiply with identity", () => {
  const A = mat3.fromTransform(5, 7, 0.2, 1.5, 0.8);

  expectMatCloseTo(mat3.multiply(A, mat3.identity()), A);
  expectMatCloseTo(mat3.multiply(mat3.identity(), A), A);
});

test("invert", () => {
  const M = mat3.fromTransform(
    10,
    20,
    0.5,
    2,
    3
  );

  const inv = mat3.invert(M);

  expect(inv).not.toBeNull();

  if (!inv) return;

  const p = { x: 5, y: 7 };

  const pDev = mat3.transformPoint(M, p.x, p.y);
  const pBack = mat3.transformPoint(inv, pDev.x, pDev.y);

  expect(pBack.x).toBeCloseTo(p.x);
  expect(pBack.y).toBeCloseTo(p.y);
});

test("invert degenerate matrix", () => {
  expect(mat3.invert(mat3.scale(0, 1))).toBeNull();
  expect(mat3.invert(mat3.scale(1, 0))).toBeNull();
});