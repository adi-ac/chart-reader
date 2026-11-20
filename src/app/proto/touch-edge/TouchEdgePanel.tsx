"use client";
// PROTOTYPE (2026-11-20): the panel for /proto/touch-edge, on the client because its switch's
// note reads this screen's pixel ratio. Delete with src/app/proto.
import { ProtoPanel } from "../_shared/Panel";
import { CONTROLS, PREFIX, SWITCHES, TITLE } from "./options";

export function TouchEdgePanel() {
  return <ProtoPanel title={TITLE} prefix={PREFIX} controls={CONTROLS} switches={SWITCHES} />;
}
