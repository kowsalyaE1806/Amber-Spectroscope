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
    "id": 1,
    "code": "EXP-01",
    "title": "Light Basics",
    "subtitle": "Mirror Reflection & Beam Routing",
    "description": "Rotate the fixed lab mirrors and place a movable mirror from the component tray to steer the amber beam around the shielding barrier into the Amber Crystal.",
    "briefing": "Click placed mirrors to rotate them in 45° increments. Select the Mirror in the right panel and click an empty cell to place it.",
    "rows": 7,
    "cols": 10,
    "timeLimit": 180,
    "parMoves": 5,
    "baseScore": 1000,
    "inventory": {
      "mirror": 1,
      "prism": 0,
      "lens": 0
    },
    "fixedItems": [
      {
        "row": 3,
        "col": 0,
        "type": "emitter",
        "dir": 2,
        "color": "amber",
        "locked": true
      },
      {
        "row": 4,
        "col": 8,
        "type": "target",
        "requiredColor": "amber",
        "requiresFocus": false,
        "label": "Amber Crystal",
        "locked": true
      },
      {
        "row": 3,
        "col": 3,
        "type": "mirror",
        "rot": 0,
        "rotatable": true,
        "movable": false
      },
      {
        "row": 1,
        "col": 3,
        "type": "mirror",
        "rot": 2,
        "rotatable": true,
        "movable": false
      },
      {
        "row": 2,
        "col": 5,
        "type": "wall",
        "locked": true
      },
      {
        "row": 3,
        "col": 5,
        "type": "wall",
        "locked": true
      },
      {
        "row": 4,
        "col": 5,
        "type": "wall",
        "locked": true
      },
      {
        "row": 4,
        "col": 3,
        "type": "wall",
        "locked": true
      },
      {
        "row": 1,
        "col": 1,
        "type": "wall",
        "locked": true
      },
      {
        "row": 5,
        "col": 1,
        "type": "wall",
        "locked": true
      }
    ],
    "solution": [
      {
        "row": 3,
        "col": 3,
        "type": "mirror",
        "rot": 1,
        "hint": "Click the lower mirror at (Row 4, Col 4) once to set it to \"/\" so the amber beam reflects straight North."
      },
      {
        "row": 1,
        "col": 3,
        "type": "mirror",
        "rot": 1,
        "hint": "Rotate the upper mirror at (Row 2, Col 4) to \"/\" so the northward beam turns East above the barrier."
      },
      {
        "row": 1,
        "col": 8,
        "type": "mirror",
        "rot": 3,
        "hint": "Place your movable Mirror at (Row 2, Col 9) and rotate it to \"\\\" to direct the beam South into the Amber Crystal."
      }
    ]
  }
];

  return {
    LEVELS: LEVELS
  };
}));
