# 0004. Real-time 3D viewer

**Date**: 2026-07-21
**Status**: Accepted

## Summary

The interactive 3D model of the pergola that updates live as the configuration
changes, with rotate and zoom. Built thin (reflects dimensions) and structured
so every later option category plugs in. Retires the biggest technical risk
early.

## Decision

react-three-fiber + drei (three.js), per spec 0001. Implementation:
`apps/web/components/configurator/PergolaViewer.tsx`.

- **Parametric geometry from config.** Dimensions (mm → metres) drive posts,
  top perimeter beams and the louvered roof. The model is rebuilt from the
  Zustand config store on every change, so it updates live.
- **Declarative, state-driven.** The viewer reads the shared `PergolaConfig`;
  React re-renders the meshes. No imperative scene mutation.
- **Every option maps to geometry**, in clearly marked blocks:
  - louver style/orientation → blade axis, spacing and count;
  - frame finish → the frame material colour (from the catalog swatch);
  - mounting → post layout (freestanding = 4 posts, wall-mounted = 2 + a wall);
  - add-ons → LED (emissive strips + warm light), zip screens (translucent side
    panels), glass wall (transmissive front panel).
- **Controls**: drei `OrbitControls` (rotate + zoom, pan disabled, clamped
  distance and polar angle). Camera framing scales with the pergola size. Works
  on desktop and mobile (touch orbit). `ContactShadows` ground the model.
- **Performance**: `dpr={[1,2]}`, memoized materials and blade positions,
  primitive box geometry (no external model loading for the base pergola).

## Rationale

Boxes + parametric layout keep the viewer fast, dependency-light and trivially
extensible; a GLTF-per-variant approach would not scale to arbitrary dimensions
and the combinatorial option space. drei gives production-ready camera controls
and shadows without hand-rolling them.

## Consequences

- New visual options are a new marked block in one file, reading a config field.
- No HDR environment map (avoids a network asset); lighting is a hemisphere +
  directional rig, which is enough for the clean studio look the design calls
  for. A photographic environment can be added later if desired.
