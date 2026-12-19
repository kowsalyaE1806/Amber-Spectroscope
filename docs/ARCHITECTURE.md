# Amber Spectroscope Architecture

## Modules
- `js/optics.js`: Pure deterministic 8-direction raytracer (`OpticsEngine.simulate`) handling mirrors, chromatic dispersion prisms, biconvex focusing lenses, obstacles, and cycle protection.
- `js/levels.js`: Static definitions for the 3 laboratory levels (`EXP-01` through `EXP-03`) and step-by-step hint blueprints.
- `js/ui.js`: High-DPI HTML5 `<canvas>` renderer (`BoardRenderer`) for the optical table, animated beams, photon pulses, and interactive components.
- `js/audio.js`: Zero-dependency Web Audio API synthesizer (`AudioManager`) for laboratory ambient music and optical SFX.
- `js/main.js`: Application controller (`AmberGame`) managing screens, countdown timer, move counter, scoring, hints, keyboard shortcuts, and `localStorage` persistence.
