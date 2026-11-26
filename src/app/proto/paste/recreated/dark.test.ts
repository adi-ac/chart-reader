// Each recreated chart's dark version (<name>.dark.svg, from draw.py) against its light one: the
// same size and viewBox, and the same markup once colors are set aside, so every element sits
// where it does in light and every reading region, mark and note still lines up.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { RECREATED_READINGS } from "./readings";

const dir = "src/app/proto/paste/recreated";
// The root svg's size, and the markup with every color value replaced by the same placeholder.
const root = (svg: string) => svg.match(/<svg\b[^>]*>/)?.[0] ?? "";
const attr = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const layout = (svg: string) =>
  svg.replace(/\b(fill|stroke|stop-color)="[^"]*"/g, '$1="C"').replace(/\b(fill|stroke):[^;"]*/g, "$1:C");

for (const { id } of RECREATED_READINGS) {
  const light = readFileSync(`${dir}/${id}.svg`, "utf8");
  const dark = readFileSync(`${dir}/${id}.dark.svg`, "utf8");

  test(`${id}: the dark version is the same size`, () => {
    for (const name of ["width", "height", "viewBox"]) assert.equal(attr(root(dark), name), attr(root(light), name), name);
    assert.equal(attr(root(light), "width"), "560");
    assert.equal(attr(root(light), "height"), "400");
  });

  test(`${id}: the dark version has the same layout, only its colors differ`, () => {
    assert.equal(layout(dark), layout(light));
    assert.notEqual(dark, light);
  });

  test(`${id}: the dark version's background is the surface token's dark value`, () => {
    assert.match(dark, /<rect width="560" height="400" fill="#060606"\/>/);
  });
}
