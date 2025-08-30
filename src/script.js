// Global variables
let currentScreen = 'mainMenu';
let currentPlayer = '';
let currentDifficulty = '';
let gameInstance = null;

// Screen management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
    currentScreen = screenId;
}

function showMainMenu() {
    showScreen('mainMenu');
}

function showNameInput() {
    showScreen('nameInput');
    document.getElementById('playerName').focus();
}

function showGameScreen() {
    showScreen('gameScreen');
}

function showGameOver() {
    showScreen('gameOverScreen');
}

function showLeaderboard() {
    showScreen('leaderboardScreen');
    loadLeaderboard();
}

function showInstructions() {
    showScreen('instructionsScreen');
}

// Game management
function startGame(difficulty) {
    const playerName = document.getElementById('playerName').value.trim();
    
    if (!playerName) {
        alert('Silakan masukkan nama Anda!');
        return;
    }
    
    if (playerName.length > 15) {
        alert('Nama terlalu panjang! Maksimal 15 karakter.');
        return;
    }
    
    currentPlayer = playerName;
    currentDifficulty = difficulty;
    
    // Update UI
    document.getElementById('currentPlayer').textContent = currentPlayer;
    document.getElementById('difficulty').textContent = getDifficultyLabel(difficulty);
    
    showGameScreen();
    
    // Start game instance
    if (gameInstance) {
        gameInstance.destroy();
    }
    gameInstance = new FishingGame(difficulty);
    gameInstance.start();
}

function getDifficultyLabel(difficulty) {
    const labels = {
        'easy': 'Mudah',
        'medium': 'Sedang', 
        'hard': 'Sulit'
    };
    return labels[difficulty] || difficulty;
}

function pauseGame() {
    if (gameInstance) {
        gameInstance.togglePause();
        const btn = document.getElementById('pauseBtn');
        btn.textContent = gameInstance.isPaused ? '▶️ Resume' : '⏸️ Pause';
    }
}

function endGame(score) {
    document.getElementById('finalPlayer').textContent = currentPlayer;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalDifficulty').textContent = getDifficultyLabel(currentDifficulty);
    
    // Save score to leaderboard
    saveScore(currentPlayer, score, currentDifficulty);
    
    showGameOver();
}

// Leaderboard management
async function saveScore(playerName, score, difficulty) {
    try {
        const response = await fetch('/api/leaderboard', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'save',
                playerName,
                score,
                difficulty
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to save score');
        }
    } catch (error) {
        console.error('Error saving score:', error);
    }
}

async function loadLeaderboard(difficulty = 'easy') {
    try {
        const response = await fetch(`/api/leaderboard?difficulty=${difficulty}`);
        const data = await response.json();
        
        displayLeaderboard(data.scores || [], difficulty);
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        document.getElementById('leaderboardContent').innerHTML = 
            '<div class="loading">Error memuat leaderboard</div>';
    }
}

function displayLeaderboard(scores, difficulty) {
    const container = document.getElementById('leaderboardContent');
    
    if (scores.length === 0) {
        container.innerHTML = '<div class="loading">Belum ada skor untuk tingkat kesulitan ini</div>';
        return;
    }
    
    const html = `
        <div class="leaderboard-list">
            ${scores.map((score, index) => `
                <div class="leaderboard-item ${index < 3 ? 'top3' : ''}">
                    <div class="rank">#${index + 1}</div>
                    <div class="player-info">
                        <div class="player-name">${score.playerName}</div>
                        <div class="date">${new Date(score.date).toLocaleDateString('id-ID')}</div>
                    </div>
                    <div class="score">${score.score} poin</div>
                </div>
            `).join('')}
        </div>
    `;
    
    container.innerHTML = html;
}

function showLeaderboardTab(difficulty) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(difficulty + 'Tab').classList.add('active');
    
    // Load leaderboard for selected difficulty
    loadLeaderboard(difficulty);
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    showMainMenu();
    
    // Enter key support for name input
    document.getElementById('playerName').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            // Default to medium difficulty when pressing enter
            startGame('medium');
        }
    });
});
