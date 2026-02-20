function updateDashboard() {
    fetch('/api/data')
        .then(res => res.json())
        .then(data => {
            // Update Stats
            document.getElementById('stat-total').textContent = data.stats.total;
            document.getElementById('stat-created').textContent = data.stats.created;
            document.getElementById('stat-skipped').textContent = data.stats.skipped;

            // Update Feed
            const feed = document.getElementById('activity-feed');
            feed.innerHTML = ''; // Clear current

            data.history.forEach(item => {
                const date = new Date(item.timestamp).toLocaleTimeString();

                const div = document.createElement('div');
                div.className = 'activity-item';
                div.innerHTML = `
                    <div class="time">${date}</div>
                    <div><span class="status-pill status-${item.type}">${item.type.replace('_', ' ')}</span></div>
                    <div class="email-text">${item.email}</div>
                    <div>${item.details}</div>
                `;
                feed.appendChild(div);
            });
        })
        .catch(err => console.error('Error fetching data:', err));
}

// Update every 2 seconds
setInterval(updateDashboard, 2000);
updateDashboard();
