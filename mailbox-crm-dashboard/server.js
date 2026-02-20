const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const HISTORY_FILE = path.join(__dirname, 'data/history.json');

app.use(cors());
app.use(express.static('public'));

// API to get stats and history
app.get('/api/data', (req, res) => {
    if (!fs.existsSync(HISTORY_FILE)) {
        return res.json({ history: [], stats: {} });
    }

    const history = JSON.parse(fs.readFileSync(HISTORY_FILE));

    // Calculate stats
    const stats = {
        total: history.length,
        created: history.filter(h => h.type === 'created').length,
        skipped: history.filter(h => h.type.startsWith('skipped')).length,
        recent: history.slice(0, 5)
    };

    res.json({ history, stats });
});

// Start the background worker (the email processor)
// In a real app, this might be a separate process, but for this demo we require it here.
require('./src/index.js');

app.listen(PORT, () => {
    console.log(`Dashboard Server running at http://localhost:${PORT}`);
});
