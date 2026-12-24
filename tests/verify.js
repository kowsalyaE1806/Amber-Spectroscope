const assert = require('assert');
const fs = require('fs');
const path = require('path');

const baseDir = path.resolve(__dirname, '..');
const optics = require(path.join(baseDir, 'js/optics.js'));
const { LEVELS } = require(path.join(baseDir, 'js/levels.js'));

assert.strictEqual(LEVELS.length, 6, 'Must have 6 playable levels');

let sim = optics.simulate({
  rows: 3, cols: 3,
  cells: {
    '1,0': { row: 1, col: 0, type: 'emitter', dir: 2, color: 'amber' },
    '1,1': { row: 1, col: 1, type: 'mirror', rot: 1 },
    '0,1': { row: 0, col: 1, type: 'target', requiredColor: 'amber', requiresFocus: false }
  }
});
assert.strictEqual(sim.allActivated, true, 'Mirror / should reflect E -> N');

sim = optics.simulate({
  rows: 5, cols: 5,
  cells: {
    '2,0': { row: 2, col: 0, type: 'emitter', dir: 2, color: 'white' },
    '2,2': { row: 2, col: 2, type: 'prism', rot: 3 },
    '1,3': { row: 1, col: 3, type: 'target', requiredColor: 'amber', requiresFocus: false },
    '2,3': { row: 2, col: 3, type: 'target', requiredColor: 'violet', requiresFocus: false },
    '3,3': { row: 3, col: 3, type: 'target', requiredColor: 'cyan', requiresFocus: false }
  }
});
assert.strictEqual(sim.allActivated, true, 'Prism should split White into Amber, Violet, Cyan');

sim = optics.simulate({
  rows: 5, cols: 5,
  cells: {
    '3,0': { row: 3, col: 0, type: 'emitter', dir: 1, color: 'amber' },
    '2,1': { row: 2, col: 1, type: 'lens', rot: 2 },
    '2,3': { row: 2, col: 3, type: 'target', requiredColor: 'amber', requiresFocus: true }
  }
});
assert.strictEqual(sim.allActivated, true, 'Lens E/W should refract NE -> E and focus beam');

sim = optics.simulate({
  rows: 3, cols: 4,
  cells: {
    '1,0': { row: 1, col: 0, type: 'emitter', dir: 2, color: 'amber' },
    '1,3': { row: 1, col: 3, type: 'target', requiredColor: 'amber', requiresFocus: true }
  }
});
assert.strictEqual(sim.allActivated, false, 'Unfocused beam must not activate focused crystal');

LEVELS.forEach(lvl => {
  const cells = {};
  lvl.fixedItems.forEach(item => { cells[optics.keyOf(item.row, item.col)] = { ...item }; });
  assert.strictEqual(optics.simulate({ rows: lvl.rows, cols: lvl.cols, cells }).allActivated, false);
  const inv = { ...lvl.inventory };
  lvl.solution.forEach(step => {
    const k = optics.keyOf(step.row, step.col);
    if (cells[k]) cells[k].rot = step.rot;
    else {
      inv[step.type]--;
      assert(inv[step.type] >= 0);
      cells[k] = { row: step.row, col: step.col, type: step.type, rot: step.rot, rotatable: true, movable: true };
    }
  });
  assert.strictEqual(optics.simulate({ rows: lvl.rows, cols: lvl.cols, cells }).allActivated, true);
});

const html = fs.readFileSync(path.join(baseDir, 'index.html'), 'utf8');
const mainJs = fs.readFileSync(path.join(baseDir, 'js/main.js'), 'utf8');
const re = /getElementById\(['"]([^'"]+)['"]\)/g;
let m;
while ((m = re.exec(mainJs)) !== null) {
  assert(html.includes('id="' + m[1] + '"'), 'Missing DOM id=' + m[1]);
}

console.log('ALL TESTS PASSED!');
