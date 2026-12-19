/**
 * Amber Spectroscope - Canvas Board Renderer & Visual Effects
 */
(function (root) {
  'use strict';

  var BEAM_COLORS = {
    amber: { core: '#fff3c4', mid: '#ffb300', glow: 'rgba(255, 179, 0, 0.65)' },
    white: { core: '#ffffff', mid: '#e2e8f0', glow: 'rgba(226, 232, 240, 0.55)' },
    cyan: { core: '#e0faff', mid: '#00e5ff', glow: 'rgba(0, 229, 255, 0.65)' },
    violet: { core: '#fae8ff', mid: '#d946ef', glow: 'rgba(217, 70, 239, 0.65)' }
  };

  function BoardRenderer(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rows = 7;
    this.cols = 10;
    this.cellSize = 64;
    this.padLeft = 34;
    this.padTop = 30;
    this.hoverCell = null;
    this.hintTarget = null;
    this.selectedTool = null;
    this.time = 0;
  }

  BoardRenderer.prototype.resize = function (rows, cols) {
    this.rows = rows;
    this.cols = cols;
    var parent = this.canvas.parentElement;
    var maxW = parent ? Math.max(380, parent.clientWidth - 16) : 720;
    var maxH = Math.max(320, window.innerHeight - 250);
    var sizeByW = Math.floor((maxW - this.padLeft - 16) / cols);
    var sizeByH = Math.floor((maxH - this.padTop - 16) / rows);
    this.cellSize = Math.max(38, Math.min(72, sizeByW, sizeByH));

    var cssW = this.padLeft + cols * this.cellSize + 14;
    var cssH = this.padTop + rows * this.cellSize + 14;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.style.width = cssW + 'px';
    this.canvas.style.height = cssH + 'px';
    this.canvas.width = Math.floor(cssW * dpr);
    this.canvas.height = Math.floor(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cssWidth = cssW;
    this.cssHeight = cssH;
  };

  BoardRenderer.prototype.cellFromPointer = function (clientX, clientY) {
    var rect = this.canvas.getBoundingClientRect();
    var x = clientX - rect.left - this.padLeft;
    var y = clientY - rect.top - this.padTop;
    if (x < 0 || y < 0) return null;
    var col = Math.floor(x / this.cellSize);
    var row = Math.floor(y / this.cellSize);
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return null;
    return { row: row, col: col };
  };

  BoardRenderer.prototype.cellCenter = function (row, col) {
    return {
      x: this.padLeft + (col + 0.5) * this.cellSize,
      y: this.padTop + (row + 0.5) * this.cellSize
    };
  };

  BoardRenderer.prototype.render = function (state, timestamp) {
    this.time = (timestamp || 0) * 0.001;
    var ctx = this.ctx;
    var s = this.cellSize;
    var w = this.cssWidth || this.canvas.width;
    var h = this.cssHeight || this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Optical bench base plate
    this.drawBenchGrid(ctx, s);

    // Hover & Hint indicators beneath beams
    if (this.hoverCell) {
      this.drawHoverCell(ctx, s, state.cells);
    }
    if (this.hintTarget) {
      this.drawHintHighlight(ctx, s, this.hintTarget);
    }

    // Light Beams (drawn below component housings' top glass highlights, above grid)
    if (state.sim && state.sim.segments) {
      this.drawBeams(ctx, state.sim.segments);
    }

    // Components
    var self = this;
    Object.keys(state.cells).forEach(function (k) {
      var item = state.cells[k];
      if (!item) return;
      var tState = state.sim && state.sim.targetStates ? state.sim.targetStates[k] : null;
      self.drawComponent(ctx, item, s, tState, false);
    });

    // Interaction sparkles (dispersion, reflection, focus)
    if (state.sim && state.sim.events) {
      this.drawEvents(ctx, state.sim.events);
    }
  };

  BoardRenderer.prototype.drawBenchGrid = function (ctx, s) {
    var x0 = this.padLeft;
    var y0 = this.padTop;
    var bw = this.cols * s;
    var bh = this.rows * s;

    // Bench background
    var grad = ctx.createLinearGradient(x0, y0, x0 + bw, y0 + bh);
    grad.addColorStop(0, '#071427');
    grad.addColorStop(1, '#050e1c');
    ctx.fillStyle = grad;
    ctx.strokeStyle = 'rgba(255, 179, 0, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x0, y0, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    // Grid lines & optical mounting holes
    ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (var c = 0; c < this.cols; c++) {
      var cx = x0 + (c + 0.5) * s;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
      ctx.fillText(String(c + 1), cx, y0 - 14);
      if (c > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0 + c * s, y0);
        ctx.lineTo(x0 + c * s, y0 + bh);
        ctx.stroke();
      }
    }

    for (var r = 0; r < this.rows; r++) {
      var cy = y0 + (r + 0.5) * s;
      ctx.fillStyle = 'rgba(148, 163, 184, 0.72)';
      ctx.fillText('R' + (r + 1), x0 - 17, cy);
      if (r > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + r * s);
        ctx.lineTo(x0 + bw, y0 + r * s);
        ctx.stroke();
      }
    }

    // Optical table threaded pinholes
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    for (var rr = 0; rr < this.rows; rr++) {
      for (var cc = 0; cc < this.cols; cc++) {
        var center = this.cellCenter(rr, cc);
        ctx.beginPath();
        ctx.arc(center.x, center.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  BoardRenderer.prototype.drawHoverCell = function (ctx, s, cells) {
    var r = this.hoverCell.row;
    var c = this.hoverCell.col;
    var x = this.padLeft + c * s;
    var y = this.padTop + r * s;
    var key = r + ',' + c;
    var occupied = cells[key];

    ctx.save();
    if (this.selectedTool === 'remove') {
      ctx.fillStyle = occupied && occupied.movable ? 'rgba(239, 68, 68, 0.18)' : 'rgba(148, 163, 184, 0.08)';
      ctx.strokeStyle = occupied && occupied.movable ? '#f87171' : 'rgba(148, 163, 184, 0.35)';
    } else if (this.selectedTool && !occupied) {
      ctx.fillStyle = 'rgba(255, 179, 0, 0.12)';
      ctx.strokeStyle = 'rgba(255, 179, 0, 0.65)';
    } else {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    }
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 2, y + 2, s - 4, s - 4);
    ctx.fillRect(x + 2, y + 2, s - 4, s - 4);

    if (this.selectedTool && this.selectedTool !== 'remove' && !occupied) {
      ctx.globalAlpha = 0.45;
      this.drawComponent(ctx, {
        row: r,
        col: c,
        type: this.selectedTool,
        rot: this.ghostRot || 0,
        movable: true
      }, s, null, true);
    }
    ctx.restore();
  };

  BoardRenderer.prototype.drawHintHighlight = function (ctx, s, hint) {
    var x = this.padLeft + hint.col * s;
    var y = this.padTop + hint.row * s;
    var pulse = 0.55 + 0.45 * Math.sin(this.time * 5);

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 213, 79, ' + (0.45 + 0.5 * pulse) + ')';
    ctx.fillStyle = 'rgba(255, 179, 0, ' + (0.08 + 0.1 * pulse) + ')';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, s - 6, s - 6, 8);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.globalAlpha = 0.48;
    this.drawComponent(ctx, {
      row: hint.row,
      col: hint.col,
      type: hint.type,
      rot: hint.rot,
      movable: true
    }, s, null, true);
    ctx.restore();
  };

  BoardRenderer.prototype.drawBeams = function (ctx, segments) {
    var self = this;
    ctx.save();
    ctx.lineCap = 'round';

    // Outer glow pass
    segments.forEach(function (seg) {
      var p1 = self.cellCenter(seg.r1, seg.c1);
      var p2 = self.cellCenter(seg.r2, seg.c2);
      var palette = BEAM_COLORS[seg.color] || BEAM_COLORS.amber;

      ctx.strokeStyle = palette.glow;
      ctx.shadowColor = palette.mid;
      ctx.shadowBlur = seg.focused ? 22 : 14;
      ctx.lineWidth = seg.focused ? 10 : 6.5;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    });

    // Bright core pass
    ctx.shadowBlur = 0;
    segments.forEach(function (seg) {
      var p1 = self.cellCenter(seg.r1, seg.c1);
      var p2 = self.cellCenter(seg.r2, seg.c2);
      var palette = BEAM_COLORS[seg.color] || BEAM_COLORS.amber;

      ctx.strokeStyle = palette.core;
      ctx.lineWidth = seg.focused ? 3.8 : 2.3;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      // Animated photon pulse traveling along segment
      var t = (self.time * 1.65) % 1;
      var px = p1.x + (p2.x - p1.x) * t;
      var py = p1.y + (p2.y - p1.y) * t;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, seg.focused ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  };

  BoardRenderer.prototype.drawEvents = function () {};
  BoardRenderer.prototype.drawComponent = function () {};

  root.BoardRenderer = BoardRenderer;
}(typeof window !== 'undefined' ? window : this));
