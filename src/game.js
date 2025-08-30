class FishingGame {
    constructor(difficulty) {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.difficulty = difficulty;
        this.score = 0;
        this.timeLeft = 60;
        this.isPaused = false;
        this.isGameOver = false;
        
        // Game objects
        this.cat = { x: 50, y: 50, width: 60, height: 60 };
        this.hook = { x: 0, y: 0, isThrown: false, isReeling: false };
        this.shrimps = [];
        this.particles = [];
        
        // Difficulty settings
        this.difficultySettings = {
            easy: { shrimpSpeed: 1, shrimpCount: 3, spawnRate: 0.02 },
            medium: { shrimpSpeed: 2, shrimpCount: 5, spawnRate: 0.03 },
            hard: { shrimpSpeed: 3, shrimpCount: 7, spawnRate: 0.04 }
        };
        
        this.settings = this.difficultySettings[difficulty];
        
        // Bind events
        this.canvas.addEventListener('click', this.handleClick.bind(this));
        
        // Initialize
        this.initializeShrimps();
    }
    
    start() {
        this.gameLoop();
        this.startTimer();
    }
    
    destroy() {
        this.isGameOver = true;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
    }
    
    handleClick(event) {
        if (this.isPaused || this.isGameOver) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        if (!this.hook.isThrown) {
            // Throw hook
            this.hook.x = x;
            this.hook.y = y;
            this.hook.isThrown = true;
            this.hook.isReeling = false;
        } else if (!this.hook.isReeling) {
            // Start reeling
            this.hook.isReeling = true;
        }
    }
    
    initializeShrimps() {
        for (let i = 0; i < this.settings.shrimpCount; i++) {
            this.addShrimp();
        }
    }
    
    addShrimp() {
        const size = Math.random() * 20 + 15; // 15-35px
        const shrimp = {
            x: Math.random() * (this.canvas.width - size),
            y: Math.random() * (this.canvas.height - 200) + 150, // Below water surface
            width: size,
            height: size * 0.6,
            vx: (Math.random() - 0.5) * this.settings.shrimpSpeed * 2,
            vy: (Math.random() - 0.5) * this.settings.shrimpSpeed,
            type: size < 20 ? 'small' : size < 30 ? 'medium' : 'large'
        };
        this.shrimps.push(shrimp);
    }
    
    updateShrimps() {
        this.shrimps.forEach(shrimp => {
            shrimp.x += shrimp.vx;
            shrimp.y += shrimp.vy;
            
            // Bounce off walls
            if (shrimp.x <= 0 || shrimp.x >= this.canvas.width - shrimp.width) {
                shrimp.vx *= -1;
            }
            if (shrimp.y <= 150 || shrimp.y >= this.canvas.height - shrimp.height) {
                shrimp.vy *= -1;
            }
            
            // Keep in bounds
            shrimp.x = Math.max(0, Math.min(this.canvas.width - shrimp.width, shrimp.x));
            shrimp.y = Math.max(150, Math.min(this.canvas.height - shrimp.height, shrimp.y));
        });
        
        // Spawn new shrimps occasionally
        if (Math.random() < this.settings.spawnRate && this.shrimps.length < this.settings.shrimpCount * 2) {
            this.addShrimp();
        }
    }
    
    updateHook() {
        if (this.hook.isThrown && this.hook.isReeling) {
            // Move hook back to cat
            const dx = this.cat.x + this.cat.width/2 - this.hook.x;
            const dy = this.cat.y + this.cat.height - this.hook.y;
            const distance = Math.sqrt(dx*dx + dy*dy);
            
            if (distance > 5) {
                this.hook.x += dx * 0.1;
                this.hook.y += dy * 0.1;
            } else {
                this.hook.isThrown = false;
                this.hook.isReeling = false;
            }
        }
    }
    
    checkCollisions() {
        if (!this.hook.isThrown) return;
        
        for (let i = this.shrimps.length - 1; i >= 0; i--) {
            const shrimp = this.shrimps[i];
            const hookSize = 10;
            
            if (this.hook.x < shrimp.x + shrimp.width &&
                this.hook.x + hookSize > shrimp.x &&
                this.hook.y < shrimp.y + shrimp.height &&
                this.hook.y + hookSize > shrimp.y) {
                
                // Caught a shrimp!
                const points = shrimp.type === 'small' ? 10 : shrimp.type === 'medium' ? 20 : 30;
                this.score += points;
                
                // Create particles
                this.createParticles(shrimp.x + shrimp.width/2, shrimp.y + shrimp.height/2, points);
                
                // Remove shrimp
                this.shrimps.splice(i, 1);
                
                // Update score display
                document.getElementById('score').textContent = this.score;
                
                // Start reeling automatically
                this.hook.isReeling = true;
                
                break;
            }
        }
    }
    
    createParticles(x, y, points) {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 30,
                text: `+${points}`
            });
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw water
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.3, '#4682B4');
        gradient.addColorStop(1, '#191970');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw water surface
        this.ctx.strokeStyle = '#FFFFFF';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.beginPath();
        this.ctx.moveTo(0, 150);
        this.ctx.lineTo(this.canvas.width, 150);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
        
        // Draw cat
        this.drawCat();
        
        // Draw fishing line and hook
        if (this.hook.isThrown) {
            this.drawFishingLine();
            this.drawHook();
        }
        
        // Draw shrimps
        this.shrimps.forEach(shrimp => this.drawShrimp(shrimp));
        
        // Draw particles
        this.particles.forEach(particle => this.drawParticle(particle));
        
        // Draw pause overlay
        if (this.isPaused) {
            this.drawPauseOverlay();
        }
    }
    
    drawCat() {
        const cat = this.cat;
        
        // Cat body
        this.ctx.fillStyle = '#FFA500';
        this.ctx.fillRect(cat.x, cat.y, cat.width, cat.height);
        
        // Cat face
        this.ctx.fillStyle = '#FF8C00';
        this.ctx.fillRect(cat.x + 10, cat.y + 5, cat.width - 20, cat.height - 30);
        
        // Cat ears
        this.ctx.fillStyle = '#FFA500';
        this.ctx.beginPath();
        this.ctx.moveTo(cat.x + 15, cat.y + 5);
        this.ctx.lineTo(cat.x + 25, cat.y - 5);
        this.ctx.lineTo(cat.x + 35, cat.y + 5);
        this.ctx.fill();
        
        this.ctx.beginPath();
        this.ctx.moveTo(cat.x + 25, cat.y + 5);
        this.ctx.lineTo(cat.x + 35, cat.y - 5);
        this.ctx.lineTo(cat.x + 45, cat.y + 5);
        this.ctx.fill();
        
        // Cat eyes
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(cat.x + 20, cat.y + 15, 5, 5);
        this.ctx.fillRect(cat.x + 35, cat.y + 15, 5, 5);
        
        // Cat fishing rod
        this.ctx.strokeStyle = '#8B4513';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(cat.x + cat.width, cat.y + 20);
        this.ctx.lineTo(cat.x + cat.width + 40, cat.y - 10);
        this.ctx.stroke();
    }
    
    drawFishingLine() {
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(this.cat.x + this.cat.width + 40, this.cat.y - 10);
        this.ctx.lineTo(this.hook.x, this.hook.y);
        this.ctx.stroke();
    }
    
    drawHook() {
        this.ctx.fillStyle = '#C0C0C0';
        this.ctx.beginPath();
        this.ctx.arc(this.hook.x, this.hook.y, 5, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Hook curve
        this.ctx.strokeStyle = '#C0C0C0';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(this.hook.x, this.hook.y + 3, 3, 0, Math.PI);
        this.ctx.stroke();
    }
    
    drawShrimp(shrimp) {
        const colors = {
            small: '#FF69B4',
            medium: '#FF1493',
            large: '#DC143C'
        };
        
        this.ctx.fillStyle = colors[shrimp.type];
        
        // Shrimp body
        this.ctx.beginPath();
        this.ctx.ellipse(shrimp.x + shrimp.width/2, shrimp.y + shrimp.height/2, 
                        shrimp.width/2, shrimp.height/2, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Shrimp tail
        this.ctx.fillStyle = colors[shrimp.type];
        this.ctx.beginPath();
        this.ctx.ellipse(shrimp.x + shrimp.width * 0.8, shrimp.y + shrimp.height/2, 
                        shrimp.width/4, shrimp.height/3, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Shrimp antennae
        this.ctx.strokeStyle = colors[shrimp.type];
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(shrimp.x, shrimp.y + shrimp.height/3);
        this.ctx.lineTo(shrimp.x - 5, shrimp.y);
        this.ctx.moveTo(shrimp.x, shrimp.y + shrimp.height * 2/3);
        this.ctx.lineTo(shrimp.x - 5, shrimp.y + shrimp.height);
        this.ctx.stroke();
    }
    
    drawParticle(particle) {
        this.ctx.fillStyle = `rgba(255, 255, 0, ${particle.life / 30})`;
        this.ctx.font = '14px Arial';
        this.ctx.fillText(particle.text, particle.x, particle.y);
    }
    
    drawPauseOverlay() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#FFF';
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('PAUSED', this.canvas.width/2, this.canvas.height/2);
        this.ctx.textAlign = 'left';
    }
    
    gameLoop() {
        if (this.isGameOver) return;
        
        if (!this.isPaused) {
            this.updateShrimps();
            this.updateHook();
            this.checkCollisions();
            this.updateParticles();
        }
        
        this.draw();
        
        requestAnimationFrame(() => this.gameLoop());
    }
    
    startTimer() {
        this.timerInterval = setInterval(() => {
            if (!this.isPaused && !this.isGameOver) {
                this.timeLeft--;
                document.getElementById('timer').textContent = this.timeLeft;
                
                if (this.timeLeft <= 0) {
                    this.endGame();
                }
            }
        }, 1000);
    }
    
    endGame() {
        this.isGameOver = true;
        clearInterval(this.timerInterval);
        endGame(this.score);
    }
}
