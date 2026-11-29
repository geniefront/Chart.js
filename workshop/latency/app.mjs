import { bounds, targetBand } from './band.mjs';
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

function showRange(range) {
    Object.assign(chart.options.plugins.targetBand, range);
    chart.update();
    status.textContent = `Target range: ${range.low} - ${range.high} ms.`;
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