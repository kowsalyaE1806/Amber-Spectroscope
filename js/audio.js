/**
 * Amber Spectroscope - Web Audio Synthesizer & Ambient Lab Music Engine
 * Generates crisp optical SFX and atmospheric laboratory background music
 * with zero external audio network dependencies.
 */
(function (root) {
  'use strict';

  var AudioManager = {
    ctx: null,
    masterGain: null,
    musicGain: null,
    sfxGain: null,
    musicEnabled: true,
    sfxEnabled: true,
    musicTimer: null,
    stepIndex: 0,
    initialized: false,

    init: function () {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(function () {});
        }
        return;
      }
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.8;
        this.masterGain.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = this.musicEnabled ? 0.16 : 0;
        this.musicGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = this.sfxEnabled ? 0.45 : 0;
        this.sfxGain.connect(this.masterGain);

        this.initialized = true;
        if (this.musicEnabled) {
          this.startMusic();
        }
      } catch (e) {
        // AudioContext blocked or unavailable
      }
    },

    unlock: function () {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(function () {});
      }
    },

    setMusic: function (enabled) {
      this.musicEnabled = Boolean(enabled);
      this.init();
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(this.musicEnabled ? 0.16 : 0, this.ctx.currentTime, 0.08);
      }
      if (this.musicEnabled && !this.musicTimer) {
        this.startMusic();
      } else if (!this.musicEnabled && this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    },

    setSfx: function (enabled) {
      this.sfxEnabled = Boolean(enabled);
      this.init();
      if (this.sfxGain && this.ctx) {
        this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? 0.45 : 0, this.ctx.currentTime, 0.05);
      }
    },

    startMusic: function () {}
  };

  root.AudioManager = AudioManager;
}(typeof window !== 'undefined' ? window : this));
