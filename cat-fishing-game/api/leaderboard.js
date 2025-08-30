// Simple in-memory storage (for demo purposes)
// In production, you'd want to use a proper database
let leaderboards = {
    easy: [],
    medium: [],
    hard: []
};

export default function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    if (req.method === 'POST') {
        const { action, playerName, score, difficulty } = req.body;
        
        if (action === 'save') {
            if (!playerName || !score || !difficulty) {
                return res.status(400).json({ error: 'Missing required fields' });
            }
            
            if (!leaderboards[difficulty]) {
                leaderboards[difficulty] = [];
            }
            
            // Add new score
            leaderboards[difficulty].push({
                playerName: playerName.substring(0, 15), // Limit name length
                score: parseInt(score),
                difficulty,
                date: new Date().toISOString()
            });
            
            // Sort by score (highest first) and keep top 50
            leaderboards[difficulty].sort((a, b) => b.score - a.score);
            leaderboards[difficulty] = leaderboards[difficulty].slice(0, 50);
            
            return res.status(200).json({ success: true });
        }
    }
    
    if (req.method === 'GET') {
        const { difficulty = 'easy' } = req.query;
        
        if (!leaderboards[difficulty]) {
            leaderboards[difficulty] = [];
        }
        
        return res.status(200).json({
            scores: leaderboards[difficulty].slice(0, 20) // Return top 20
        });
    }
    
    res.status(405).json({ error: 'Method not allowed' });
}
