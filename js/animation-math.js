/**
 * Hotel LN Courtyard — Pure Animation & Motion Math Helpers
 * Decoupled from DOM so physics/easing calculations are unit-testable via node:test.
 */

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (typeof window !== 'undefined') {
    window.LNMotion = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  /**
   * Linear interpolation for smooth cursor trailing.
   */
  function lerp(start, end, factor) {
    return start + (end - start) * clamp(factor, 0, 1);
  }

  /**
   * Compute normalized scroll progress in [0, 1].
   */
  function computeScrollProgress(scrollY, scrollHeight, viewportHeight) {
    const scrollable = scrollHeight - viewportHeight;
    if (scrollable <= 0) return 0;
    return clamp(scrollY / scrollable, 0, 1);
  }

  /**
   * Compute subtle 3D perspective tilt angles (deg) from cursor position inside an element box.
   */
  function computeTiltAngles(clientX, clientY, rect, maxDeg) {
    const limit = typeof maxDeg === 'number' ? maxDeg : 6;
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return { rotateX: 0, rotateY: 0 };
    }
    const normX = clamp((clientX - rect.left) / rect.width, 0, 1) * 2 - 1;
    const normY = clamp((clientY - rect.top) / rect.height, 0, 1) * 2 - 1;
    return {
      rotateX: Number((-normY * limit).toFixed(2)),
      rotateY: Number((normX * limit).toFixed(2)),
    };
  }

  /**
   * Compute subtle magnetic translation offset (px) for CTA buttons.
   */
  function computeMagneticOffset(clientX, clientY, rect, maxPx) {
    const limit = typeof maxPx === 'number' ? maxPx : 6;
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      return { x: 0, y: 0 };
    }
    const normX = clamp((clientX - rect.left) / rect.width, 0, 1) * 2 - 1;
    const normY = clamp((clientY - rect.top) / rect.height, 0, 1) * 2 - 1;
    return {
      x: Number((normX * limit).toFixed(2)),
      y: Number((normY * limit).toFixed(2)),
    };
  }

  return {
    clamp,
    lerp,
    computeScrollProgress,
    computeTiltAngles,
    computeMagneticOffset,
  };
});
