/**
 * Data class representing a single BMI tracking record.
 */
class BmiTracking {
    /**
     * @param {string|Date} date - The date when BMI was tracked
     * @param {number} bmi - The Body Mass Index value
     * @param {number} [weightKg] - Weight in kg (optional)
     * @param {number} [heightCm] - Height in cm (optional)
     */
    constructor(date, bmi, weightKg = null, heightCm = null) {
        this.date = typeof date === 'string' ? new Date(date) : date;
        this.bmi = bmi !== null && bmi !== '' && Number.isFinite(Number(bmi)) && Number(bmi) > 0 ? Number(bmi) : null;
        this.weightKg = weightKg !== null ? Number(weightKg) : null;
        this.heightCm = heightCm !== null ? Number(heightCm) : null;
    }

    get formattedDate() {
        if (isNaN(this.date.getTime())) {
            return '–';
        }
        return this.date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    get formattedBmi() {
        return this.bmi === null ? '–' : this.bmi.toFixed(1);
    }

    get category() {
        if (this.bmi === null) return '–';
        if (this.bmi < 18.5) return 'Underweight';
        if (this.bmi < 25.0) return 'Normal';
        if (this.bmi < 30.0) return 'Overweight';
        return 'Obese';
    }

    get categoryCssClass() {
        if (this.bmi === null) return '';
        if (this.bmi < 18.5) return 'badge-underweight';
        if (this.bmi < 25.0) return 'badge-normal';
        if (this.bmi < 30.0) return 'badge-overweight';
        return 'badge-obese';
    }
}

/** Load the same entries used by the table, sorted oldest first. */
function toTrackings(entries) {
    return entries.map(entry => new BmiTracking(entry.createdAt, entry.bmi, entry.weightKg, entry.heightCm))
        .filter(entry => Number.isFinite(entry.date.getTime()))
        .sort((a, b) => a.date - b.date);
}

let dashboardRequest = 0;
async function initDashboard() {
    const root = document.querySelector('.dashboard-wrapper');
    if (!root) return;
    const request = ++dashboardRequest;
    const status = root.querySelector('#dashboard-status');
    status.textContent = 'Daten werden geladen …';
    try {
        const trackings = toTrackings(await BmiStorage.getEntries());
        if (!root.isConnected || request !== dashboardRequest) return;
        renderOverviewStats(trackings);
        renderTrackingsTable(trackings);
        renderChart(trackings);
        status.textContent = trackings.length ? '' : 'Noch keine Einträge vorhanden. Speichere zuerst deine Größe in den Einstellungen und ein Gewicht unter forms.';
    } catch (error) {
        if (!root.isConnected || request !== dashboardRequest) return;
        renderOverviewStats([]);
        renderTrackingsTable([]);
        renderChart([]);
        status.textContent = `Daten konnten nicht geladen werden: ${error.message}`;
    }
}

/**
 * Renders high-level summary statistics.
 * @param {BmiTracking[]} trackings
 */
function renderOverviewStats(trackings) {
    for (const id of ['latest-bmi', 'latest-date', 'bmi-trend', 'bmi-change']) {
        document.getElementById(id).textContent = '–';
    }
    const category = document.getElementById('latest-category');
    category.textContent = '–';
    category.className = 'stat-subtext';
    document.getElementById('tracking-count').textContent = `${trackings.length} trackings recorded`;
    if (trackings.length === 0) return;

    const latest = trackings[trackings.length - 1];
    const previous = trackings.length > 1 ? trackings[trackings.length - 2] : null;

    const latestBmiEl = document.getElementById('latest-bmi');
    const latestCategoryEl = document.getElementById('latest-category');
    const latestDateEl = document.getElementById('latest-date');
    const trackingCountEl = document.getElementById('tracking-count');
    const bmiTrendEl = document.getElementById('bmi-trend');
    const bmiChangeEl = document.getElementById('bmi-change');

    if (latestBmiEl) latestBmiEl.textContent = latest.formattedBmi;
    if (latestCategoryEl) {
        latestCategoryEl.textContent = latest.category;
        latestCategoryEl.className = `badge ${latest.categoryCssClass}`;
    }
    if (latestDateEl) latestDateEl.textContent = latest.formattedDate;
    if (trackingCountEl) trackingCountEl.textContent = `${trackings.length} trackings recorded`;

    if (previous && latest.bmi !== null && previous.bmi !== null && bmiTrendEl && bmiChangeEl) {
        const diff = latest.bmi - previous.bmi;
        const sign = diff > 0 ? '+' : '';
        bmiTrendEl.textContent = diff < 0 ? 'Decreasing' : diff > 0 ? 'Increasing' : 'Stable';
        bmiChangeEl.textContent = `${sign}${diff.toFixed(1)} since last entry`;
    }
}

/**
 * Populates the table of recent trackings.
 * @param {BmiTracking[]} trackings
 */
function renderTrackingsTable(trackings) {
    const tbody = document.getElementById('recent-trackings-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    // Show newest first in table
    const sortedTrackings = [...trackings].reverse();

    sortedTrackings.forEach((entry) => {
        const row = document.createElement('tr');

        const dateCell = document.createElement('td');
        dateCell.textContent = entry.formattedDate;
        row.appendChild(dateCell);

        const bmiCell = document.createElement('td');
        const bmiStrong = document.createElement('strong');
        bmiStrong.textContent = entry.formattedBmi;
        bmiCell.appendChild(bmiStrong);
        row.appendChild(bmiCell);

        const categoryCell = document.createElement('td');
        const categoryBadge = document.createElement('span');
        categoryBadge.className = `badge ${entry.categoryCssClass}`;
        categoryBadge.textContent = entry.category;
        categoryCell.appendChild(categoryBadge);
        row.appendChild(categoryCell);

        const weightCell = document.createElement('td');
        weightCell.textContent = entry.weightKg !== null ? `${entry.weightKg} kg` : '–';
        row.appendChild(weightCell);

        tbody.appendChild(row);
    });
}

/**
 * Renders the BMI progression chart.
 * @param {BmiTracking[]} trackings
 */
/** Farbe aus dem aktiven Farbschema (src/shared/themes.css), sonst der bisherige Wert. */
function themeColor(name, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
}

function renderChart(trackings) {
    const canvas = document.getElementById('myChart');
    if (!canvas || typeof Chart === 'undefined') return;

    Chart.getChart(canvas)?.destroy();
    const validBmis = trackings.filter(t => t.bmi !== null).map(t => t.bmi);
    if (!validBmis.length) return;
    const labels = trackings.map((t) => t.formattedDate);
    const bmiValues = trackings.map((t) => t.bmi);
    const lineColor = themeColor('--th-chart-line', '#2563eb');
    const textColor = themeColor('--th-chart-text', Chart.defaults.color);
    const gridColor = themeColor('--th-chart-grid', Chart.defaults.borderColor);
    const axis = { ticks: { color: textColor }, grid: { color: gridColor } };

    new Chart(canvas, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'BMI History',
                    data: bmiValues,
                    borderColor: lineColor,
                    backgroundColor: themeColor('--th-chart-fill', 'rgba(37, 99, 235, 0.1)'),
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3,
                    pointBackgroundColor: lineColor,
                    pointBorderColor: themeColor('--th-surface', '#ffffff'),
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    min: Math.floor(Math.min(...validBmis) - 2),
                    max: Math.ceil(Math.max(...validBmis) + 2),
                    ticks: {
                        stepSize: 1,
                        color: textColor
                    },
                    grid: axis.grid,
                    title: {
                        display: true,
                        text: 'BMI',
                        color: textColor
                    }
                },
                x: {
                    ticks: axis.ticks,
                    grid: axis.grid,
                    title: {
                        display: true,
                        text: 'Tracked Date',
                        color: textColor
                    }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: { color: textColor }
                },
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return ` BMI: ${context.parsed.y}`;
                        }
                    }
                }
            }
        }
    });
}

// Initialize on DOM load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard, { once: true });
} else {
    initDashboard();
}

// Refresh when another page/tab updates local storage, without accumulating listeners.
window.bmiDashboardEvents?.abort();
window.bmiDashboardEvents = new AbortController();
const dashboardRoot = document.querySelector('.dashboard-wrapper');
window.addEventListener('storage', () => {
    if (dashboardRoot?.isConnected) initDashboard();
}, { signal: window.bmiDashboardEvents.signal });

// Export for module/test environments if supported
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BmiTracking, toTrackings, initDashboard };
}