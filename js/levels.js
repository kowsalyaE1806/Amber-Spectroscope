/**
 * Amber Spectroscope - Level Definitions (6 Playable Levels)
 * Grid Size: 7 rows x 10 columns
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.GameLevels = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LEVELS = [
    {
      id: 1,
      code: 'EXP-01',
      title: 'Light Basics',
      subtitle: 'Mirror Reflection & Beam Routing',
      description: 'Rotate the fixed lab mirrors and place a movable mirror from the component tray to steer the amber beam around the shielding barrier into the Amber Crystal.',
      briefing: 'Click placed mirrors to rotate them in 45° increments. Select the Mirror in the right panel and click an empty cell to place it.',
      rows: 7,
      cols: 10,
      timeLimit: 180,
      parMoves: 5,
      baseScore: 1000,
      inventory: {
        mirror: 1,
        prism: 0,
        lens: 0
      },
      fixedItems: [
        { row: 3, col: 0, type: 'emitter', dir: 2, color: 'amber', locked: true },
        { row: 4, col: 8, type: 'target', requiredColor: 'amber', requiresFocus: false, label: 'Amber Crystal', locked: true },
        // Rotatable pre-placed mirrors
        { row: 3, col: 3, type: 'mirror', rot: 0, rotatable: true, movable: false },
        { row: 1, col: 3, type: 'mirror', rot: 2, rotatable: true, movable: false },
        // Shielding obstacles
        { row: 2, col: 5, type: 'wall', locked: true },
        { row: 3, col: 5, type: 'wall', locked: true },
        { row: 4, col: 5, type: 'wall', locked: true },
        { row: 4, col: 3, type: 'wall', locked: true },
        { row: 1, col: 1, type: 'wall', locked: true },
        { row: 5, col: 1, type: 'wall', locked: true }
      ],
      solution: [
        {
          row: 3,
          col: 3,
          type: 'mirror',
          rot: 1,
          hint: 'Click the lower mirror at (Row 4, Col 4) once to set it to "/" so the amber beam reflects straight North.'
        },
        {
          row: 1,
          col: 3,
          type: 'mirror',
          rot: 1,
          hint: 'Rotate the upper mirror at (Row 2, Col 4) to "/" so the northward beam turns East above the barrier.'
        },
        {
          row: 1,
          col: 8,
          type: 'mirror',
          rot: 3,
          hint: 'Place your movable Mirror at (Row 2, Col 9) and rotate it to "\\" to direct the beam South into the Amber Crystal.'
        }
      ]
    },

    {
      id: 2,
      code: 'EXP-02',
      title: 'Prism Challenge',
      subtitle: 'Chromatic Dispersion & Multi-Target Alignment',
      description: 'Place a Dispersion Prism into the full-spectrum white beam to split it into Amber, Violet, and Cyan wavelengths, then align mirrors to energize all three target crystals.',
      briefing: 'Point the Prism apex toward the incoming white beam to split it symmetrically into Amber (NE), Violet (E), and Cyan (SE).',
      rows: 7,
      cols: 10,
      timeLimit: 240,
      parMoves: 9,
      baseScore: 1500,
      inventory: {
        mirror: 2,
        prism: 1,
        lens: 0
      },
      fixedItems: [
        { row: 3, col: 0, type: 'emitter', dir: 2, color: 'white', locked: true },
        // Three color-specific crystals
        { row: 1, col: 8, type: 'target', requiredColor: 'violet', requiresFocus: false, label: 'Violet Crystal', locked: true },
        { row: 2, col: 8, type: 'target', requiredColor: 'cyan', requiresFocus: false, label: 'Cyan Crystal', locked: true },
        { row: 4, col: 8, type: 'target', requiredColor: 'amber', requiresFocus: false, label: 'Amber Crystal', locked: true },
        // Pre-placed rotatable mirrors
        { row: 3, col: 6, type: 'mirror', rot: 0, rotatable: true, movable: false },
        { row: 1, col: 6, type: 'mirror', rot: 2, rotatable: true, movable: false },
        // Chamber obstacles
        { row: 3, col: 8, type: 'wall', locked: true },
        { row: 2, col: 2, type: 'wall', locked: true },
        { row: 4, col: 2, type: 'wall', locked: true },
        { row: 1, col: 4, type: 'wall', locked: true },
        { row: 5, col: 4, type: 'wall', locked: true },
        { row: 0, col: 5, type: 'wall', locked: true },
        { row: 6, col: 5, type: 'wall', locked: true }
      ],
      solution: [
        {
          row: 3,
          col: 3,
          type: 'prism',
          rot: 3,
          hint: 'Place the Dispersion Prism at (Row 4, Col 4) and rotate until its sharp apex points West (toward the white emitter).'
        },
        {
          row: 1,
          col: 5,
          type: 'mirror',
          rot: 2,
          hint: 'Place a Mirror at (Row 2, Col 6) rotated horizontal ("-") to bounce the Amber NE beam SE toward the Amber Crystal.'
        },
        {
          row: 3,
          col: 6,
          type: 'mirror',
          rot: 1,
          hint: 'Rotate the mirror at (Row 4, Col 7) to "/" to send the Violet beam North.'
        },
        {
          row: 1,
          col: 6,
          type: 'mirror',
          rot: 1,
          hint: 'Rotate the mirror at (Row 2, Col 7) to "/" to route the Violet beam East into the Violet Crystal.'
        },
        {
          row: 5,
          col: 5,
          type: 'mirror',
          rot: 2,
          hint: 'Place a Mirror at (Row 6, Col 6) rotated horizontal ("-") to bounce the Cyan SE beam NE into the Cyan Crystal.'
        }
      ]
    },

    {
      id: 3,
      code: 'EXP-03',
      title: 'Amber Experiment',
      subtitle: 'Refractive Lenses & Master Crystal Ignition',
      description: 'Orchestrate prisms, mirrors, and biconvex optical lenses around heavy shielding. Refract diagonal rays onto orthogonal corridors and deliver a Focused Amber beam to the Final Amber Crystal.',
      briefing: 'Optical Lenses bend beams entering within 45° onto their optical axis and Focus them. The Final Amber Crystal requires a Focused Amber beam!',
      rows: 7,
      cols: 10,
      timeLimit: 300,
      parMoves: 13,
      baseScore: 2500,
      inventory: {
        mirror: 4,
        prism: 0,
        lens: 2
      },
      fixedItems: [
        { row: 3, col: 0, type: 'emitter', dir: 2, color: 'white', locked: true },
        // Targets
        { row: 0, col: 7, type: 'target', requiredColor: 'violet', requiresFocus: false, label: 'Violet Crystal', locked: true },
        { row: 6, col: 8, type: 'target', requiredColor: 'cyan', requiresFocus: false, label: 'Cyan Crystal', locked: true },
        { row: 3, col: 9, type: 'target', requiredColor: 'amber', requiresFocus: true, label: 'Final Amber Crystal', locked: true },
        // Pre-placed rotatable optics
        { row: 3, col: 2, type: 'prism', rot: 1, rotatable: true, movable: false },
        { row: 3, col: 3, type: 'mirror', rot: 0, rotatable: true, movable: false },
        { row: 0, col: 3, type: 'mirror', rot: 2, rotatable: true, movable: false },
        // Lab walls & containment barriers
        { row: 3, col: 4, type: 'wall', locked: true },
        { row: 3, col: 5, type: 'wall', locked: true },
        { row: 3, col: 6, type: 'wall', locked: true },
        { row: 2, col: 5, type: 'wall', locked: true },
        { row: 4, col: 5, type: 'wall', locked: true },
        { row: 4, col: 7, type: 'wall', locked: true },
        { row: 5, col: 7, type: 'wall', locked: true },
        { row: 0, col: 1, type: 'wall', locked: true },
        { row: 6, col: 1, type: 'wall', locked: true }
      ],
      solution: [
        {
          row: 3,
          col: 2,
          type: 'prism',
          rot: 3,
          hint: 'Rotate the Prism at (Row 4, Col 3) so its apex points West, splitting the white beam into Amber (NE), Violet (E), and Cyan (SE).'
        },
        {
          row: 3,
          col: 3,
          type: 'mirror',
          rot: 1,
          hint: 'Rotate the mirror at (Row 4, Col 4) to "/" to deflect the Violet beam North.'
        },
        {
          row: 0,
          col: 3,
          type: 'mirror',
          rot: 1,
          hint: 'Rotate the top mirror at (Row 1, Col 4) to "/" to steer Violet East into the Violet Crystal.'
        },
        {
          row: 1,
          col: 4,
          type: 'lens',
          rot: 2,
          hint: 'Place an Optical Lens at (Row 2, Col 5) with a horizontal E/W optical axis ("—") to refract the Amber beam East and Focus it!'
        },
        {
          row: 1,
          col: 8,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 2, Col 9) rotated "\\" to send the Focused Amber beam South.'
        },
        {
          row: 3,
          col: 8,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 4, Col 9) rotated "\\" to direct the Focused Amber beam East into the Final Amber Crystal!'
        },
        {
          row: 5,
          col: 4,
          type: 'lens',
          rot: 2,
          hint: 'Place the second Optical Lens at (Row 6, Col 5) with a horizontal E/W axis ("—") to bend the Cyan SE beam East.'
        },
        {
          row: 5,
          col: 6,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 6, Col 7) rotated "\\" to turn the Cyan beam South.'
        },
        {
          row: 6,
          col: 6,
          type: 'mirror',
          rot: 3,
          hint: 'Place the final Mirror at (Row 7, Col 7) rotated "\\" to route Cyan East into the Cyan Crystal!'
        }
      ]
    },

    {
      id: 4,
      code: 'EXP-04',
      title: 'Dual-Beam Resonance',
      subtitle: 'Crossing Corridors & Twin Lens Focusing',
      description: 'Route twin Amber and Cyan emitters across each other through parallel focusing corridors while avoiding central lab shielding.',
      briefing: 'Both crystals require Focused beams. Light beams cross freely through empty air — route Amber to the lower crystal and Cyan to the upper crystal!',
      rows: 7,
      cols: 10,
      timeLimit: 300,
      parMoves: 10,
      baseScore: 3000,
      inventory: {
        mirror: 6,
        prism: 0,
        lens: 2
      },
      fixedItems: [
        { row: 1, col: 0, type: 'emitter', dir: 2, color: 'amber', locked: true },
        { row: 5, col: 0, type: 'emitter', dir: 2, color: 'cyan', locked: true },
        { row: 5, col: 9, type: 'target', requiredColor: 'amber', requiresFocus: true, label: 'Focused Amber Crystal', locked: true },
        { row: 1, col: 9, type: 'target', requiredColor: 'cyan', requiresFocus: true, label: 'Focused Cyan Crystal', locked: true },
        // Pre-placed rotatable mirrors
        { row: 1, col: 2, type: 'mirror', rot: 0, rotatable: true, movable: false },
        { row: 5, col: 1, type: 'mirror', rot: 0, rotatable: true, movable: false },
        // Shielding obstacles
        { row: 1, col: 5, type: 'wall', locked: true },
        { row: 5, col: 5, type: 'wall', locked: true },
        { row: 3, col: 3, type: 'wall', locked: true },
        { row: 3, col: 4, type: 'wall', locked: true },
        { row: 3, col: 5, type: 'wall', locked: true },
        { row: 3, col: 6, type: 'wall', locked: true }
      ],
      solution: [
        {
          row: 1,
          col: 2,
          type: 'mirror',
          rot: 3,
          hint: 'Rotate the upper mirror at (Row 2, Col 3) to "\\" to steer the Amber beam South.'
        },
        {
          row: 4,
          col: 2,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 5, Col 3) rotated "\\" to turn the Amber beam East along Row 5.'
        },
        {
          row: 4,
          col: 4,
          type: 'lens',
          rot: 2,
          hint: 'Place an Optical Lens at (Row 5, Col 5) with a horizontal E/W axis ("—") to Focus the Amber beam.'
        },
        {
          row: 4,
          col: 8,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 5, Col 9) rotated "\\" to send the Focused Amber beam South.'
        },
        {
          row: 5,
          col: 8,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 6, Col 9) rotated "\\" to direct Focused Amber into the Focused Amber Crystal.'
        },
        {
          row: 5,
          col: 1,
          type: 'mirror',
          rot: 1,
          hint: 'Rotate the lower mirror at (Row 6, Col 2) to "/" to send the Cyan beam North.'
        },
        {
          row: 2,
          col: 1,
          type: 'mirror',
          rot: 1,
          hint: 'Place a Mirror at (Row 3, Col 2) rotated "/" to route Cyan East along Row 3.'
        },
        {
          row: 2,
          col: 4,
          type: 'lens',
          rot: 2,
          hint: 'Place the second Optical Lens at (Row 3, Col 5) with an E/W axis ("—") to Focus the Cyan beam.'
        },
        {
          row: 2,
          col: 8,
          type: 'mirror',
          rot: 1,
          hint: 'Place a Mirror at (Row 3, Col 9) rotated "/" to turn the Focused Cyan beam North.'
        },
        {
          row: 1,
          col: 8,
          type: 'mirror',
          rot: 1,
          hint: 'Place the last Mirror at (Row 2, Col 9) rotated "/" to guide Focused Cyan into the Focused Cyan Crystal!'
        }
      ]
    },

    {
      id: 5,
      code: 'EXP-05',
      title: 'Side-Refraction Lab',
      subtitle: 'Asymmetric Prism Dispersion & Diagonal Capture',
      description: 'Use side-entry prism dispersion to split a white beam into straight Amber, diagonal Violet, and perpendicular Cyan rays, then capture and focus them.',
      briefing: 'When a White beam enters a Prism from the side, Amber continues straight, Violet bends 45° toward the frosted base, and Cyan bends 90° toward the base.',
      rows: 7,
      cols: 10,
      timeLimit: 330,
      parMoves: 10,
      baseScore: 3500,
      inventory: {
        mirror: 3,
        prism: 1,
        lens: 2
      },
      fixedItems: [
        { row: 1, col: 0, type: 'emitter', dir: 2, color: 'white', locked: true },
        { row: 3, col: 9, type: 'target', requiredColor: 'amber', requiresFocus: true, label: 'Focused Amber Crystal', locked: true },
        { row: 4, col: 9, type: 'target', requiredColor: 'violet', requiresFocus: true, label: 'Focused Violet Crystal', locked: true },
        { row: 6, col: 9, type: 'target', requiredColor: 'cyan', requiresFocus: false, label: 'Cyan Crystal', locked: true },
        // Pre-placed rotatable mirrors
        { row: 1, col: 7, type: 'mirror', rot: 0, rotatable: true, movable: false },
        { row: 5, col: 3, type: 'mirror', rot: 0, rotatable: true, movable: false },
        // Shielding obstacles
        { row: 1, col: 8, type: 'wall', locked: true },
        { row: 5, col: 7, type: 'wall', locked: true },
        { row: 2, col: 2, type: 'wall', locked: true },
        { row: 4, col: 2, type: 'wall', locked: true },
        { row: 0, col: 5, type: 'wall', locked: true }
      ],
      solution: [
        {
          row: 1,
          col: 3,
          type: 'prism',
          rot: 0,
          hint: 'Place the Dispersion Prism at (Row 2, Col 4) with its apex pointing North (frosted base South) for side-entry dispersion.'
        },
        {
          row: 1,
          col: 5,
          type: 'lens',
          rot: 2,
          hint: 'Place an Optical Lens at (Row 2, Col 6) with an E/W axis ("—") to Focus the straight Amber beam.'
        },
        {
          row: 1,
          col: 7,
          type: 'mirror',
          rot: 3,
          hint: 'Rotate the upper-right mirror at (Row 2, Col 8) to "\\" to bounce Focused Amber South.'
        },
        {
          row: 3,
          col: 7,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 4, Col 8) rotated "\\" to direct Focused Amber into the Focused Amber Crystal.'
        },
        {
          row: 4,
          col: 6,
          type: 'lens',
          rot: 2,
          hint: 'Place the second Optical Lens at (Row 5, Col 7) with an E/W axis ("—") to straighten and Focus the diagonal Violet beam East.'
        },
        {
          row: 5,
          col: 3,
          type: 'mirror',
          rot: 3,
          hint: 'Rotate the lower-left mirror at (Row 6, Col 4) to "\\" to turn the Cyan beam East.'
        },
        {
          row: 5,
          col: 6,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 6, Col 7) rotated "\\" to guide Cyan South around the barrier.'
        },
        {
          row: 6,
          col: 6,
          type: 'mirror',
          rot: 3,
          hint: 'Place the final Mirror at (Row 7, Col 7) rotated "\\" to send Cyan East into the Cyan Crystal!'
        }
      ]
    },

    {
      id: 6,
      code: 'EXP-06',
      title: 'Grand Spectroscope',
      subtitle: 'Dual-Prism Master Synthesis',
      description: 'Command two full-spectrum white emitters, twin dispersion prisms, focusing lenses, and precision mirrors to ignite all five laboratory crystals simultaneously.',
      briefing: 'Use the upper Prism (apex North) and lower Prism (apex South) to split both white beams, then focus and steer all five crystals to resonance.',
      rows: 7,
      cols: 10,
      timeLimit: 360,
      parMoves: 14,
      baseScore: 5000,
      inventory: {
        mirror: 4,
        prism: 2,
        lens: 2
      },
      fixedItems: [
        { row: 0, col: 0, type: 'emitter', dir: 2, color: 'white', locked: true },
        { row: 6, col: 0, type: 'emitter', dir: 2, color: 'white', locked: true },
        // Five target crystals
        { row: 0, col: 9, type: 'target', requiredColor: 'violet', requiresFocus: false, label: 'Violet Crystal', locked: true },
        { row: 2, col: 9, type: 'target', requiredColor: 'amber', requiresFocus: true, label: 'Master Amber Crystal', locked: true },
        { row: 3, col: 5, type: 'target', requiredColor: 'cyan', requiresFocus: false, label: 'Upper Cyan Crystal', locked: true },
        { row: 4, col: 7, type: 'target', requiredColor: 'amber', requiresFocus: false, label: 'Aux Amber Crystal', locked: true },
        { row: 5, col: 9, type: 'target', requiredColor: 'cyan', requiresFocus: true, label: 'Focused Cyan Crystal', locked: true },
        // Pre-placed rotatable mirrors
        { row: 3, col: 3, type: 'mirror', rot: 0, rotatable: true, movable: false },
        { row: 5, col: 2, type: 'mirror', rot: 0, rotatable: true, movable: false },
        // Obstacles
        { row: 3, col: 7, type: 'wall', locked: true },
        { row: 4, col: 4, type: 'wall', locked: true },
        { row: 2, col: 1, type: 'wall', locked: true },
        { row: 4, col: 1, type: 'wall', locked: true },
        { row: 6, col: 8, type: 'wall', locked: true }
      ],
      solution: [
        {
          row: 0,
          col: 3,
          type: 'prism',
          rot: 0,
          hint: 'Place a Dispersion Prism at (Row 1, Col 4) with its apex pointing North.'
        },
        {
          row: 0,
          col: 6,
          type: 'lens',
          rot: 2,
          hint: 'Place an Optical Lens at (Row 1, Col 7) with an E/W axis ("—") to Focus the upper Amber beam.'
        },
        {
          row: 0,
          col: 8,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 1, Col 9) rotated "\\" to send Focused Amber South.'
        },
        {
          row: 2,
          col: 8,
          type: 'mirror',
          rot: 3,
          hint: 'Place a Mirror at (Row 3, Col 9) rotated "\\" to route Focused Amber into the Master Amber Crystal!'
        },
        {
          row: 3,
          col: 3,
          type: 'mirror',
          rot: 3,
          hint: 'Rotate the mirror at (Row 4, Col 4) to "\\" to steer the upper Cyan beam East into the Upper Cyan Crystal.'
        },
        {
          row: 3,
          col: 6,
          type: 'mirror',
          rot: 2,
          hint: 'Place a Mirror at (Row 4, Col 7) rotated horizontal ("—") to bounce the upper Violet SE beam NE into the Violet Crystal.'
        },
        {
          row: 6,
          col: 2,
          type: 'prism',
          rot: 2,
          hint: 'Place the second Dispersion Prism at (Row 7, Col 3) with its apex pointing South.'
        },
        {
          row: 5,
          col: 2,
          type: 'mirror',
          rot: 1,
          hint: 'Rotate the lower-left mirror at (Row 6, Col 3) to "/" to turn the lower Cyan beam East.'
        },
        {
          row: 5,
          col: 4,
          type: 'lens',
          rot: 2,
          hint: 'Place the second Optical Lens at (Row 6, Col 5) with an E/W axis ("—") to Focus Cyan into the Focused Cyan Crystal.'
        },
        {
          row: 6,
          col: 7,
          type: 'mirror',
          rot: 1,
          hint: 'Place the final Mirror at (Row 7, Col 8) rotated "/" to direct the lower Amber beam North into the Aux Amber Crystal!'
        }
      ]
    }
  ];

  return {
    LEVELS: LEVELS
  };
}));
