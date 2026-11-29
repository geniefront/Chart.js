export function bounds(low, high) {
    return Number.isFinite(low) && Number.isFinite(high) && low < high
        ? { low, high }
        : null;
}

export const targetBand = {
    id: 'targetBand',
    beforeDatasetsDraw(chart, _args, options) {
        const range = bounds(options.low, options.high);
        const y = chart.scales.y;
        if (!range || !y) return;

        const {ctx, chartArea: area} = chart;
        const low = Math.min(area.bottom, Math.max(area.top, y.getPixelForValue(range.low)));
        const high = Math.min(area.bottom, Math.max(area.top, y.getPixelForValue(range.high)));
        const top = Math.min(low, high);
        const height = Math.abs(high - low);
        if (height === 0) return;

        ctx.save();
        ctx.fillStyle = options.fill ?? 'rgba(32, 177, 142, 0.18)';
        ctx.fillRect(area.left, top, area.right - area.left, height);
        ctx.restore();
    },
};