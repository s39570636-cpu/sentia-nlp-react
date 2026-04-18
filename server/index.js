const express = require('express');
const cors = require('cors');
const Sentiment = require('sentiment');

const app = express();
app.use(cors());
app.use(express.json());

const sentiment = new Sentiment();

app.post('/api/analyze', (req, res) => {
    const { message } = req.body;
    
    if (!message) {
        return res.status(400).json({ error: "Message is required" });
    }

    // Run NLP Sentiment Analysis
    const result = sentiment.analyze(message);
    
    // Categorize routing based on score
    let routedTo = "General Queue";
    let status = "Neutral";
    
    if (result.score < -2) {
        routedTo = "Urgent Escalation Team";
        status = "Angry / Frustrated";
    } else if (result.score > 2) {
        routedTo = "Customer Success";
        status = "Happy / Satisfied";
    }

    res.json({
        original_message: message,
        score: result.score,
        comparative: result.comparative,
        words_matched: result.words,
        status: status,
        action: `Routed to: ${routedTo}`
    });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Sentia NLP Backend running on http://localhost:${PORT}`);
});
