import assert from 'node:assert/strict';
import test from 'node:test';
import { bounds, targetBand } from './band.mjs';

test('requires two finite bounds in ascending order', () => {
    assert.deepEqual(bounds(80, 160), { low: 80, high: 160 });
    assert.equal(bounds(160, 80), null);
    assert.equal(bounds(3, 3), null);
    assert.equal(bounds(Infinity, 10), null);
    assert.equal(bounds(-Infinity, 10), null);
    assert.equal(bounds(NaN, 10), null);
});

test('draws clipped geometry without leaking the canvas style', () => {
    const calls = [];
    const ctx = {
        save() { calls.push('save'); },
        fillRect(...args) { calls.push(args); },
        restore() { calls.push('restore'); },
    };
    const chart = {
        ctx,
        chartArea: { left: 20, right: 120, top: 10, bottom: 90 },
        scales: { y: { getPixelForValue: (value) => 100 - value } },
    };
    targetBand.beforeDatasetsDraw(chart, null, { low: 20, high: 110 });
    assert.deepEqual(calls, ['save', [20, 10, 100, 70], 'restore']);
    assert.equal(ctx.fillStyle, 'rgba(32, 177, 142, 0.18)');
    calls.length = 0;
    targetBand.beforeDatasetsDraw(chart, {}, { low: 110, high: 120 });
    assert.deepEqual(calls, []);
});