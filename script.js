const player = document.getElementById('player');
const obstacle = document.getElementById('obstacle');
const scoreDisplay = document.getElementById('score');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreDisplay = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
const gameContainer = document.getElementById('game-container');

// Elements for UI
const startScreen = document.getElementById('start-screen');
const startButton = document.getElementById('start-button');
const instructionsScreen = document.getElementById('instructions-screen');
const instructionsButton = document.getElementById('instructions-button');
const backToMenuButton = document.getElementById('back-to-menu-button');

// ตัวแปรสำหรับขนาดสิ่งกีดขวาง (NEW: เพิ่ม Small)
const smallObstacleHeight = 30; // ขนาดเล็ก
const normalObstacleHeight = 40; // ขนาดกลาง (เดิม)
const largeObstacleHeight = 60; // ขนาดใหญ่ (เดิม) 

let playerBottom = 0;
let isJumping = false;
let obstacleLeft = 800;
let score = 0;
let gameOver = true; 
let scoreCounted = false; 
let gameInterval;
let obstacleInterval; 

const gameWidth = 800;
const groundHeight = 0;
const obstacleSpeed = 7; // ความเร็วแครอทที่ 7

// --- ฟังก์ชันสำหรับเกม ---

function initGame() {
    player.classList.add('hidden');
    obstacle.classList.add('hidden');
    scoreDisplay.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    instructionsScreen.classList.add('hidden');
    startScreen.classList.remove('hidden'); 
}

function startGame() {
    // 1. Reset Game State
    playerBottom = 0;
    isJumping = false;
    obstacleLeft = gameWidth;
    score = 0;
    gameOver = false;
    scoreCounted = false; 
    scoreDisplay.textContent = `คะแนน: ${score}`;

    // 2. Hide UI Screens and Show Game Elements
    startScreen.classList.add('hidden');
    instructionsScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    
    player.classList.remove('hidden');
    obstacle.classList.remove('hidden');
    scoreDisplay.classList.remove('hidden');

    // 3. Reset Positions and Styles
    player.style.bottom = `${playerBottom}px`;
    obstacle.style.left = `${obstacleLeft}px`;

    // 4. Start Game Loops
    clearInterval(gameInterval);
    clearTimeout(obstacleInterval); 
    gameInterval = setInterval(gameLoop, 20); 

    // เริ่มการสร้างสิ่งกีดขวาง 
    generateObstacle(); 
}

function gameLoop() {
    if (gameOver) {
        clearInterval(gameInterval);
        clearTimeout(obstacleInterval);
        return;
    }

    // Gravity
    if (playerBottom > groundHeight && !isJumping) {
        playerBottom -= 5;
        player.style.bottom = `${playerBottom}px`;
    }

    // Obstacle movement
    obstacleLeft -= obstacleSpeed; 
    obstacle.style.left = `${obstacleLeft}px`;

    // การนับคะแนนเมื่อกระโดดข้ามสำเร็จ
    if (obstacleLeft + obstacle.offsetWidth < player.offsetLeft && !scoreCounted) {
        score++;
        scoreDisplay.textContent = `คะแนน: ${score}`;
        scoreCounted = true; 
    }

    // Collision detection
    const playerRect = player.getBoundingClientRect();
    const obstacleRect = obstacle.getBoundingClientRect();

    if (
        playerRect.left < obstacleRect.right &&
        playerRect.right > obstacleRect.left &&
        playerRect.top < obstacleRect.bottom &&
        playerRect.bottom > obstacleRect.top
    ) {
        endGame();
    }
}

function jump() {
    if (isJumping || gameOver) return;
    isJumping = true;
    let jumpHeight = 250; 
    let jumpSpeed = 12;  
    let intervalTime = 15; 

    // ส่วนกระโดดขึ้น
    let upInterval = setInterval(() => {
        if (playerBottom < groundHeight + jumpHeight) {
            playerBottom += jumpSpeed;
            player.style.bottom = `${playerBottom}px`;
        } else {
            clearInterval(upInterval);
            // ส่วนตกลง
            let downInterval = setInterval(() => {
                if (playerBottom > groundHeight) {
                    playerBottom -= jumpSpeed;
                    player.style.bottom = `${playerBottom}px`;
                } else {
                    clearInterval(downInterval);
                    playerBottom = groundHeight;
                    player.style.bottom = `${playerBottom}px`;
                    isJumping = false;
                }
            }, intervalTime);
        }
    }, intervalTime);
}

function generateObstacle() {
    if (gameOver) return;

    scoreCounted = false; 

    // 1. สุ่มขนาด: ให้มี 3 ทางเลือก (เล็ก 25%, กลาง 50%, ใหญ่ 25%)
    let newHeight;
    const randomChance = Math.random();

    if (randomChance < 0.25) { 
        newHeight = smallObstacleHeight; // เล็ก (30px)
    } else if (randomChance < 0.75) { 
        newHeight = normalObstacleHeight; // กลาง (40px)
    } else { 
        newHeight = largeObstacleHeight; // ใหญ่ (60px)
    }
    
    // กำหนดขนาดของสิ่งกีดขวาง
    obstacle.style.height = `${newHeight}px`;
    obstacle.style.width = `${newHeight}px`;

    // รีเซ็ตตำแหน่งให้แครอทเกิดจากขวา
    obstacleLeft = gameWidth;
    obstacle.style.left = `${obstacleLeft}px`;

    // 2. ตั้งเวลารอให้แครอทอันนี้เคลื่อนที่พ้นจอ
    const timeToClear = (gameWidth / obstacleSpeed) * 20; 

    // 3. สุ่มเวลาเกิดแครอทถัดไป: ใช้เวลาพ้นจอเป็น 'ค่าต่ำสุด' เพื่อแก้บั๊ก
    let nextSpawnTime = timeToClear + (Math.random() * 1000 + 500); 
    
    // ตั้งเวลาหน่วงสำหรับสิ่งกีดขวางถัดไป
    obstacleInterval = setTimeout(generateObstacle, nextSpawnTime);
}

function endGame() {
    gameOver = true;
    finalScoreDisplay.textContent = score;
    gameOverScreen.classList.remove('hidden');
    
    // ซ่อนองค์ประกอบเกมหลัก
    player.classList.add('hidden');
    obstacle.classList.add('hidden');
    scoreDisplay.classList.add('hidden');
    
    console.log("Game Over! Score:", score);
}

// --- Event Listeners ---

document.addEventListener('keydown', (event) => {
    if (event.code === 'Space' && !gameOver) {
        jump();
    }
});

// การควบคุม UI
startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

instructionsButton.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    instructionsScreen.classList.remove('hidden');
});

backToMenuButton.addEventListener('click', () => {
    instructionsScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

// --- เริ่มต้น: เรียกฟังก์ชัน initGame เพื่อแสดงหน้าปกเกม ---
window.onload = initGame;