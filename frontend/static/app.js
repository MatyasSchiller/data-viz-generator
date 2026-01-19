const API_URL = 'http://localhost:8000';

let ageChart = null;
let countryChart = null;

async function updateDashboard() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        const data = await response.json();

        document.getElementById('status').textContent = `Összesen: ${data.total || 0} felhasználó`;

        renderAgeChart(data.age_dist);
        renderCountryChart(data.country_dist);
    } catch (error) {
        console.error('Hiba az adatok lekérésekor:', error);
    }
}

function renderAgeChart(ageDist) {
    const ctx = document.getElementById('ageChart').getContext('2d');
    const labels = ["18-30", "31-45", "46-60", "61+"];
    const values = labels.map(label => ageDist[label] || 0);

    if (ageChart) ageChart.destroy();

    ageChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Felhasználók száma',
                data: values,
                backgroundColor: '#fcee0a', // CP Yellow
                borderColor: '#ff003c', // CP Red
                borderWidth: 2,
                borderRadius: 0,
                hoverBackgroundColor: '#ff003c',
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: '#fcee0a', font: { family: 'Rajdhani', size: 14, weight: 'bold' } }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#fcee0a', stepSize: 1 },
                    grid: { color: 'rgba(252, 238, 10, 0.1)' }
                },
                x: {
                    ticks: { color: '#fcee0a' },
                    grid: { display: false }
                }
            }
        }
    });
}

function renderCountryChart(countryDist) {
    const ctx = document.getElementById('countryChart').getContext('2d');
    const labels = Object.keys(countryDist);
    const values = Object.values(countryDist);

    if (countryChart) countryChart.destroy();

    countryChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: [
                    '#ff003c', // Red
                    '#fcee0a', // Yellow
                    '#00f0ff', // Electric Blue
                    '#39ff14', // Neon Green
                    '#ff00ff', // Magenta
                    '#ff9900', // Orange
                    '#ffffff', // White
                    '#444444'  // Dark Gray
                ],
                borderColor: '#000000',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#fcee0a', font: { family: 'Rajdhani', size: 12, weight: 'bold' } }
                }
            }
        }
    });
}

document.getElementById('generateBtn').addEventListener('click', async () => {
    const btn = document.getElementById('generateBtn');
    btn.disabled = true;
    btn.textContent = 'Generálás...';

    try {
        await fetch(`${API_URL}/generate?count=10`);
        await updateDashboard();
    } catch (error) {
        alert('Hiba a generálás során!');
    } finally {
        btn.disabled = false;
        btn.textContent = 'Adatok Generálása';
    }
});

document.getElementById('resetBtn').addEventListener('click', async () => {
    const btn = document.getElementById('resetBtn');
    const status = document.getElementById('status');

    // Cyberpunk style confirmation is skipped for speed, but we add a "PURGING" state
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = 'PURGING...';
    status.classList.add('glitch-active');

    try {
        await fetch(`${API_URL}/reset`);
        await updateDashboard();

        // Brief visual confirmation
        btn.style.borderColor = '#0f0';
        btn.textContent = 'DATA PURGED';

        setTimeout(() => {
            btn.disabled = false;
            btn.textContent = originalText;
            btn.style.borderColor = '';
            status.classList.remove('glitch-active');
        }, 1500);

    } catch (error) {
        alert('Hiba a törlés során!');
        btn.disabled = false;
        btn.textContent = originalText;
        status.classList.remove('glitch-active');
    }
});

// Initial load
updateDashboard();
