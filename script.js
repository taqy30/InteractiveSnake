// Canvas Setup
const canvas = document.getElementById('snakeCanvas');
const ctx = canvas.getContext('2d');

// Canvas dimensions
let canvasWidth = 0;
let canvasHeight = 0;

// Set canvas size
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvasWidth = rect.width;
    canvasHeight = rect.height;
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    
    console.log('Canvas resized:', canvasWidth, 'x', canvasHeight);
    
    // Update snake position if exists
    if (typeof snake !== 'undefined' && snake) {
        snake.targetX = canvasWidth / 2;
        snake.targetY = canvasHeight / 2;
    }
}

// Initial resize
setTimeout(() => {
    resizeCanvas();
}, 0);

// Debounced resize
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        resizeCanvas();
        if (snake) snake.reset();
    }, 200);
});

// Snake Class
class Snake {
    constructor() {
        this.segments = [];
        this.segmentLength = 18;
        this.maxSegments = 25;
        this.targetX = canvasWidth / 2;
        this.targetY = canvasHeight / 2;
        this.speeds = [0.08, 0.15, 0.25];
        this.currentSpeedIndex = 1;
        this.speed = this.speeds[this.currentSpeedIndex];
        this.patterns = ['classic', 'scales', 'dots'];
        this.currentPatternIndex = 0;
        this.tongueOut = false;
        this.tongueTimer = 0;
        this.blinkTimer = 0;
        this.isBlinking = false;
        
        console.log('Snake created at:', this.targetX, this.targetY);
        
        // Initialize segments at center
        for (let i = 0; i < this.maxSegments; i++) {
            this.segments.push({
                x: this.targetX,
                y: this.targetY,
                angle: 0
            });
        }
    }
    
    update() {
        if (this.segments.length === 0) return;
        
        const head = this.segments[0];
        const dx = this.targetX - head.x;
        const dy = this.targetY - head.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 1) {
            head.x += dx * this.speed;
            head.y += dy * this.speed;
            head.angle = Math.atan2(dy, dx);
        }
        
        // Segment following
        for (let i = 1; i < this.segments.length; i++) {
            const prev = this.segments[i - 1];
            const current = this.segments[i];
            
            const dx = prev.x - current.x;
            const dy = prev.y - current.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist > this.segmentLength) {
                const angle = Math.atan2(dy, dx);
                current.x = prev.x - Math.cos(angle) * this.segmentLength;
                current.y = prev.y - Math.sin(angle) * this.segmentLength;
                current.angle = angle;
            }
        }
        
        // Tongue
        this.tongueTimer++;
        if (this.tongueTimer > 120 && Math.random() > 0.98) {
            this.tongueOut = true;
            setTimeout(() => { this.tongueOut = false; }, 200);
            this.tongueTimer = 0;
        }
        
        // Blink
        this.blinkTimer++;
        if (this.blinkTimer > 180 && Math.random() > 0.97) {
            this.isBlinking = true;
            setTimeout(() => { this.isBlinking = false; }, 120);
            this.blinkTimer = 0;
        }
    }
    
    drawClassic() {
        for (let i = this.segments.length - 1; i >= 0; i--) {
            const segment = this.segments[i];
            const size = this.segmentLength * (1 - i * 0.01);
            const opacity = 1 - (i / this.segments.length) * 0.3;
            
            // Body gradient
            const gradient = ctx.createRadialGradient(
                segment.x - size * 0.3, segment.y - size * 0.3, 0,
                segment.x, segment.y, size
            );
            
            if (i % 2 === 0) {
                gradient.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
                gradient.addColorStop(1, `rgba(220, 220, 220, ${opacity * 0.8})`);
            } else {
                gradient.addColorStop(0, `rgba(230, 230, 230, ${opacity})`);
                gradient.addColorStop(1, `rgba(200, 200, 200, ${opacity * 0.8})`);
            }
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(segment.x, segment.y, size, 0, Math.PI * 2);
            ctx.fill();
            
            // Outline
            if (i % 2 === 0) {
                ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.4})`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }
        
        this.drawHead();
    }
    
    drawScales() {
        for (let i = this.segments.length - 1; i >= 0; i--) {
            const segment = this.segments[i];
            const size = this.segmentLength * (1 - i * 0.01);
            const opacity = 1 - (i / this.segments.length) * 0.3;
            
            ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.beginPath();
            ctx.arc(segment.x, segment.y, size, 0, Math.PI * 2);
            ctx.fill();
            
            // Scales
            if (i % 3 === 0) {
                ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.25})`;
                ctx.lineWidth = 1.5;
                for (let j = 0; j < 4; j++) {
                    const angle = (j / 4) * Math.PI * 2 + (segment.angle || 0);
                    const scaleX = segment.x + Math.cos(angle) * size * 0.4;
                    const scaleY = segment.y + Math.sin(angle) * size * 0.4;
                    ctx.beginPath();
                    ctx.arc(scaleX, scaleY, size * 0.25, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
            
            if (i % 2 === 0) {
                ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.4})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(segment.x, segment.y, size, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
        
        this.drawHead();
    }
    
    drawDots() {
        for (let i = this.segments.length - 1; i >= 0; i--) {
            const segment = this.segments[i];
            const size = this.segmentLength * (1 - i * 0.01);
            const opacity = 1 - (i / this.segments.length) * 0.3;
            const isWhite = i % 3 === 0;
            
            ctx.fillStyle = isWhite ? 
                `rgba(255, 255, 255, ${opacity})` : 
                `rgba(230, 230, 230, ${opacity})`;
            ctx.beginPath();
            ctx.arc(segment.x, segment.y, size, 0, Math.PI * 2);
            ctx.fill();
            
            // Dots
            if (!isWhite && i % 2 === 0) {
                ctx.fillStyle = `rgba(0, 0, 0, ${opacity * 0.35})`;
                for (let j = 0; j < 3; j++) {
                    const angle = (j / 3) * Math.PI * 2 + (segment.angle || 0);
                    const dotX = segment.x + Math.cos(angle) * size * 0.5;
                    const dotY = segment.y + Math.sin(angle) * size * 0.5;
                    ctx.beginPath();
                    ctx.arc(dotX, dotY, size * 0.15, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            
            if (i % 2 === 0) {
                ctx.strokeStyle = `rgba(0, 0, 0, ${opacity * 0.4})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(segment.x, segment.y, size, 0, Math.PI * 2);
                ctx.stroke();
            }
        }
        
        this.drawHead();
    }
    
    drawHead() {
        const head = this.segments[0];
        const headSize = this.segmentLength * 1.5;
        
        // Head gradient
        const gradient = ctx.createRadialGradient(
            head.x - headSize * 0.3, head.y - headSize * 0.3, 0,
            head.x, head.y, headSize
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(1, 'rgba(230, 230, 230, 1)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(head.x, head.y, headSize, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Eyes
        const eyeDistance = headSize * 0.5;
        const eyeSize = headSize * 0.25;
        const angle = head.angle || 0;
        
        const leftEyeX = head.x + Math.cos(angle + Math.PI / 6) * eyeDistance;
        const leftEyeY = head.y + Math.sin(angle + Math.PI / 6) * eyeDistance;
        const rightEyeX = head.x + Math.cos(angle - Math.PI / 6) * eyeDistance;
        const rightEyeY = head.y + Math.sin(angle - Math.PI / 6) * eyeDistance;
        
        if (!this.isBlinking) {
            // Eye whites
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(leftEyeX, leftEyeY, eyeSize, 0, Math.PI * 2);
            ctx.arc(rightEyeX, rightEyeY, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // Pupils
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(leftEyeX, leftEyeY, eyeSize * 0.6, 0, Math.PI * 2);
            ctx.arc(rightEyeX, rightEyeY, eyeSize * 0.6, 0, Math.PI * 2);
            ctx.fill();
            
            // Highlights
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(leftEyeX + eyeSize * 0.2, leftEyeY - eyeSize * 0.2, eyeSize * 0.25, 0, Math.PI * 2);
            ctx.arc(rightEyeX + eyeSize * 0.2, rightEyeY - eyeSize * 0.2, eyeSize * 0.25, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Closed eyes
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(leftEyeX - eyeSize * 0.7, leftEyeY);
            ctx.lineTo(leftEyeX + eyeSize * 0.7, leftEyeY);
            ctx.moveTo(rightEyeX - eyeSize * 0.7, rightEyeY);
            ctx.lineTo(rightEyeX + eyeSize * 0.7, rightEyeY);
            ctx.stroke();
        }
        
        // Nostrils
        const nostrilDist = headSize * 0.9;
        const nostrilSize = headSize * 0.08;
        const nostrilOffset = headSize * 0.15;
        
        const leftNostrilX = head.x + Math.cos(angle) * nostrilDist + Math.cos(angle + Math.PI / 2) * nostrilOffset;
        const leftNostrilY = head.y + Math.sin(angle) * nostrilDist + Math.sin(angle + Math.PI / 2) * nostrilOffset;
        const rightNostrilX = head.x + Math.cos(angle) * nostrilDist - Math.cos(angle + Math.PI / 2) * nostrilOffset;
        const rightNostrilY = head.y + Math.sin(angle) * nostrilDist - Math.sin(angle + Math.PI / 2) * nostrilOffset;
        
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(leftNostrilX, leftNostrilY, nostrilSize, 0, Math.PI * 2);
        ctx.arc(rightNostrilX, rightNostrilY, nostrilSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Tongue
        if (this.tongueOut) {
            const tongueLen = headSize * 1.2;
            const tongueStartX = head.x + Math.cos(angle) * headSize;
            const tongueStartY = head.y + Math.sin(angle) * headSize;
            const tongueEndX = tongueStartX + Math.cos(angle) * tongueLen;
            const tongueEndY = tongueStartY + Math.sin(angle) * tongueLen;
            
            ctx.strokeStyle = '#ff0000';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(tongueStartX, tongueStartY);
            ctx.lineTo(tongueEndX, tongueEndY);
            ctx.stroke();
            
            // Fork
            const forkLen = headSize * 0.3;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(tongueEndX, tongueEndY);
            ctx.lineTo(tongueEndX + Math.cos(angle + 0.4) * forkLen, tongueEndY + Math.sin(angle + 0.4) * forkLen);
            ctx.moveTo(tongueEndX, tongueEndY);
            ctx.lineTo(tongueEndX + Math.cos(angle - 0.4) * forkLen, tongueEndY + Math.sin(angle - 0.4) * forkLen);
            ctx.stroke();
        }
    }
    
    draw() {
        const pattern = this.patterns[this.currentPatternIndex];
        
        switch(pattern) {
            case 'scales':
                this.drawScales();
                break;
            case 'dots':
                this.drawDots();
                break;
            default:
                this.drawClassic();
        }
    }
    
    setTarget(x, y) {
        this.targetX = x;
        this.targetY = y;
    }
    
    toggleSpeed() {
        this.currentSpeedIndex = (this.currentSpeedIndex + 1) % this.speeds.length;
        this.speed = this.speeds[this.currentSpeedIndex];
        updateSpeedDisplay();
    }
    
    togglePattern() {
        this.currentPatternIndex = (this.currentPatternIndex + 1) % this.patterns.length;
        updatePatternDisplay();
    }
    
    reset() {
        const centerX = canvasWidth / 2;
        const centerY = canvasHeight / 2;
        for (let i = 0; i < this.segments.length; i++) {
            this.segments[i].x = centerX;
            this.segments[i].y = centerY;
            this.segments[i].angle = 0;
        }
        this.targetX = centerX;
        this.targetY = centerY;
    }
}

// Particle System
class Particle {
    constructor() {
        this.reset();
    }
    
    reset() {
        this.x = Math.random() * canvasWidth;
        this.y = Math.random() * canvasHeight;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.4 + 0.2;
        this.twinkle = Math.random() * Math.PI * 2;
    }
    
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.twinkle += 0.03;
        
        if (this.x < 0) this.x = canvasWidth;
        if (this.x > canvasWidth) this.x = 0;
        if (this.y < 0) this.y = canvasHeight;
        if (this.y > canvasHeight) this.y = 0;
    }
    
    draw() {
        const alpha = this.opacity * (0.5 + Math.sin(this.twinkle) * 0.5);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Initialize
let snake = null;
const particles = [];
const particleCount = 30;

// Cursor trail
let cursorTrail = [];
const maxTrailLength = 8;
let lastCursorX = 0;
let lastCursorY = 0;

function drawCursor(x, y) {
    cursorTrail.push({ x, y, time: Date.now() });
    
    if (cursorTrail.length > maxTrailLength) {
        cursorTrail.shift();
    }
    
    // Enhanced trail with glow
    cursorTrail.forEach((point, index) => {
        const age = Date.now() - point.time;
        const opacity = Math.max(0, 1 - (age / 400));
        const size = 8 - (age / 400) * 6;
        
        if (opacity > 0) {
            // Glow
            const glowGradient = ctx.createRadialGradient(
                point.x, point.y, 0,
                point.x, point.y, size * 2
            );
            glowGradient.addColorStop(0, `rgba(255, 255, 255, ${opacity * 0.3})`);
            glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = glowGradient;
            ctx.beginPath();
            ctx.arc(point.x, point.y, size * 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Core
            ctx.fillStyle = `rgba(255, 255, 255, ${opacity * 0.6})`;
            ctx.beginPath();
            ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
            ctx.fill();
        }
    });
    
    // Enhanced cursor with glow
    const cursorGradient = ctx.createRadialGradient(x, y, 0, x, y, 12);
    cursorGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    cursorGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
    cursorGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = cursorGradient;
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Cursor core
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // Animated ring
    const ringSize = 8 + Math.sin(Date.now() / 300) * 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, ringSize, 0, Math.PI * 2);
    ctx.stroke();
}

// Enhanced animation loop
let frameCount = 0;
function animate() {
    frameCount++;
    
    // Clear with subtle fade
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    
    // Add subtle vignette effect every 5 frames (optimization)
    if (frameCount % 5 === 0) {
        const vignetteGradient = ctx.createRadialGradient(
            canvasWidth / 2, canvasHeight / 2, canvasWidth * 0.3,
            canvasWidth / 2, canvasHeight / 2, canvasWidth * 0.7
        );
        vignetteGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        vignetteGradient.addColorStop(1, 'rgba(0, 0, 0, 0.08)');
        ctx.fillStyle = vignetteGradient;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }
    
    // Update and draw particles with glow
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    
    // Update and draw snake
    if (snake) {
        snake.update();
        snake.draw();
    }
    
    // Draw enhanced cursor
    drawCursor(lastCursorX, lastCursorY);
    
    requestAnimationFrame(animate);
}

// Events
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    lastCursorX = e.clientX - rect.left;
    lastCursorY = e.clientY - rect.top;
    if (snake) snake.setTarget(lastCursorX, lastCursorY);
});

canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    lastCursorX = touch.clientX - rect.left;
    lastCursorY = touch.clientY - rect.top;
    if (snake) snake.setTarget(lastCursorX, lastCursorY);
}, { passive: false });

canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    lastCursorX = touch.clientX - rect.left;
    lastCursorY = touch.clientY - rect.top;
    if (snake) snake.setTarget(lastCursorX, lastCursorY);
}, { passive: false });

// Controls
document.getElementById('speedBtn').addEventListener('click', () => {
    if (snake) snake.toggleSpeed();
});

document.getElementById('patternBtn').addEventListener('click', () => {
    if (snake) snake.togglePattern();
});

document.getElementById('resetBtn').addEventListener('click', () => {
    if (snake) snake.reset();
});

// UI Updates
function updateSpeedDisplay() {
    const speeds = ['Slow', 'Medium', 'Fast'];
    document.getElementById('speed').textContent = speeds[snake.currentSpeedIndex];
}

function updatePatternDisplay() {
    const patterns = ['Classic', 'Scales', 'Dots'];
    document.getElementById('mode').textContent = patterns[snake.currentPatternIndex];
}

// Background particles
function createBackgroundParticles() {
    const container = document.getElementById('particles');
    container.innerHTML = ''; // Clear first
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.width = (Math.random() * 3 + 1.5) + 'px';
        particle.style.height = particle.style.width;
        particle.style.setProperty('--tx', (Math.random() - 0.5) * 150 + 'px');
        particle.style.setProperty('--ty', (Math.random() - 0.5) * 150 + 'px');
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (Math.random() * 10 + 12) + 's';
        container.appendChild(particle);
    }
}

// Initialize everything
function init() {
    console.log('Initializing...');
    
    // Make sure canvas is sized
    resizeCanvas();
    
    // Set initial cursor position
    lastCursorX = canvasWidth / 2;
    lastCursorY = canvasHeight / 2;
    
    // Create snake
    snake = new Snake();
    console.log('Snake created!');
    
    // Create canvas particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Create background particles
    createBackgroundParticles();
    
    // Update UI
    updateSpeedDisplay();
    updatePatternDisplay();
    
    // Start animation
    animate();
    
    console.log('Animation started!');
}

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    // DOM already loaded
    init();
}

// Visibility
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && snake) {
        resizeCanvas();
        snake.reset();
    }
});
