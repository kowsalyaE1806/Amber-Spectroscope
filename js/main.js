/**
 * Amber Spectroscope - Main Game Controller
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'amber_spectroscope_save_v1';

  var TOOL_INFO = {
    mirror: {
      name: 'Specular Mirror',
      desc: 'Reflects light beams across 4 angles (|, /, -, \\). Click placed mirrors to rotate 45°.'
    },
    prism: {
      name: 'Dispersion Prism',
      desc: 'Point apex toward a White beam to split it into Amber, Violet, and Cyan wavelengths.'
    },
    lens: {
      name: 'Optical Lens',
      desc: 'Refracts beams within 45° onto its optical axis and Focuses them (required by Final Amber Crystal).'
    },
    remove: {
      name: 'Remove / Recall Tool',
      desc: 'Click any player-placed component on the bench to return it to your inventory. (Or Right-Click anytime.)'
    }
  };

  var Game = {
    currentScreen: 'menu',
    levelIndex: 0,
    cells: {},
    inventory: { mirror: 0, prism: 0, lens: 0 },
    sim: null,
    selectedTool: null,
    ghostRot: 1,
    moves: 0,
    hintsUsed: 0,
    timeLeft: 180,
    score: 0,
    levelScores: { 1: 0, 2: 0, 3: 0 },
    levelStars: { 1: 0, 2: 0, 3: 0 },
    completedLevels: {},
    paused: false,
    ended: false,
    timerId: null,
    rafId: null,
    renderer: null,
    prevActivatedSet: {},
    returnScreenForInstructions: 'menu',

    init: function () {
      this.loadProgress();
      this.cacheElements();
      this.renderer = new root.BoardRenderer(this.el.canvas);
      this.bindEvents();
      this.renderLevelCards();
      this.syncAudioButtons();
      this.showScreen('menu');
      this.startRenderLoop();
    },

    cacheElements: function () {
      this.el = {
        screens: {
          menu: document.getElementById('screen-menu'),
          levels: document.getElementById('screen-levels'),
          instructions: document.getElementById('screen-instructions'),
          game: document.getElementById('screen-game'),
          victory: document.getElementById('screen-victory')
        },
        overlays: {
          pause: document.getElementById('overlay-pause'),
          complete: document.getElementById('overlay-complete'),
          gameover: document.getElementById('overlay-gameover')
        },
        canvas: document.getElementById('optics-canvas'),
        levelGrid: document.getElementById('level-cards-grid'),
        hudCode: document.getElementById('hud-level-code'),
        hudTitle: document.getElementById('hud-level-title'),
        hudScore: document.getElementById('hud-score'),
        hudMoves: document.getElementById('hud-moves'),
        hudTimer: document.getElementById('hud-timer'),
        telemetry: document.getElementById('lab-telemetry'),
        targetPills: document.getElementById('target-status-pills'),
        toolBtns: {
          mirror: document.getElementById('tool-mirror'),
          prism: document.getElementById('tool-prism'),
          lens: document.getElementById('tool-lens'),
          remove: document.getElementById('tool-remove')
        },
        counts: {
          mirror: document.getElementById('count-mirror'),
          prism: document.getElementById('count-prism'),
          lens: document.getElementById('count-lens')
        },
        toolTitle: document.getElementById('selected-tool-title'),
        toolDesc: document.getElementById('selected-tool-desc'),
        ghostRotLabel: document.getElementById('ghost-rot-label'),
        completeTitle: document.getElementById('complete-title'),
        completeBreakdown: document.getElementById('complete-breakdown'),
        completeStars: document.getElementById('complete-stars'),
        gameoverStats: document.getElementById('gameover-stats'),
        victoryStats: document.getElementById('victory-stats'),
        musicButtons: document.querySelectorAll('.js-toggle-music'),
        sfxButtons: document.querySelectorAll('.js-toggle-sfx')
      };
    },

    bindEvents: function () {
      var self = this;

      document.body.addEventListener('pointerdown', function () {
        root.AudioManager.unlock();
      }, { once: true });

      // Menu buttons
      document.getElementById('btn-start-game').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.startLevel(0);
      });
      document.getElementById('btn-open-levels').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.renderLevelCards();
        self.showScreen('levels');
      });
      document.getElementById('btn-open-instructions').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.returnScreenForInstructions = 'menu';
        self.showScreen('instructions');
      });

      // Back buttons
      document.getElementById('btn-levels-back').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.showScreen('menu');
      });
      document.getElementById('btn-instructions-back').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.showScreen(self.returnScreenForInstructions || 'menu');
      });

      // In-game HUD buttons
      document.getElementById('btn-hint').addEventListener('click', function () {
        self.useHint();
      });
      document.getElementById('btn-reset').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.startLevel(self.levelIndex);
      });
      document.getElementById('btn-pause').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.togglePause(true);
      });
      document.getElementById('btn-hud-menu').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.stopTimer();
        self.showScreen('menu');
      });

      // Component palette buttons & drag support
      ['mirror', 'prism', 'lens', 'remove'].forEach(function (tool) {
        var btn = self.el.toolBtns[tool];
        if (!btn) return;
        btn.addEventListener('click', function () {
          root.AudioManager.playClick();
          self.selectTool(self.selectedTool === tool ? null : tool);
        });
        if (tool !== 'remove') {
          btn.addEventListener('dragstart', function (e) {
            if (self.inventory[tool] <= 0) {
              e.preventDefault();
              return;
            }
            self.selectTool(tool);
            e.dataTransfer.setData('text/plain', tool);
          });
        }
      });

      document.getElementById('btn-rotate-tool').addEventListener('click', function () {
        root.AudioManager.playRotate();
        self.ghostRot = (self.ghostRot + 1) % 4;
        self.updateToolPanel();
      });

      // Canvas interactions
      this.el.canvas.addEventListener('mousemove', function (e) {
        if (self.paused || self.ended) return;
        var cell = self.renderer.cellFromPointer(e.clientX, e.clientY);
        self.renderer.hoverCell = cell;
      });
      this.el.canvas.addEventListener('mouseleave', function () {
        self.renderer.hoverCell = null;
      });
      this.el.canvas.addEventListener('click', function (e) {
        if (self.paused || self.ended) return;
        var cell = self.renderer.cellFromPointer(e.clientX, e.clientY);
        if (cell) self.handleCellClick(cell.row, cell.col);
      });
      this.el.canvas.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        if (self.paused || self.ended) return;
        var cell = self.renderer.cellFromPointer(e.clientX, e.clientY);
        if (cell) self.removeAt(cell.row, cell.col);
      });
      this.el.canvas.addEventListener('dragover', function (e) {
        e.preventDefault();
        if (self.paused || self.ended) return;
        self.renderer.hoverCell = self.renderer.cellFromPointer(e.clientX, e.clientY);
      });
      this.el.canvas.addEventListener('drop', function (e) {
        e.preventDefault();
        if (self.paused || self.ended) return;
        var tool = e.dataTransfer.getData('text/plain');
        var cell = self.renderer.cellFromPointer(e.clientX, e.clientY);
        if (tool && cell) {
          self.selectedTool = tool;
          self.handleCellClick(cell.row, cell.col);
        }
      });

      // Pause overlay buttons
      document.getElementById('btn-resume').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.togglePause(false);
      });
      document.getElementById('btn-pause-restart').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.startLevel(self.levelIndex);
      });
      document.getElementById('btn-pause-instructions').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.returnScreenForInstructions = 'game';
        self.showScreen('instructions');
      });
      document.getElementById('btn-pause-menu').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.stopTimer();
        self.showScreen('menu');
      });

      // Complete overlay buttons
      document.getElementById('btn-next-level').addEventListener('click', function () {
        root.AudioManager.playClick();
        if (self.levelIndex + 1 < root.GameLevels.LEVELS.length) {
          self.startLevel(self.levelIndex + 1);
        } else {
          self.showVictoryScreen();
        }
      });
      document.getElementById('btn-complete-replay').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.startLevel(self.levelIndex);
      });
      document.getElementById('btn-complete-menu').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.showScreen('menu');
      });

      // Game over overlay buttons
      document.getElementById('btn-gameover-retry').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.startLevel(self.levelIndex);
      });
      document.getElementById('btn-gameover-levels').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.renderLevelCards();
        self.showScreen('levels');
      });
      document.getElementById('btn-gameover-menu').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.showScreen('menu');
      });

      // Final victory screen buttons
      document.getElementById('btn-victory-replay').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.startLevel(0);
      });
      document.getElementById('btn-victory-levels').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.renderLevelCards();
        self.showScreen('levels');
      });
      document.getElementById('btn-victory-menu').addEventListener('click', function () {
        root.AudioManager.playClick();
        self.showScreen('menu');
      });

      // Audio toggles
      this.el.musicButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          root.AudioManager.setMusic(!root.AudioManager.musicEnabled);
          root.AudioManager.playClick();
          self.syncAudioButtons();
        });
      });
      this.el.sfxButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          root.AudioManager.setSfx(!root.AudioManager.sfxEnabled);
          root.AudioManager.playClick();
          self.syncAudioButtons();
        });
      });

      // Keyboard shortcuts
      window.addEventListener('keydown', function (e) {
        if (self.currentScreen !== 'game') return;
        if (e.key === 'p' || e.key === 'P') {
          if (!self.ended) self.togglePause(!self.paused);
        } else if (e.key === 'r' || e.key === 'R') {
          if (!self.paused && !self.ended) {
            root.AudioManager.playRotate();
            self.ghostRot = (self.ghostRot + 1) % 4;
            self.updateToolPanel();
          }
        } else if (e.key === 'h' || e.key === 'H') {
          if (!self.paused && !self.ended) self.useHint();
        } else if (e.key === 'Escape') {
          self.selectTool(null);
        }
      });

      window.addEventListener('resize', function () {
        if (self.currentScreen === 'game') {
          var lvl = self.getLevel();
          self.renderer.resize(lvl.rows, lvl.cols);
        }
      });
    },

    getLevel: function () {
      return root.GameLevels.LEVELS[this.levelIndex];
    },

    showScreen: function (name) {
      var self = this;
      this.currentScreen = name;
      Object.keys(this.el.screens).forEach(function (k) {
        self.el.screens[k].classList.toggle('active', k === name);
      });
      this.hideAllOverlays();
      if (name === 'game') {
        var lvl = this.getLevel();
        setTimeout(function () {
          self.renderer.resize(lvl.rows, lvl.cols);
        }, 0);
      }
    },

    hideAllOverlays: function () {
      var self = this;
      Object.keys(this.el.overlays).forEach(function (k) {
        self.el.overlays[k].classList.remove('active');
      });
    },

    startLevel: function (index) {
      this.levelIndex = Math.max(0, Math.min(root.GameLevels.LEVELS.length - 1, index));
      var lvl = this.getLevel();

      this.cells = {};
      var self = this;
      lvl.fixedItems.forEach(function (item) {
        var copy = Object.assign({}, item);
        self.cells[root.OpticsEngine.keyOf(copy.row, copy.col)] = copy;
      });

      this.inventory = Object.assign({}, lvl.inventory);
      this.moves = 0;
      this.hintsUsed = 0;
      this.timeLeft = lvl.timeLimit;
      this.paused = false;
      this.ended = false;
      this.prevActivatedSet = {};
      this.renderer.hintTarget = null;

      // Auto-select first available movable tool if any
      if (this.inventory.prism > 0) {
        this.selectTool('prism');
      } else if (this.inventory.lens > 0) {
        this.selectTool('lens');
      } else if (this.inventory.mirror > 0) {
        this.selectTool('mirror');
      } else {
        this.selectTool(null);
      }

      this.showScreen('game');
      this.renderer.resize(lvl.rows, lvl.cols);
      this.el.hudCode.textContent = lvl.code;
      this.el.hudTitle.textContent = lvl.title;
      this.setTelemetry(lvl.briefing, 'info');

      this.runSimulation(false);
      this.updateHUD();
      this.updateToolPanel();
      this.startTimer();
    },

    selectTool: function (tool) {
      if (tool && tool !== 'remove' && this.inventory[tool] <= 0) {
        return;
      }
      this.selectedTool = tool;
      this.renderer.selectedTool = tool;
      this.renderer.ghostRot = this.ghostRot;
      this.updateToolPanel();
    },

    handleCellClick: function (row, col) {
      var key = root.OpticsEngine.keyOf(row, col);
      var existing = this.cells[key];

      if (this.selectedTool === 'remove') {
        this.removeAt(row, col);
        return;
      }

      if (existing) {
        if (existing.rotatable) {
          existing.rot = ((existing.rot || 0) + 1) % 4;
          this.moves++;
          this.renderer.hintTarget = null;
          root.AudioManager.playRotate();
          this.runSimulation(true);
          this.updateHUD();
        } else {
          this.setTelemetry('That laboratory fixture is locked in position.', 'warn');
        }
        return;
      }

      // Empty cell: place selected tool if available
      if (!this.selectedTool) {
        this.setTelemetry('Select a Mirror, Prism, or Optical Lens from the panel first, or click a mounted component to rotate it.', 'info');
        return;
      }

      if (this.inventory[this.selectedTool] <= 0) {
        this.setTelemetry('No remaining ' + this.selectedTool + 's in tray. Right-click a placed component to recall it.', 'warn');
        return;
      }

      this.inventory[this.selectedTool]--;
      this.cells[key] = {
        row: row,
        col: col,
        type: this.selectedTool,
        rot: this.ghostRot,
        rotatable: true,
        movable: true
      };
      this.moves++;
      this.renderer.hintTarget = null;
      root.AudioManager.playPlace();

      if (this.inventory[this.selectedTool] <= 0) {
        this.selectTool(null);
      }

      this.runSimulation(true);
      this.updateHUD();
      this.updateToolPanel();
    },

    removeAt: function (row, col) {
      var key = root.OpticsEngine.keyOf(row, col);
      var existing = this.cells[key];
      if (!existing) return;
      if (!existing.movable) {
        this.setTelemetry('Fixed laboratory fixtures cannot be removed — click to rotate if adjustable.', 'warn');
        return;
      }
      delete this.cells[key];
      this.inventory[existing.type] = (this.inventory[existing.type] || 0) + 1;
      this.moves++;
      this.renderer.hintTarget = null;
      root.AudioManager.playRemove();
      this.runSimulation(true);
      this.updateHUD();
      this.updateToolPanel();
    },

    runSimulation: function (checkVictory) {
      var lvl = this.getLevel();
      this.sim = root.OpticsEngine.simulate({
        rows: lvl.rows,
        cols: lvl.cols,
        cells: this.cells
      });

      // Crystal activation audio feedback
      var newlyActivated = false;
      var nextActivated = {};
      var warningMsg = null;
      var self = this;

      Object.keys(this.sim.targetStates).forEach(function (k) {
        var t = self.sim.targetStates[k];
        if (t.activated) {
          nextActivated[k] = true;
          if (!self.prevActivatedSet[k]) {
            newlyActivated = true;
          }
        } else if (t.warning === 'wrong-color') {
          warningMsg = t.label + ' requires ' + t.requiredColor.toUpperCase() + ' wavelength light.';
        } else if (t.warning === 'needs-focus') {
          warningMsg = t.label + ' requires a FOCUSED beam — pass it through an Optical Lens!';
        }
      });
      this.prevActivatedSet = nextActivated;

      if (newlyActivated && checkVictory && !this.sim.allActivated) {
        root.AudioManager.playCrystal();
      }
      if (warningMsg && checkVictory) {
        this.setTelemetry(warningMsg, 'warn');
      }

      this.renderTargetPills();

      if (checkVictory && this.sim.allActivated && !this.ended) {
        this.handleLevelComplete();
      }
    },

  };

  root.AmberGame = Game;
  document.addEventListener('DOMContentLoaded', function () { Game.init(); });
}(typeof window !== 'undefined' ? window : this));
