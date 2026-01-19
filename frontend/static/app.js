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
                backgroundColor: 'rgba(0, 255, 255, 0.6)',
                borderColor: '#0ff',
                borderWidth: 2,
                borderRadius: 4,
                hoverBackgroundColor: 'rgba(0, 255, 255, 0.8)',
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    labels: { color: '#e0e0e0', font: { family: 'Rajdhani', size: 14 } }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { color: '#888', stepSize: 1 },
                    grid: { color: 'rgba(0, 255, 255, 0.1)' }
                },
                x: {
                    ticks: { color: '#888' },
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
                    'rgba(255, 0, 85, 0.7)',  // Neon Red
                    'rgba(0, 255, 255, 0.7)', // Neon Cyan
                    'rgba(240, 0, 240, 0.7)', // Neon Magenta
                    'rgba(188, 19, 254, 0.7)',// Neon Purple
                    'rgba(57, 255, 20, 0.7)', // Neon Green
                    'rgba(255, 255, 0, 0.7)', // Neon Yellow
                    'rgba(255, 110, 0, 0.7)', // Neon Orange
                    'rgba(0, 100, 255, 0.7)'  // Electric Blue
                ],
                borderColor: '#050505',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#e0e0e0', font: { family: 'Rajdhani', size: 12 } }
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
