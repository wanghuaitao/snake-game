// 增强版贪吃蛇游戏
// 技术栈：HTML5 Canvas + JavaScript + CSS3

// ==============================================
// 游戏常量和配置
// ==============================================

// 游戏画布配置
const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 400;
const GRID_SIZE = 20;

// 游戏初始配置
const INITIAL_SNAKE_LENGTH = 3;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 10;
const MAX_LEVEL = 10;
const LEADERBOARD_SIZE = 5;

// 难度设置
const DIFFICULTY = {
    easy: { speed: 200, speedIncrement: 15 },
    medium: { speed: 150, speedIncrement: 10 },
    hard: { speed: 100, speedIncrement: 5 }
};

// 道具设置
const POWER_UP_TYPES = {
    speed: { color: '#FFD700', duration: 5000, effect: 'speed' },
    slow: { color: '#1E90FF', duration: 5000, effect: 'slow' },
    invincibility: { color: '#9370DB', duration: 8000, effect: 'invincibility' },
    clone: { color: '#32CD32', duration: 0, effect: 'clone' }
};

const POWER_UP_SPAWN_RATE = 0.05; // 5% 概率生成道具

// 皮肤设置
const SKINS = {
    green: { head: '#4CAF50', body: '#45a049', border: '#388E3C' },
    blue: { head: '#2196F3', body: '#1976D2', border: '#0D47A1' },
    red: { head: '#F44336', body: '#D32F2F', border: '#B71C1C' },
    yellow: { head: '#FFC107', body: '#FFA000', border: '#FF6F00' }
};

// 背景设置
const BACKGROUNDS = {
    light: { color: '#f8f8f8', grid: '#e0e0e0' },
    dark: { color: '#2c3e50', grid: '#34495e' },
    grid: { color: '#ecf0f1', grid: '#bdc3c7' }
};

// ==============================================
// 游戏变量
// ==============================================

// 游戏核心变量
let canvas;
let ctx;
let snake;
let food;
let powerUp;
let direction;
let nextDirection;
let gameInterval;
let score;
let level;
let speed;
let speedIncrement;
let gameRunning;
let gamePaused;

// 游戏配置变量
let currentDifficulty;
let currentSkin;
let currentBackground;

// 道具相关变量
let powerUpActive;
let powerUpTimer;
let originalSpeed;
let isInvincible;

// ==============================================
// DOM元素
// ==============================================

let scoreElement;
let levelElement;
let startBtn;
let pauseBtn;
let resetBtn;
let difficultyOptions;
let skinOptions;
let bgOptions;
let eatSound;
let powerUpSound;
let gameOverSound;

// ==============================================
// 游戏初始化
// ==============================================

/**
 * 初始化游戏
 *  - 获取DOM元素
 *  - 设置画布尺寸
 *  - 初始化游戏状态
 *  - 绑定事件监听器
 */
function initGame() {
    // 获取DOM元素
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    scoreElement = document.getElementById('score');
    levelElement = document.getElementById('level');
    startBtn = document.getElementById('startBtn');
    pauseBtn = document.getElementById('pauseBtn');
    resetBtn = document.getElementById('resetBtn');
    difficultyOptions = document.querySelectorAll('input[name="difficulty"]');
    skinOptions = document.querySelectorAll('input[name="skin"]');
    bgOptions = document.querySelectorAll('input[name="bg"]');
    eatSound = document.getElementById('eatSound');
    powerUpSound = document.getElementById('powerUpSound');
    gameOverSound = document.getElementById('gameOverSound');
    
    // 设置画布尺寸
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;
    
    // 初始化游戏状态
    resetGame();
    
    // 显示排行榜
    displayLeaderboard();
    
    // 绑定事件监听器
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    resetBtn.addEventListener('click', resetGame);
    document.addEventListener('keydown', handleKeyPress);
    
    // 绑定难度选择事件
    difficultyOptions.forEach(option => {
        option.addEventListener('change', resetGame);
    });
    
    // 绑定皮肤选择事件
    skinOptions.forEach(option => {
        option.addEventListener('change', () => {
            currentSkin = document.querySelector('input[name="skin"]:checked').value;
            drawGame();
        });
    });
    
    // 绑定背景选择事件
    bgOptions.forEach(option => {
        option.addEventListener('change', () => {
            currentBackground = document.querySelector('input[name="bg"]:checked').value;
            drawGame();
        });
    });
    
    // 绘制初始游戏状态
    drawGame();
}

/**
 * 重置游戏
 *  - 停止游戏
 *  - 初始化蛇
 *  - 生成食物
 *  - 重置游戏状态
 *  - 更新UI
 */
function resetGame() {
    // 停止游戏
    clearInterval(gameInterval);
    
    // 获取当前难度
    currentDifficulty = document.querySelector('input[name="difficulty"]:checked').value;
    
    // 初始化蛇
    snake = [];
    for (let i = INITIAL_SNAKE_LENGTH - 1; i >= 0; i--) {
        snake.push({
            x: Math.floor(CANVAS_WIDTH / 2 / GRID_SIZE) * GRID_SIZE,
            y: Math.floor(CANVAS_HEIGHT / 2 / GRID_SIZE) * GRID_SIZE + i * GRID_SIZE
        });
    }
    
    // 初始化方向
    direction = 'up';
    nextDirection = 'up';
    
    // 生成食物
    generateFood();
    
    // 重置游戏状态
    score = 0;
    level = 1;
    speed = DIFFICULTY[currentDifficulty].speed;
    speedIncrement = DIFFICULTY[currentDifficulty].speedIncrement;
    gameRunning = false;
    gamePaused = false;
    powerUp = null;
    powerUpActive = false;
    powerUpTimer = null;
    originalSpeed = speed;
    isInvincible = false;
    
    // 获取当前皮肤和背景
    currentSkin = document.querySelector('input[name="skin"]:checked').value;
    currentBackground = document.querySelector('input[name="bg"]:checked').value;
    
    // 更新UI
    updateScore();
    updateLevel();
    
    // 绘制游戏
    drawGame();
    
    // 更新按钮状态
    startBtn.textContent = '开始游戏';
    pauseBtn.disabled = true;
}

// ==============================================
// 游戏控制
// ==============================================

/**
 * 开始游戏
 *  - 设置游戏状态为运行中
 *  - 启动游戏循环
 *  - 更新按钮状态
 */
function startGame() {
    if (!gameRunning) {
        gameRunning = true;
        gamePaused = false;
        gameInterval = setInterval(gameLoop, speed);
        startBtn.textContent = '游戏中';
        startBtn.disabled = true;
        pauseBtn.disabled = false;
    }
}

/**
 * 暂停/继续游戏
 *  - 切换游戏暂停状态
 *  - 暂停或恢复游戏循环
 *  - 更新按钮状态
 */
function togglePause() {
    if (gameRunning) {
        gamePaused = !gamePaused;
        if (gamePaused) {
            clearInterval(gameInterval);
            pauseBtn.textContent = '继续游戏';
        } else {
            gameInterval = setInterval(gameLoop, speed);
            pauseBtn.textContent = '暂停游戏';
        }
    }
}

/**
 * 游戏主循环
 *  - 更新方向
 *  - 移动蛇
 *  - 检查碰撞
 *  - 检查是否吃到食物
 *  - 检查是否吃到道具
 *  - 绘制游戏
 */
function gameLoop() {
    // 更新方向
    direction = nextDirection;
    
    // 移动蛇
    moveSnake();
    
    // 检查碰撞
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    // 检查是否吃到食物
    if (checkFoodCollision()) {
        eatFood();
    }
    
    // 检查是否吃到道具
    if (checkPowerUpCollision()) {
        activatePowerUp();
    }
    
    // 绘制游戏
    drawGame();
}

// ==============================================
// 游戏逻辑
// ==============================================

/**
 * 移动蛇
 *  - 创建新的头部
 *  - 根据方向移动头部
 *  - 将新头部添加到蛇的前面
 *  - 移除尾部（如果没有吃到食物）
 */
function moveSnake() {
    // 创建新的头部
    const head = {
        x: snake[0].x,
        y: snake[0].y
    };
    
    // 根据方向移动头部
    switch (direction) {
        case 'up':
            head.y -= GRID_SIZE;
            break;
        case 'down':
            head.y += GRID_SIZE;
            break;
        case 'left':
            head.x -= GRID_SIZE;
            break;
        case 'right':
            head.x += GRID_SIZE;
            break;
    }
    
    // 将新头部添加到蛇的前面
    snake.unshift(head);
    
    // 移除尾部（如果没有吃到食物）
    if (!checkFoodCollision()) {
        snake.pop();
    }
}

/**
 * 检查碰撞
 *  - 检查是否处于无敌状态
 *  - 检查边界碰撞
 *  - 检查自身碰撞
 *  - 返回碰撞结果
 */
function checkCollision() {
    // 如果处于无敌状态，忽略碰撞
    if (isInvincible) {
        return false;
    }
    
    const head = snake[0];
    
    // 检查边界碰撞
    if (head.x < 0 || head.x >= CANVAS_WIDTH || head.y < 0 || head.y >= CANVAS_HEIGHT) {
        return true;
    }
    
    // 检查自身碰撞
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

/**
 * 检查食物碰撞
 *  - 获取蛇头位置
 *  - 检查是否与食物位置重叠
 *  - 返回碰撞结果
 */
function checkFoodCollision() {
    const head = snake[0];
    return head.x === food.x && head.y === food.y;
}

/**
 * 吃食物
 *  - 播放音效
 *  - 增加得分
 *  - 检查是否升级
 *  - 生成新食物
 */
function eatFood() {
    // 播放音效
    playSound(eatSound);
    
    // 增加得分
    score += 10;
    updateScore();
    
    // 检查是否升级
    const newLevel = Math.floor(score / 50) + 1;
    if (newLevel > level && newLevel <= MAX_LEVEL) {
        level = newLevel;
        speed = Math.max(DIFFICULTY[currentDifficulty].speed - (level - 1) * speedIncrement, 50);
        updateLevel();
        
        // 重新设置游戏速度
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, speed);
    }
    
    // 生成新食物
    generateFood();
}

/**
 * 生成食物
 *  - 确保食物不会生成在蛇身上
 *  - 随机生成食物位置
 *  - 有一定概率生成道具
 */
function generateFood() {
    // 确保食物不会生成在蛇身上
    let validPosition = false;
    let newFood;
    
    while (!validPosition) {
        newFood = {
            x: Math.floor(Math.random() * (CANVAS_WIDTH / GRID_SIZE)) * GRID_SIZE,
            y: Math.floor(Math.random() * (CANVAS_HEIGHT / GRID_SIZE)) * GRID_SIZE
        };
        
        // 检查食物是否在蛇身上
        validPosition = true;
        for (let segment of snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                validPosition = false;
                break;
            }
        }
    }
    
    food = newFood;
    
    // 有一定概率生成道具
    if (Math.random() < POWER_UP_SPAWN_RATE) {
        generatePowerUp();
    } else {
        powerUp = null;
    }
}

// ==============================================
// 道具系统
// ==============================================

/**
 * 检查道具碰撞
 *  - 检查道具是否存在
 *  - 获取蛇头位置
 *  - 检查是否与道具位置重叠
 *  - 返回碰撞结果
 */
function checkPowerUpCollision() {
    if (!powerUp) return false;
    
    const head = snake[0];
    return head.x === powerUp.x && head.y === powerUp.y;
}

/**
 * 生成道具
 *  - 确保道具不会生成在蛇身上或食物上
 *  - 随机生成道具位置和类型
 */
function generatePowerUp() {
    // 确保道具不会生成在蛇身上或食物上
    let validPosition = false;
    let newPowerUp;
    
    while (!validPosition) {
        newPowerUp = {
            x: Math.floor(Math.random() * (CANVAS_WIDTH / GRID_SIZE)) * GRID_SIZE,
            y: Math.floor(Math.random() * (CANVAS_HEIGHT / GRID_SIZE)) * GRID_SIZE,
            type: Object.keys(POWER_UP_TYPES)[Math.floor(Math.random() * Object.keys(POWER_UP_TYPES).length)]
        };
        
        // 检查道具是否在蛇身上
        validPosition = true;
        for (let segment of snake) {
            if (segment.x === newPowerUp.x && segment.y === newPowerUp.y) {
                validPosition = false;
                break;
            }
        }
        
        // 检查道具是否在食物上
        if (validPosition && newPowerUp.x === food.x && newPowerUp.y === food.y) {
            validPosition = false;
        }
    }
    
    powerUp = newPowerUp;
}

/**
 * 激活道具
 *  - 播放音效
 *  - 获取道具类型
 *  - 清除之前的道具效果
 *  - 激活新道具效果
 *  - 设置道具计时器（如果需要）
 *  - 重新设置游戏速度（如果速度有变化）
 *  - 清除道具
 */
function activatePowerUp() {
    if (!powerUp) return;
    
    // 播放音效
    playSound(powerUpSound);
    
    const powerUpType = POWER_UP_TYPES[powerUp.type];
    
    // 清除之前的道具效果
    clearPowerUpEffect();
    
    // 激活新道具效果
    switch (powerUpType.effect) {
        case 'speed':
            originalSpeed = speed;
            speed = Math.max(speed - 50, 50);
            break;
        case 'slow':
            originalSpeed = speed;
            speed = speed + 50;
            break;
        case 'invincibility':
            isInvincible = true;
            break;
        case 'clone':
            // 克隆蛇的尾部
            if (snake.length > 1) {
                const tail = { ...snake[snake.length - 1] };
                snake.push(tail);
            }
            break;
    }
    
    // 设置道具计时器（如果需要）
    if (powerUpType.duration > 0) {
        powerUpActive = true;
        powerUpTimer = setTimeout(() => {
            clearPowerUpEffect();
        }, powerUpType.duration);
    }
    
    // 重新设置游戏速度（如果速度有变化）
    if (powerUpType.effect === 'speed' || powerUpType.effect === 'slow') {
        clearInterval(gameInterval);
        gameInterval = setInterval(gameLoop, speed);
    }
    
    // 清除道具
    powerUp = null;
}

/**
 * 清除道具效果
 *  - 清除计时器
 *  - 恢复原始速度
 *  - 关闭无敌状态
 *  - 重置道具状态
 */
function clearPowerUpEffect() {
    // 清除计时器
    if (powerUpTimer) {
        clearTimeout(powerUpTimer);
        powerUpTimer = null;
    }
    
    // 恢复原始速度
    if (originalSpeed) {
        speed = originalSpeed;
        if (gameRunning && !gamePaused) {
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, speed);
        }
    }
    
    // 关闭无敌状态
    isInvincible = false;
    
    // 重置道具状态
    powerUpActive = false;
}

// ==============================================
// 排行榜系统
// ==============================================

/**
 * 获取排行榜数据
 *  - 从本地存储获取排行榜
 *  - 如果不存在，返回空数组
 *  - 返回排行榜数据
 */
function getLeaderboard() {
    const leaderboard = localStorage.getItem('snakeLeaderboard');
    return leaderboard ? JSON.parse(leaderboard) : [];
}

/**
 * 保存分数到排行榜
 *  - 获取当前排行榜
 *  - 添加新分数
 *  - 按分数降序排序
 *  - 只保留前N个分数
 *  - 保存到本地存储
 *  - 更新排行榜显示
 */
function saveScore(score) {
    let leaderboard = getLeaderboard();
    
    // 添加新分数
    leaderboard.push(score);
    
    // 按分数降序排序
    leaderboard.sort((a, b) => b - a);
    
    // 只保留前N个分数
    leaderboard = leaderboard.slice(0, LEADERBOARD_SIZE);
    
    // 保存到本地存储
    localStorage.setItem('snakeLeaderboard', JSON.stringify(leaderboard));
    
    // 更新排行榜显示
    displayLeaderboard();
}

/**
 * 显示排行榜
 *  - 获取排行榜数据
 *  - 获取排行榜元素
 *  - 清空排行榜元素
 *  - 如果排行榜为空，显示暂无记录
 *  - 否则，显示排行榜数据
 */
function displayLeaderboard() {
    const leaderboard = getLeaderboard();
    const leaderboardElement = document.getElementById('leaderboard');
    
    leaderboardElement.innerHTML = '';
    
    if (leaderboard.length === 0) {
        leaderboardElement.innerHTML = '<p>暂无记录</p>';
        return;
    }
    
    leaderboard.forEach((score, index) => {
        const item = document.createElement('div');
        item.className = 'leaderboard-item';
        item.innerHTML = `<span>${index + 1}. 得分: ${score}</span>`;
        leaderboardElement.appendChild(item);
    });
}

// ==============================================
// 绘制功能
// ==============================================

/**
 * 绘制游戏
 *  - 清空画布
 *  - 绘制背景
 *  - 绘制网格
 *  - 绘制蛇
 *  - 绘制食物
 *  - 绘制道具
 *  - 如果游戏暂停，显示暂停消息
 */
function drawGame() {
    // 清空画布
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制背景
    const bg = BACKGROUNDS[currentBackground];
    ctx.fillStyle = bg.color;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 绘制网格
    ctx.strokeStyle = bg.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= CANVAS_WIDTH; i += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, CANVAS_HEIGHT);
        ctx.stroke();
    }
    for (let i = 0; i <= CANVAS_HEIGHT; i += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(CANVAS_WIDTH, i);
        ctx.stroke();
    }
    
    // 绘制蛇
    const skin = SKINS[currentSkin];
    for (let i = 0; i < snake.length; i++) {
        if (isInvincible) {
            // 无敌状态下的蛇颜色
            if (i === 0) {
                // 绘制蛇头
                ctx.fillStyle = '#FF69B4';
            } else {
                // 绘制蛇身
                ctx.fillStyle = '#FF1493';
            }
        } else {
            // 正常状态下的蛇颜色
            if (i === 0) {
                // 绘制蛇头
                ctx.fillStyle = skin.head;
            } else {
                // 绘制蛇身
                ctx.fillStyle = skin.body;
            }
        }
        ctx.fillRect(snake[i].x, snake[i].y, GRID_SIZE - 2, GRID_SIZE - 2);
        ctx.strokeStyle = isInvincible ? '#C71585' : skin.border;
        ctx.strokeRect(snake[i].x, snake[i].y, GRID_SIZE - 2, GRID_SIZE - 2);
    }
    
    // 绘制食物
    ctx.fillStyle = '#f44336';
    ctx.beginPath();
    ctx.arc(food.x + GRID_SIZE / 2, food.y + GRID_SIZE / 2, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    
    // 绘制道具
    if (powerUp) {
        const powerUpType = POWER_UP_TYPES[powerUp.type];
        ctx.fillStyle = powerUpType.color;
        ctx.beginPath();
        ctx.arc(powerUp.x + GRID_SIZE / 2, powerUp.y + GRID_SIZE / 2, GRID_SIZE / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.stroke();
    }
    
    // 如果游戏暂停，显示暂停消息
    if (gamePaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.fillStyle = 'white';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('游戏暂停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    }
}

// ==============================================
// 游戏结束
// ==============================================

/**
 * 游戏结束
 *  - 停止游戏
 *  - 更新游戏状态
 *  - 播放音效
 *  - 保存分数到排行榜
 *  - 显示游戏结束消息
 */
function gameOver() {
    clearInterval(gameInterval);
    gameRunning = false;
    startBtn.textContent = '重新开始';
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    
    // 播放音效
    playSound(gameOverSound);
    
    // 保存分数到排行榜
    saveScore(score);
    
    // 显示游戏结束消息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);
    ctx.font = '18px Arial';
    ctx.fillText(`最终得分: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
    ctx.fillText(`最终等级: ${level}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40);
}

// ==============================================
// 事件处理
// ==============================================

/**
 * 处理键盘事件
 *  - 监听方向键
 *  - 监听空格键
 */
function handleKeyPress(event) {
    switch (event.key) {
        case 'ArrowUp':
            if (direction !== 'down') {
                nextDirection = 'up';
            }
            break;
        case 'ArrowDown':
            if (direction !== 'up') {
                nextDirection = 'down';
            }
            break;
        case 'ArrowLeft':
            if (direction !== 'right') {
                nextDirection = 'left';
            }
            break;
        case 'ArrowRight':
            if (direction !== 'left') {
                nextDirection = 'right';
            }
            break;
        case ' ': // 空格键
            if (gameRunning) {
                togglePause();
            }
            break;
    }
}

// ==============================================
// UI控制
// ==============================================

/**
 * 更新得分
 *  - 更新得分显示
 */
function updateScore() {
    scoreElement.textContent = score;
}

/**
 * 更新等级
 *  - 更新等级显示
 */
function updateLevel() {
    levelElement.textContent = level;
}

// ==============================================
// 音效播放
// ==============================================

/**
 * 播放音效
 *  - 重置音效播放位置
 *  - 播放音效
 */
function playSound(sound) {
    sound.currentTime = 0;
    sound.play();
}

// ==============================================
// 页面加载完成后初始化游戏
// ==============================================

window.addEventListener('load', initGame);