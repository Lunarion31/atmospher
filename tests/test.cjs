const test = require('node:test');
const assert = require('node:assert/strict');
const { materials, defaults, parameters } = require('..');

test('approved End material stays fixed', () => {
  assert.deepEqual(materials.red, {
    tint: [1, 0.065, 0.085, 0.96], glow: 0.17, thickness: 1, rounding: 1, gap: 1
  });
  assert.ok(Object.isFrozen(materials.red) && Object.isFrozen(materials.red.tint));
});
test('lab and library share immutable optical defaults', () => {
  assert.deepEqual(defaults, {
    ior: 1.5, thick: 34, round: 48, profile: 3.2, gap: 14, disp: 0.012,
    frost: 0, refl: 1, key: 0, keySize: 12, absorb: 0.002, sun: 0,
    shadows: 1, sunSize: 1, sunH: 1600, merge: 0, spectrum: 0, edge: 0, bounces: 5, sharp: 0, rim: 0
  });
  assert.ok(Object.isFrozen(defaults) && parameters.every(Object.isFrozen));
});

test('Atmosphere Smoke stays fixed and its color variants share the same optics', () => {
  const optics = { glow: 0, thickness: 2, rounding: 0.8, gap: 3 };
  assert.deepEqual(materials.smoke, { tint: [0.32, 0.32, 0.35, 0.55], ...optics });
  for (const preset of [materials.smoke, materials.ice, materials.amber]) {
    const { tint, ...profile } = preset;
    assert.deepEqual(profile, optics);
    assert.ok(Object.isFrozen(preset) && Object.isFrozen(tint));
  }
});

test('browser zoom increases resolution within the drawing budget', () => {
  const { pixelRatio } = require('..');
  assert.equal(pixelRatio(900,700,1),1);
  assert.equal(pixelRatio(900,700,3),3);
  assert.equal(pixelRatio(390,760,5),4);
  assert.equal(pixelRatio(1920,1080,4),2);
  assert.equal(pixelRatio(2560,1440,2),2);
});

test('Cauchy fit preserves nd and the specified Abbe number', () => {
  const { dispersionIndices } = require('..');
  for (const V of [20, 60, 90]) {
    const [c,d,f] = dispersionIndices(1.5,V);
    assert.ok(c < d && d < f);
    assert.equal(d,1.5);
    assert.ok(Math.abs((d-1)/(f-c) - V) < 1e-9);
  }
  assert.deepEqual(dispersionIndices(1,60),[1,1,1]);
  assert.throws(()=>dispersionIndices(1.5,0),RangeError);
});
