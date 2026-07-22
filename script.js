// Timer State
let timerState = {
    isRunning: false,
    timeLeft: 0,
    totalTime: 0,
    sessionsCompleted: 0,
    totalTimeToday: 0,
    bestSession: 0,
    timerInterval: null
};

// DOM Elements
const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const minutesInput = document.getElementById('minutes');
const secondsInput = document.getElementById('seconds');
const dayCounter = document.getElementById('dayCounter');
const sessionCounter = document.getElementById('sessionCounter');
const totalTimeDisplay = document.getElementById('totalTime');
const bestSessionDisplay = document.getElementById('bestSession');
const speedPointer = document.getElementById('speedPointer');
const progressArc = document.querySelector('.progress-arc');
const themeToggle = document.getElementById('themeToggle');
const soundToggle = document.getElementById('soundToggle');

// Calculate days to Konkoor
function calculateDaysToKonkoor() {
    // Konkoor date: 14th Farvardin 1404 (around April 3-4, 2025)
    const konkoorDate = new Date(2025, 3, 3); // April 3, 2025
    const today = new Date();
    const timeDiff = konkoorDate - today;
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
    return Math.max(daysDiff, 0);
}

// Update day counter
function updateDayCounter() {
    const daysLeft = calculateDaysToKonkoor();
    dayCounter.textContent = daysLeft;
}

// Format time
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Update speedometer pointer and progress
function updateSpeedometer() {
    if (timerState.totalTime === 0) {
        speedPointer.style.transform = 'translateX(-3px) rotate(0deg)';
        progressArc.style.strokeDasharray = '0 502';
        return;
    }

    const progress = (timerState.totalTime - timerState.timeLeft) / timerState.totalTime;
    const angle = progress * 180; // 0-180 degrees
    speedPointer.style.transform = `translateX(-3px) rotate(${angle}deg)`;

    // Update progress arc
    const circumference = 2 * Math.PI * 80;
    const dashArray = circumference * progress;
    progressArc.style.strokeDasharray = `${dashArray} ${circumference}`;
}

// Update timer display
function updateTimerDisplay() {
    timerDisplay.textContent = formatTime(timerState.timeLeft);
    updateSpeedometer();
}

// Play sound alert
function playAlert() {
    if (!soundToggle.checked) return;

    // Create a simple beep using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Start timer
function startTimer() {
    if (timerState.isRunning) return;

    if (timerState.timeLeft === 0) {
        const minutes = parseInt(minutesInput.value) || 0;
        const seconds = parseInt(secondsInput.value) || 0;
        timerState.timeLeft = minutes * 60 + seconds;
        timerState.totalTime = timerState.timeLeft;
    }

    if (timerState.timeLeft <= 0) return;

    timerState.isRunning = true;
    startBtn.disabled = true;
    pauseBtn.disabled = false;
    minutesInput.disabled = true;
    secondsInput.disabled = true;

    timerState.timerInterval = setInterval(() => {
        timerState.timeLeft--;
        updateTimerDisplay();

        if (timerState.timeLeft <= 0) {
            completeTimer();
        }
    }, 1000);
}

// Pause timer
function pauseTimer() {
    if (!timerState.isRunning) return;

    timerState.isRunning = false;
    clearInterval(timerState.timerInterval);
    startBtn.disabled = false;
    pauseBtn.disabled = true;
}

// Complete timer
function completeTimer() {
    timerState.isRunning = false;
    clearInterval(timerState.timerInterval);

    // Play alert sound multiple times
    playAlert();
    setTimeout(() => playAlert(), 200);
    setTimeout(() => playAlert(), 400);

    // Update stats
    timerState.sessionsCompleted++;
    timerState.totalTimeToday += timerState.totalTime;
    if (timerState.totalTime > timerState.bestSession) {
        timerState.bestSession = timerState.totalTime;
    }

    // Update display
    sessionCounter.textContent = timerState.sessionsCompleted;
    totalTimeDisplay.textContent = formatTime(timerState.totalTimeToday);
    bestSessionDisplay.textContent = formatTime(timerState.bestSession);

    // Reset for next round
    timerState.timeLeft = 0;
    timerState.totalTime = 0;
    updateTimerDisplay();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    minutesInput.disabled = false;
    secondsInput.disabled = false;

    // Show completion message
    showAlert('🎉 جلسه تمام شد! آفرین!');
}

// Reset timer
function resetTimer() {
    clearInterval(timerState.timerInterval);
    timerState.isRunning = false;
    timerState.timeLeft = 0;
    timerState.totalTime = 0;
    updateTimerDisplay();
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    minutesInput.disabled = false;
    secondsInput.disabled = false;
}

// Show alert
function showAlert(message) {
    const alert = document.createElement('div');
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff6b35 0%, #f77f00 100%);
        color: white;
        padding: 20px 30px;
        border-radius: 10px;
        font-weight: bold;
        font-size: 18px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
    `;
    alert.textContent = message;
    document.body.appendChild(alert);

    setTimeout(() => {
        alert.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

// Theme toggle
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️ حالت روشن' : '🌙 حالت تاریک';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.textContent = '☀️ حالت روشن';
    }
}

// Load stats from localStorage
function loadStats() {
    const saved = localStorage.getItem('timerStats');
    if (saved) {
        const stats = JSON.parse(saved);
        timerState.sessionsCompleted = stats.sessionsCompleted || 0;
        timerState.totalTimeToday = stats.totalTimeToday || 0;
        timerState.bestSession = stats.bestSession || 0;
        
        sessionCounter.textContent = timerState.sessionsCompleted;
        totalTimeDisplay.textContent = formatTime(timerState.totalTimeToday);
        bestSessionDisplay.textContent = formatTime(timerState.bestSession);
    }
}

// Save stats to localStorage
function saveStats() {
    const stats = {
        sessionsCompleted: timerState.sessionsCompleted,
        totalTimeToday: timerState.totalTimeToday,
        bestSession: timerState.bestSession
    };
    localStorage.setItem('timerStats', JSON.stringify(stats));
}

// Reset daily stats at midnight
function resetDailyStats() {
    const lastReset = localStorage.getItem('lastReset');
    const today = new Date().toDateString();
    
    if (lastReset !== today) {
        timerState.sessionsCompleted = 0;
        timerState.totalTimeToday = 0;
        sessionCounter.textContent = 0;
        totalTimeDisplay.textContent = '0:00';
        localStorage.setItem('lastReset', today);
        saveStats();
    }
}

// Add slide animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Event listeners
startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);
themeToggle.addEventListener('click', toggleTheme);

// Update inputs to update display
minutesInput.addEventListener('change', updateTimerDisplay);
secondsInput.addEventListener('change', updateTimerDisplay);

// Save stats before leaving
window.addEventListener('beforeunload', saveStats);

// Save stats periodically
setInterval(saveStats, 10000);

// Initialize
window.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    loadStats();
    resetDailyStats();
    updateDayCounter();
    updateTimerDisplay();
    
    // Update day counter every hour
    setInterval(updateDayCounter, 3600000);
});

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadTheme();
        loadStats();
        resetDailyStats();
        updateDayCounter();
        updateTimerDisplay();
    });
} else {
    loadTheme();
    loadStats();
    resetDailyStats();
    updateDayCounter();
    updateTimerDisplay();
}