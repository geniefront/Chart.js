import assert from 'node:assert/strict';
import test from 'node:test';
import { bounds, breaches, targetBand } from './band.mjs';

test('requires two finite bounds in ascending order', () => {
    assert.deepEqual(bounds(80, 160), { low: 80, high: 160 });
    assert.equal(bounds(160, 80), null);
    assert.equal(bounds(3, 3), null);
    assert.equal(bounds(Infinity, 10), null);
    assert.equal(bounds(-Infinity, 10), null);
    assert.equal(bounds(NaN, 10), null);
});

test('identifies samples that are outside the target range', () => {
    const samples = [
        { time: '2023-01-01T00:00:00Z', ms: 50, index: 0 },
        { time: '2023-01-01T00:01:00Z', ms: 120, index: 1 },
        { time: '2023-01-01T00:02:00Z', ms: 250, index: 2 },
    ];
    const range = { low: 80, high: 160 };
    const result = breaches(samples, range);
    assert.deepEqual(result, [
        { time: '2023-01-01T00:00:00Z', ms: 50, index: 0, direction: 'Below' },
        { time: '2023-01-01T00:02:00Z', ms: 250, index: 2, direction: 'Above' },
    ]);
});

test('uses inclusive bounds and preserves the sample index', () => {
    const samples = [70, 80, 160, 200, null].map((ms) => ({ms}));
    assert.deepEqual(breaches(samples, {low: 80, high: 160}), [
        {ms: 70, index: 0, direction: 'Below'},
        {ms: 200, index: 3, direction: 'Above'},
    ]);
    assert.deepEqual(breaches(samples, {low: 160, high: 80}), []);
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