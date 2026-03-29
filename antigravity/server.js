const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const FILE_PATH = path.join(__dirname, 'feedbacks.json');

app.use(cors());
app.use(express.json());
// Serve static frontend files
app.use(express.static(__dirname));

// Ensure feedbacks.json exists
if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, JSON.stringify([]));
}

// Get all feedbacks
app.get('/api/feedbacks', (req, res) => {
    try {
        const data = fs.readFileSync(FILE_PATH, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        res.status(500).json({ error: 'Failed to read feedbacks' });
    }
});

// Add new feedback
app.post('/api/feedbacks', (req, res) => {
    try {
        const { name, message, date } = req.body;
        if (!name || !message) {
            return res.status(400).json({ error: 'Name and message are required' });
        }
        
        const data = fs.readFileSync(FILE_PATH, 'utf8');
        const feedbacks = JSON.parse(data);
        
        const newFeedback = { name, message, date: date || new Date().toISOString() };
        feedbacks.push(newFeedback);
        
        fs.writeFileSync(FILE_PATH, JSON.stringify(feedbacks, null, 2));
        res.status(201).json(newFeedback);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to save feedback' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
