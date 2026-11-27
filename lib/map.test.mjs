import assert from "node:assert/strict";
import test from "node:test";
import { BOLIVIA_CENTER, projectWebMercator, unprojectWebMercator } from "./map.ts";

test("la proyección conserva coordenadas de Bolivia", () => {
  const point = projectWebMercator(BOLIVIA_CENTER.latitude, BOLIVIA_CENTER.longitude, 6);
  const result = unprojectWebMercator(point.x, point.y, 6);

  assert.ok(Math.abs(result.latitude - BOLIVIA_CENTER.latitude) < 0.000001);
  assert.ok(Math.abs(result.longitude - BOLIVIA_CENTER.longitude) < 0.000001);
});

test("la proyección limita latitudes fuera de Web Mercator", () => {
  const point = projectWebMercator(90, 0, 5);
  assert.ok(Number.isFinite(point.x));
  assert.ok(Number.isFinite(point.y));
});
