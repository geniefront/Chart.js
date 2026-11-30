import { bounds, breaches, targetBand } from './band.mjs';
import { samples } from '/samples.mjs';

const form = document.querySelector('#range-form');
const low = document.querySelector('#low');
const high = document.querySelector('#high');
const status = document.querySelector('#range-status');
const chart = new window.Chart(document.querySelector('#latency'), {
    type: 'line',
    plugins: [targetBand],
    data: {
        labels: samples.map((sample) => sample.time),
        datasets: [{
            label: 'Latency (ms)',
            data: samples.map((sample) => sample.ms),
            borderColor: '#2354bf',
            pointRadius: 4,
            tension: 0.17,
        }],
    },
    options: {
        animation: false,
        maintainAspectRatio: false,
        scales: { y: { min: 0, max: 320 } },
        plugins: { targetBand: { low: 80, high: 160 } },
    },
});

const direction = document.querySelector('#direction');
const rows = document.querySelector('#breach-rows');
const breachStatus = document.querySelector('#breach-status');
const sampleStatus = document.querySelector('#sample-status');
let currentRange;

function renderBreaches() {
    const matches = breaches(samples, currentRange);
    const visible = direction.value === 'All'
        ? matches
        : matches.filter((sample) => sample.direction === direction.value);

    rows.replaceChildren();
    breachStatus.textContent = `Showing ${visible.length} of ${matches.length} breaches.`;
    sampleStatus.textContent = '';
    chart.setActiveElements([]);
    chart.update('none');
    for (const sample of visible) {
        const row = rows.insertRow();
        row.insertCell().textContent = sample.time;
        row.insertCell().textContent = `${sample.ms} ms`;
        row.insertCell().textContent = sample.direction;
        const button = document.createElement('button');
        button.textContent = 'Highlight';
        button.setAttribute('aria-label', `Highlight ${sample.time}`);
        button.addEventListener('click', () => {
            chart.setActiveElements([{ datasetIndex: 0, index: sample.index }]);
            chart.update('none');
            sampleStatus.textContent = `Selected ${sample.time}, ${sample.ms} ms.`;
        });
        row.insertCell().appendChild(button);
    }
}

direction.addEventListener('change', renderBreaches);

function showRange(range) {
    Object.assign(chart.options.plugins.targetBand, range);
    status.textContent = `Target range: ${range.low} ms to ${range.high} ms.`;
    currentRange = range;
    renderBreaches();
}

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const range = bounds(low.valueAsNumber, high.valueAsNumber);
    if (!range) {
        status.textContent = 'Enter a lower target that is below the upper target.';
        return;
    }
    showRange(range);
});

showRange({ low: 80, high: 160 });