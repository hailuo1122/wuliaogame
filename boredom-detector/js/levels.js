/**
 * 关卡配置模块 - 包含所有关卡的配置和逻辑
 * @module levels
 */

const Levels = {
    /**
     * 关卡配置数组
     * 每个关卡包含: id, title, description, theme, setup, cleanup, evaluate
     */
    configs: [
        // ========== 第1关: 热身 - 点击按钮100次 ==========
        {
            id: 1,
            title: '热身运动',
            description: '点击下方按钮100次，看看你的手指还好吗？',
            theme: '#ff6b6b',
            
            /**
             * 初始化关卡
             * @param {Object} game - 游戏主控制器引用
             */
            setup(game) {
                let count = 0;
                const target = 100;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第1关：热身运动</h2>
                    <p class="level-desc">点击下方按钮100次，看看你的手指还好吗？</p>
                    <div class="level-instruction">👆 点击次数：<span id="click-count">0</span> / ${target}</div>
                    <div class="click-counter" id="counter-display">0</div>
                    <button class="click-btn" id="main-click-btn">点我!</button>
                `);
                
                const counterDisplay = document.getElementById('counter-display');
                const clickCount = document.getElementById('click-count');
                const btn = document.getElementById('main-click-btn');
                
                btn.addEventListener('click', () => {
                    count++;
                    counterDisplay.textContent = count;
                    clickCount.textContent = count;
                    
                    // 视觉反馈
                    UI.flashGreen(btn);
                    
                    // 完成检测
                    if (count >= target) {
                        game.completeLevel({
                            clicks: count,
                            timeUsed: Date.now() - game.levelStartTime
                        });
                    }
                });
                
                // 存储清理函数
                this._cleanup = () => {
                    btn.replaceWith(btn.cloneNode(true));
                };
            },
            
            /**
             * 清理关卡
             */
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            /**
             * 评估关卡表现
             * @param {Object} data - 关卡数据
             * @returns {Object} 评估结果
             */
            evaluate(data) {
                const timeUsed = data.timeUsed || 30000;
                let score = 100;
                let comment = '';
                
                if (timeUsed < 10000) {
                    score = 100;
                    comment = '哇，你点击得比光速还快！是不是经常刷短视频？';
                } else if (timeUsed < 20000) {
                    score = 90;
                    comment = '手速不错，看来平时没少点外卖。';
                } else if (timeUsed < 40000) {
                    score = 70;
                    comment = '正常人水平，你的无聊程度还需进一步观察。';
                } else {
                    score = 50;
                    comment = '这么慢...你是不是边点边在思考人生？';
                }
                
                return { score, comment, icon: '👆' };
            }
        },
        
        // ========== 第2关: 耐心测试 - 进度条随机倒退 ==========
        {
            id: 2,
            title: '耐心测试',
            description: '点击按钮让进度条前进，但小心它会随机倒退！',
            theme: '#4ecdc4',
            
            setup(game) {
                let progress = 0;
                let regressions = 0;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第2关：耐心测试</h2>
                    <p class="level-desc">点击按钮让进度条前进，但小心它会随机倒退！</p>
                    <div class="level-instruction">🚫 不要放弃，撑到100%！</div>
                    <div class="test-progress-container">
                        <div class="test-progress-bar">
                            <div class="test-progress-fill" id="progress-fill" style="width: 0%"></div>
                        </div>
                        <div class="progress-percent" id="progress-percent">0%</div>
                    </div>
                    <button class="click-btn" id="progress-btn">前进 +5%</button>
                    <p style="color: var(--text-muted); margin-top: 15px;">倒退次数：<span id="regression-count">0</span></p>
                `);
                
                const progressFill = document.getElementById('progress-fill');
                const progressPercent = document.getElementById('progress-percent');
                const progressBtn = document.getElementById('progress-btn');
                const regressionCount = document.getElementById('regression-count');
                
                // 随机倒退定时器
                const regressionTimer = setInterval(() => {
                    if (Math.random() < 0.3 && progress > 0) {
                        const regression = Math.floor(Math.random() * 15) + 5;
                        progress = Math.max(0, progress - regression);
                        regressions++;
                        updateProgress();
                        UI.shake(progressFill.parentElement);
                    }
                }, 1000);
                
                const updateProgress = () => {
                    progressFill.style.width = `${progress}%`;
                    progressPercent.textContent = `${Math.round(progress)}%`;
                    regressionCount.textContent = regressions;
                };
                
                progressBtn.addEventListener('click', () => {
                    progress += 5;
                    updateProgress();
                    UI.flashGreen(progressBtn);
                    
                    if (progress >= 100) {
                        clearInterval(regressionTimer);
                        game.completeLevel({
                            regressions,
                            timeUsed: Date.now() - game.levelStartTime
                        });
                    }
                });
                
                this._cleanup = () => {
                    clearInterval(regressionTimer);
                    progressBtn.replaceWith(progressBtn.cloneNode(true));
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const regressions = data.regressions || 0;
                let score = 100;
                let comment = '';
                
                if (regressions === 0) {
                    score = 100;
                    comment = '运气好到爆！还是说你算准了倒退规律？';
                } else if (regressions < 5) {
                    score = 90;
                    comment = '耐心可嘉，看来你能忍受生活中的一点点小挫折。';
                } else if (regressions < 15) {
                    score = 70;
                    comment = '经历了不少倒退，但还是坚持下来了。';
                } else {
                    score = 60;
                    comment = '倒退了这么多次还能完成...你的毅力令人敬佩（或者你只是太无聊了）。';
                }
                
                return { score, comment, icon: '🐢' };
            }
        },
        
        // ========== 第3关: 手速 - 3秒内点击乱跑按钮 ==========
        {
            id: 3,
            title: '手速测试',
            description: '点击那个到处乱跑的按钮！你有3秒钟！',
            theme: '#ffe66d',
            
            setup(game) {
                let attempts = 0;
                let success = false;
                let timeLeft = 3000;
                let timer = null;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第3关：手速测试</h2>
                    <p class="level-desc">点击那个到处乱跑的按钮！你有3秒钟！</p>
                    <div class="timer-display" id="timer">3.00</div>
                    <div class="chase-container" id="chase-area">
                        <button class="chase-btn" id="chase-btn">抓我呀!</button>
                    </div>
                    <p style="color: var(--text-muted);">尝试次数：<span id="attempts">0</span></p>
                `);
                
                const chaseArea = document.getElementById('chase-area');
                const chaseBtn = document.getElementById('chase-btn');
                const timerDisplay = document.getElementById('timer');
                const attemptsDisplay = document.getElementById('attempts');
                
                const moveBtn = () => {
                    if (success) return;
                    const maxX = chaseArea.offsetWidth - 80;
                    const maxY = chaseArea.offsetHeight - 80;
                    const newX = Math.random() * maxX;
                    const newY = Math.random() * maxY;
                    chaseBtn.style.left = `${newX}px`;
                    chaseBtn.style.top = `${newY}px`;
                };
                
                // 初始位置
                moveBtn();
                
                // 定时移动
                const moveInterval = setInterval(moveBtn, 500);
                
                // 倒计时
                const startTime = Date.now();
                timer = setInterval(() => {
                    const elapsed = Date.now() - startTime;
                    timeLeft = Math.max(0, 3000 - elapsed);
                    timerDisplay.textContent = (timeLeft / 1000).toFixed(2);
                    
                    if (timeLeft <= 0) {
                        clearInterval(timer);
                        clearInterval(moveInterval);
                        chaseBtn.disabled = true;
                        chaseBtn.textContent = '时间到!';
                        
                        setTimeout(() => {
                            game.completeLevel({
                                success: false,
                                attempts,
                                timeUsed: 3000
                            });
                        }, 500);
                    }
                }, 10);
                
                chaseBtn.addEventListener('click', () => {
                    success = true;
                    clearInterval(timer);
                    clearInterval(moveInterval);
                    chaseBtn.textContent = '抓到了!';
                    chaseBtn.style.background = 'linear-gradient(135deg, var(--accent) 0%, var(--accent-dim) 100%)';
                    
                    setTimeout(() => {
                        game.completeLevel({
                            success: true,
                            attempts,
                            timeUsed: 3000 - timeLeft
                        });
                    }, 500);
                });
                
                // 记录鼠标进入次数
                chaseBtn.addEventListener('mouseenter', () => {
                    if (!success && timeLeft > 0) {
                        attempts++;
                        attemptsDisplay.textContent = attempts;
                        moveBtn();
                    }
                });
                
                this._cleanup = () => {
                    clearInterval(timer);
                    clearInterval(moveInterval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const success = data.success;
                const timeUsed = data.timeUsed || 3000;
                const attempts = data.attempts || 0;
                let score = 0;
                let comment = '';
                
                if (success && timeUsed < 500) {
                    score = 100;
                    comment = '光速捕手！你的手是闪电做的吗？';
                } else if (success && timeUsed < 1500) {
                    score = 90;
                    comment = '手速惊人，看来你玩游戏没少练。';
                } else if (success) {
                    score = 70;
                    comment = '勉强抓住了，是不是差点放弃？';
                } else {
                    score = 30;
                    comment = '哈哈哈，连个按钮都抓不到，你是有多慢？';
                }
                
                return { score, comment, icon: success ? '⚡' : '🐌' };
            }
        },
        
        // ========== 第4关: 平衡 - 鼠标保持在线上5秒 ==========
        {
            id: 4,
            title: '平衡测试',
            description: '把鼠标指针保持在中间那条线上5秒钟，偏离就重置！',
            theme: '#95e1d3',
            
            setup(game) {
                let timeOnLine = 0;
                let resets = 0;
                const targetTime = 5000;
                let lastCheck = Date.now();
                let isOnLine = false;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第4关：平衡测试</h2>
                    <p class="level-desc">把鼠标指针保持在中间那条线上5秒钟，偏离就重置！</p>
                    <div class="balance-container">
                        <div class="balance-zone" id="balance-zone">
                            <div class="balance-line"></div>
                            <div class="balance-indicator" id="indicator"></div>
                        </div>
                        <div class="balance-timer">坚持时间：<span id="balance-time">0.0</span>秒 / 5秒</div>
                        <p style="color: var(--text-muted); margin-top: 10px;">重置次数：<span id="reset-count">0</span></p>
                    </div>
                `);
                
                const zone = document.getElementById('balance-zone');
                const indicator = document.getElementById('indicator');
                const timeDisplay = document.getElementById('balance-time');
                const resetDisplay = document.getElementById('reset-count');
                
                const checkTimer = setInterval(() => {
                    if (isOnLine) {
                        const now = Date.now();
                        timeOnLine += now - lastCheck;
                        lastCheck = now;
                        
                        timeDisplay.textContent = (timeOnLine / 1000).toFixed(1);
                        
                        if (timeOnLine >= targetTime) {
                            clearInterval(checkTimer);
                            game.completeLevel({
                                resets,
                                success: true
                            });
                        }
                    } else {
                        lastCheck = Date.now();
                    }
                }, 50);
                
                zone.addEventListener('mousemove', (e) => {
                    const rect = zone.getBoundingClientRect();
                    const y = e.clientY - rect.top;
                    const centerX = rect.height / 2;
                    const distance = Math.abs(y - centerX);
                    
                    indicator.style.left = `${e.clientX - rect.left}px`;
                    indicator.style.top = `${y}px`;
                    
                    if (distance < 20) {
                        isOnLine = true;
                        indicator.style.background = 'var(--accent)';
                        indicator.style.boxShadow = '0 0 20px var(--accent)';
                    } else {
                        if (isOnLine && timeOnLine > 100) {
                            resets++;
                            resetDisplay.textContent = resets;
                            UI.shake(zone);
                        }
                        isOnLine = false;
                        timeOnLine = 0;
                        timeDisplay.textContent = '0.0';
                        indicator.style.background = 'var(--warning)';
                        indicator.style.boxShadow = '0 0 20px var(--warning)';
                    }
                });
                
                zone.addEventListener('mouseleave', () => {
                    if (isOnLine && timeOnLine > 100) {
                        resets++;
                        resetDisplay.textContent = resets;
                    }
                    isOnLine = false;
                    timeOnLine = 0;
                    timeDisplay.textContent = '0.0';
                });
                
                this._cleanup = () => {
                    clearInterval(checkTimer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const resets = data.resets || 0;
                let score = 100;
                let comment = '';
                
                if (resets === 0) {
                    score = 100;
                    comment = '完美的稳定性！你是机器人吗？';
                } else if (resets < 3) {
                    score = 90;
                    comment = '手很稳，外科医生级别。';
                } else if (resets < 10) {
                    score = 70;
                    comment = '还可以，但你的手抖得像喝了十杯咖啡。';
                } else {
                    score = 50;
                    comment = '重置这么多次...你的手是面条做的吗？';
                }
                
                return { score, comment, icon: '⚖️' };
            }
        },
        
        // ========== 第5关: 记忆 - 记住数字 ==========
        {
            id: 5,
            title: '记忆力测试',
            description: '记住显示的数字，然后输入。每轮数字会越来越长！',
            theme: '#dda0dd',
            
            setup(game) {
                let round = 1;
                let correctRounds = 0;
                const maxRounds = 5;
                let currentNumber = '';
                let phase = 'show'; // 'show' or 'input'
                
                const generateNumber = (length) => {
                    let num = '';
                    for (let i = 0; i < length; i++) {
                        num += Math.floor(Math.random() * 10);
                    }
                    return num;
                };
                
                const showRound = () => {
                    const length = round + 2; // 从3位开始，每轮+1
                    currentNumber = generateNumber(length);
                    phase = 'show';
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">第5关：记忆力测试</h2>
                        <p class="level-desc">记住显示的数字，然后输入。每轮数字会越来越长！</p>
                        <div class="level-instruction">第 ${round} / ${maxRounds} 轮 - 记住这个数字！</div>
                        <div class="memory-display" id="memory-num">${currentNumber}</div>
                        <div class="memory-timer" id="memory-timer">记忆时间：10秒</div>
                    `);
                    
                    let timeLeft = 10;
                    const timerEl = document.getElementById('memory-timer');
                    const numEl = document.getElementById('memory-num');
                    
                    const timer = setInterval(() => {
                        timeLeft--;
                        timerEl.textContent = `记忆时间：${timeLeft}秒`;
                        
                        if (timeLeft <= 0) {
                            clearInterval(timer);
                            showInput();
                        }
                    }, 1000);
                    
                    this._currentTimer = timer;
                };
                
                const showInput = () => {
                    phase = 'input';
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">第5关：记忆力测试</h2>
                        <p class="level-desc">输入你记住的数字！</p>
                        <div class="level-instruction">第 ${round} / ${maxRounds} 轮 - 输入数字</div>
                        <input type="text" class="memory-input" id="memory-input" placeholder="输入数字" maxlength="10" autocomplete="off">
                        <button class="main-btn" id="submit-btn" style="margin-top: 20px;">确认</button>
                    `);
                    
                    const input = document.getElementById('memory-input');
                    const submitBtn = document.getElementById('submit-btn');
                    
                    input.focus();
                    
                    submitBtn.addEventListener('click', checkAnswer);
                    input.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') checkAnswer();
                    });
                };
                
                const checkAnswer = () => {
                    const input = document.getElementById('memory-input');
                    const answer = input.value.trim();
                    
                    if (answer === currentNumber) {
                        correctRounds++;
                        UI.flashGreen(input);
                    } else {
                        UI.flashRed(input);
                    }
                    
                    round++;
                    
                    if (round <= maxRounds) {
                        setTimeout(showRound, 1000);
                    } else {
                        game.completeLevel({
                            correctRounds,
                            totalRounds: maxRounds
                        });
                    }
                };
                
                showRound();
                
                this._cleanup = () => {
                    if (this._currentTimer) clearInterval(this._currentTimer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const correct = data.correctRounds || 0;
                const total = data.totalRounds || 5;
                let score = Math.round((correct / total) * 100);
                let comment = '';
                
                if (correct === 5) {
                    comment = '过目不忘！你的大脑是硬盘做的吗？';
                } else if (correct >= 4) {
                    comment = '记忆力很好，但还不是最顶级的。';
                } else if (correct >= 2) {
                    comment = '记忆力一般，是不是经常忘记带钥匙？';
                } else {
                    comment = '金鱼的记忆都比你好...';
                }
                
                return { score, comment, icon: '🧠' };
            }
        },
        
        // ========== 第6关: 反应力 - 绿色点击/红色不点 ==========
        {
            id: 6,
            title: '反应力测试',
            description: '绿色按钮点击，红色按钮不要点！连续判断20次！',
            theme: '#98d8c8',
            
            setup(game) {
                let correctCount = 0;
                let wrongCount = 0;
                let totalTrials = 0;
                const maxTrials = 20;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第6关：反应力测试</h2>
                    <p class="level-desc">绿色按钮点击，红色按钮不要点！连续判断20次！</p>
                    <div class="level-instruction" id="trial-count">第 1 / ${maxTrials} 次</div>
                    <div class="reaction-container">
                        <button class="reaction-btn green" id="green-btn">点我!</button>
                        <button class="reaction-btn red" id="red-btn">别点!</button>
                    </div>
                    <div class="reaction-score">
                        正确：<span id="correct">0</span> | 错误：<span id="wrong">0</span>
                    </div>
                `);
                
                const greenBtn = document.getElementById('green-btn');
                const redBtn = document.getElementById('red-btn');
                const trialCount = document.getElementById('trial-count');
                const correctDisplay = document.getElementById('correct');
                const wrongDisplay = document.getElementById('wrong');
                
                const isGreenTurn = () => Math.random() < 0.5;
                let currentIsGreen = isGreenTurn();
                let canClick = true;
                
                const updateButtons = () => {
                    canClick = true;
                    currentIsGreen = isGreenTurn();
                    greenBtn.disabled = false;
                    redBtn.disabled = false;
                };
                
                const endTrial = (clickedGreen) => {
                    if (!canClick) return;
                    canClick = false;
                    
                    totalTrials++;
                    
                    if (currentIsGreen === clickedGreen) {
                        correctCount++;
                        correctDisplay.textContent = correctCount;
                        UI.flashGreen(clickedGreen ? greenBtn : redBtn);
                    } else {
                        wrongCount++;
                        wrongDisplay.textContent = wrongCount;
                        UI.flashRed(clickedGreen ? greenBtn : redBtn);
                    }
                    
                    if (totalTrials >= maxTrials) {
                        greenBtn.disabled = true;
                        redBtn.disabled = true;
                        setTimeout(() => {
                            game.completeLevel({
                                correct: correctCount,
                                wrong: wrongCount,
                                total: maxTrials
                            });
                        }, 500);
                    } else {
                        trialCount.textContent = `第 ${totalTrials + 1} / ${maxTrials} 次`;
                        setTimeout(updateButtons, 300);
                    }
                };
                
                greenBtn.addEventListener('click', () => endTrial(true));
                redBtn.addEventListener('click', () => endTrial(false));
                
                this._cleanup = () => {
                    greenBtn.replaceWith(greenBtn.cloneNode(true));
                    redBtn.replaceWith(redBtn.cloneNode(true));
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const correct = data.correct || 0;
                const total = data.total || 20;
                let score = Math.round((correct / total) * 100);
                let comment = '';
                
                if (correct >= 18) {
                    comment = '反应神速！你的神经是光纤做的吗？';
                } else if (correct >= 14) {
                    comment = '反应不错，但还有提升空间。';
                } else if (correct >= 10) {
                    comment = '反应一般，是不是昨晚没睡好？';
                } else {
                    comment = '你是故意点错的吧？还是反应真的这么慢？';
                }
                
                return { score, comment, icon: '🎯' };
            }
        },
        
        // ========== 第7关: 忠诚度 - 盯着图不动鼠标 ==========
        {
            id: 7,
            title: '忠诚度测试',
            description: '盯着中间的图10秒钟，千万不要移动鼠标！',
            theme: '#f7dc6f',
            
            setup(game) {
                let timeStared = 0;
                let scares = 0;
                const targetTime = 10000;
                let lastMove = Date.now();
                
                UI.setLevelContent(`
                    <h2 class="level-title">第7关：忠诚度测试</h2>
                    <p class="level-desc">盯着中间的图10秒钟，千万不要移动鼠标！</p>
                    <div class="loyalty-container">
                        <div class="stare-zone" id="stare-zone">
                            <div class="stare-image" id="stare-image">👁️</div>
                        </div>
                        <div class="loyalty-timer">坚持时间：<span id="stare-time">0.0</span>秒 / 10秒</div>
                        <p style="color: var(--text-muted); margin-top: 10px;">被吓到次数：<span id="scare-count">0</span></p>
                    </div>
                `);
                
                const zone = document.getElementById('stare-zone');
                const image = document.getElementById('stare-image');
                const timeDisplay = document.getElementById('stare-time');
                const scareDisplay = document.getElementById('scare-count');
                
                // 恐吓动画
                const scareTimer = setInterval(() => {
                    if (Math.random() < 0.15) {
                        scares++;
                        scareDisplay.textContent = scares;
                        zone.classList.add('scared');
                        image.textContent = '😱';
                        UI.shake(zone);
                        
                        setTimeout(() => {
                            zone.classList.remove('scared');
                            image.textContent = '👁️';
                        }, 300);
                    }
                }, 800);
                
                // 计时器
                const checkTimer = setInterval(() => {
                    const now = Date.now();
                    if (now - lastMove > 100) {
                        timeStared += 50;
                        timeDisplay.textContent = (timeStared / 1000).toFixed(1);
                        
                        if (timeStared >= targetTime) {
                            clearInterval(checkTimer);
                            clearInterval(scareTimer);
                            game.completeLevel({
                                scares,
                                success: true
                            });
                        }
                    }
                }, 50);
                
                // 鼠标移动重置
                document.addEventListener('mousemove', () => {
                    lastMove = Date.now();
                });
                
                this._cleanup = () => {
                    clearInterval(checkTimer);
                    clearInterval(scareTimer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const scares = data.scares || 0;
                let score = 100;
                let comment = '';
                
                if (scares === 0) {
                    score = 100;
                    comment = '心如止水！你是在冥想吗？';
                } else if (scares < 3) {
                    score = 90;
                    comment = '心理素质不错，很少被吓到。';
                } else if (scares < 6) {
                    score = 70;
                    comment = '被吓到了几次，但还是坚持下来了。';
                } else {
                    score = 50;
                    comment = '胆子这么小，你生活中是不是很容易被惊吓？';
                }
                
                return { score, comment, icon: '👁️' };
            }
        },
        
        // ========== 第8关: 服从性 - 奇怪操作 ==========
        {
            id: 8,
            title: '服从性测试',
            description: '按照指令完成奇怪的操作！',
            theme: '#bb8fce',
            
            setup(game) {
                let currentInstruction = 0;
                let completedCount = 0;
                
                const instructions = [
                    { text: '请将浏览器窗口缩小到最小', check: () => window.innerWidth < 500 || window.innerHeight < 400 },
                    { text: '请将浏览器窗口放大到最大', check: () => window.innerWidth > 1000 || window.innerHeight > 600 },
                    { text: '请快速晃动鼠标3秒', check: () => false, timer: 3000 },
                    { text: '请盯着屏幕左上角3秒', check: () => false, timer: 3000 }
                ];
                
                const showInstruction = () => {
                    const inst = instructions[currentInstruction];
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">第8关：服从性测试</h2>
                        <p class="level-desc">按照指令完成奇怪的操作！</p>
                        <div class="level-instruction">第 ${currentInstruction + 1} / ${instructions.length} 个指令</div>
                        <div class="obey-instruction">${inst.text}</div>
                        <div class="obey-status" id="obey-status">等待完成...</div>
                        <button class="main-btn" id="skip-btn" style="margin-top: 20px; opacity: 0;">我完成了</button>
                    `);
                    
                    const status = document.getElementById('obey-status');
                    const skipBtn = document.getElementById('skip-btn');
                    
                    if (inst.timer) {
                        let timeLeft = inst.timer / 1000;
                        const timer = setInterval(() => {
                            timeLeft--;
                            status.textContent = `剩余 ${timeLeft} 秒...`;
                            
                            if (timeLeft <= 0) {
                                clearInterval(timer);
                                completedCount++;
                                nextInstruction();
                            }
                        }, 1000);
                        
                        this._currentTimer = timer;
                    } else {
                        // 窗口大小检测
                        const checkInterval = setInterval(() => {
                            if (inst.check()) {
                                clearInterval(checkInterval);
                                completedCount++;
                                status.textContent = '✓ 完成！';
                                setTimeout(nextInstruction, 500);
                            }
                        }, 100);
                        
                        this._checkInterval = checkInterval;
                        
                        // 显示跳过按钮（5秒后）
                        setTimeout(() => {
                            skipBtn.style.opacity = '1';
                        }, 5000);
                        
                        skipBtn.addEventListener('click', () => {
                            clearInterval(checkInterval);
                            nextInstruction();
                        });
                    }
                };
                
                const nextInstruction = () => {
                    if (this._currentTimer) clearInterval(this._currentTimer);
                    if (this._checkInterval) clearInterval(this._checkInterval);
                    
                    currentInstruction++;
                    
                    if (currentInstruction < instructions.length) {
                        showInstruction();
                    } else {
                        game.completeLevel({
                            completed: completedCount,
                            total: instructions.length
                        });
                    }
                };
                
                showInstruction();
                
                this._cleanup = () => {
                    if (this._currentTimer) clearInterval(this._currentTimer);
                    if (this._checkInterval) clearInterval(this._checkInterval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const completed = data.completed || 0;
                const total = data.total || 4;
                let score = Math.round((completed / total) * 100);
                let comment = '';
                
                if (completed === total) {
                    comment = '完全服从！你是一个完美的实验对象。';
                } else if (completed >= 3) {
                    comment = '大部分指令都完成了，你是那种听老师话的好学生吧？';
                } else if (completed >= 2) {
                    comment = '选择性服从，有主见。';
                } else {
                    comment = '你是个叛逆者！或者说...你根本没听指令？';
                }
                
                return { score, comment, icon: '🎮' };
            }
        },
        
        // ========== 第9关: 哲学关 - 回答问题等30秒 ==========
        {
            id: 9,
            title: '哲学思考',
            description: '这里有一些问题需要你思考...',
            theme: '#85c1e9',
            
            setup(game) {
                const questions = [
                    '你为什么还在玩这个无聊的游戏？',
                    '你的人生目标是什么？',
                    '你是真实的吗？还是只是一段代码？',
                    '如果你现在关掉这个页面，会改变什么吗？'
                ];
                
                const question = questions[Math.floor(Math.random() * questions.length)];
                let timeWaited = 0;
                const targetTime = 30000;
                let clicks = 0;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第9关：哲学思考</h2>
                    <p class="level-desc">请认真思考以下问题...</p>
                    <div class="philosophy-container">
                        <div class="philosophy-question">"${question}"</div>
                        <div class="philosophy-thinker">🤔</div>
                        <div class="think-timer" id="think-timer">思考中... 30秒</div>
                        <button class="main-btn" id="done-btn" style="opacity: 0; margin-top: 20px;">我思考完了</button>
                        <p style="color: var(--text-muted); margin-top: 10px;">点击次数：<span id="click-count">0</span></p>
                    </div>
                `);
                
                const timerDisplay = document.getElementById('think-timer');
                const doneBtn = document.getElementById('done-btn');
                const clickCountDisplay = document.getElementById('click-count');
                
                const timer = setInterval(() => {
                    timeWaited += 100;
                    const remaining = Math.max(0, (targetTime - timeWaited) / 1000);
                    timerDisplay.textContent = `思考中... ${remaining.toFixed(0)}秒`;
                    
                    if (timeWaited >= targetTime * 0.5) {
                        doneBtn.style.opacity = '0.5';
                    }
                    if (timeWaited >= targetTime) {
                        doneBtn.style.opacity = '1';
                        doneBtn.disabled = false;
                    }
                }, 100);
                
                // 记录点击
                document.addEventListener('click', () => {
                    clicks++;
                    if (clickCountDisplay) clickCountDisplay.textContent = clicks;
                });
                
                doneBtn.addEventListener('click', () => {
                    clearInterval(timer);
                    game.completeLevel({
                        timeWaited,
                        clicks,
                        finished: timeWaited >= targetTime
                    });
                });
                
                this._cleanup = () => {
                    clearInterval(timer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const timeWaited = data.timeWaited || 0;
                const clicks = data.clicks || 0;
                const finished = data.finished;
                let score = 0;
                let comment = '';
                
                if (finished) {
                    score = 100;
                    comment = '你真的等了30秒！你对无聊的忍耐力令人敬佩。';
                } else if (timeWaited > 20000) {
                    score = 70;
                    comment = '差不多等够了，但还是要提前结束。';
                } else if (timeWaited > 10000) {
                    score = 50;
                    comment = '没耐心等下去？看来你确实很无聊。';
                } else {
                    score = 30;
                    comment = '这么快就想通了？还是说你根本没思考？';
                }
                
                if (clicks > 20) {
                    comment += ` (期间你点击了${clicks}次，躁动不安啊)`;
                }
                
                return { score, comment, icon: '🤔' };
            }
        },
        
        // ========== 第10关: 终极耐力 - 等60秒 ==========
        {
            id: 10,
            title: '终极耐力',
            description: '什么都不做，等待60秒！屏幕会疯狂诱导你！',
            theme: '#f1948a',
            
            setup(game) {
                let timeWaited = 0;
                const targetTime = 60000;
                let clickedTemptation = false;
                let temptationClicks = 0;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第10关：终极耐力</h2>
                    <p class="level-desc">什么都不做，等待60秒！</p>
                    <div class="level-instruction" style="background: rgba(255,107,107,0.2); border-color: rgba(255,107,107,0.3);">
                        ⚠️ 不要点击任何按钮！
                    </div>
                    <div class="endurance-container">
                        <div class="endurance-timer" id="endurance-timer">60</div>
                        <div class="endurance-temptations" id="temptations"></div>
                    </div>
                    <p style="color: var(--text-muted);">点击诱惑按钮次数：<span id="temptation-clicks">0</span></p>
                `);
                
                const timerDisplay = document.getElementById('endurance-timer');
                const temptationsContainer = document.getElementById('temptations');
                const clicksDisplay = document.getElementById('temptation-clicks');
                
                // 生成诱惑按钮
                const temptTexts = [
                    '点我！', '这里有好东西！', '别等了！', 
                    '点一下嘛~', '真的不点吗？', '快点！',
                    '我很好玩的！', '放弃吧！', '这太无聊了！',
                    '有惊喜！', '真的！', '来吧！'
                ];
                
                const createTemptation = () => {
                    const btn = document.createElement('button');
                    btn.className = 'temptation-btn';
                    btn.textContent = temptTexts[Math.floor(Math.random() * temptTexts.length)];
                    btn.style.left = `${Math.random() * 80 + 10}%`;
                    btn.style.top = `${Math.random() * 80 + 10}%`;
                    
                    btn.addEventListener('click', () => {
                        temptationClicks++;
                        clicksDisplay.textContent = temptationClicks;
                        btn.remove();
                        UI.shake(timerDisplay);
                    });
                    
                    temptationsContainer.appendChild(btn);
                    
                    // 自动消失
                    setTimeout(() => btn.remove(), 3000);
                };
                
                // 诱惑定时器
                const temptationTimer = setInterval(createTemptation, 1500);
                
                // 主计时器
                const mainTimer = setInterval(() => {
                    timeWaited += 100;
                    const remaining = Math.max(0, (targetTime - timeWaited) / 1000);
                    timerDisplay.textContent = remaining.toFixed(0);
                    
                    if (timeWaited >= targetTime) {
                        clearInterval(mainTimer);
                        clearInterval(temptationTimer);
                        temptationsContainer.innerHTML = '';
                        timerDisplay.textContent = '完成！';
                        timerDisplay.style.color = 'var(--accent)';
                        
                        setTimeout(() => {
                            game.completeLevel({
                                temptationClicks,
                                success: temptationClicks === 0
                            });
                        }, 500);
                    }
                }, 100);
                
                this._cleanup = () => {
                    clearInterval(mainTimer);
                    clearInterval(temptationTimer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const clicks = data.temptationClicks || 0;
                let score = 100 - clicks * 10;
                score = Math.max(0, score);
                let comment = '';
                
                if (clicks === 0) {
                    comment = '完美！你没有屈服于任何诱惑！你的意志力简直可怕！';
                } else if (clicks < 3) {
                    comment = `还是点了${clicks}次...但至少你撑到了最后。`;
                } else if (clicks < 10) {
                    comment = `${clicks}次点击！你的自制力需要加强。`;
                } else {
                    comment = `点了${clicks}次？你是不是把诱惑按钮当成了游戏目标？`;
                }
                
                return { score, comment, icon: clicks === 0 ? '🏆' : '🤦' };
            }
        },
        
        // ========== 第11关: 隐藏关 - 找1px按钮 ==========
        {
            id: 11,
            title: '隐藏任务',
            description: '在页面的某个角落，藏着一个微小的按钮...',
            theme: '#82e0aa',
            
            setup(game) {
                let clicks = 0;
                let found = false;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第11关：隐藏任务</h2>
                    <p class="level-desc">在页面的某个角落，藏着一个微小的按钮...</p>
                    <div class="level-instruction">🔍 找到它并点击！</div>
                    <div class="hidden-btn-container" id="hidden-container">
                        <button class="hidden-btn" id="hidden-btn"></button>
                        <p class="hint-text">提示：它只有1像素大，移动鼠标仔细找...</p>
                    </div>
                    <p style="color: var(--text-muted);">点击次数：<span id="click-count">0</span></p>
                `);
                
                const container = document.getElementById('hidden-container');
                const hiddenBtn = document.getElementById('hidden-btn');
                const clickDisplay = document.getElementById('click-count');
                
                // 随机位置
                const randomX = Math.random() * 90 + 5;
                const randomY = Math.random() * 90 + 5;
                hiddenBtn.style.left = `${randomX}%`;
                hiddenBtn.style.top = `${randomY}%`;
                
                // 记录错误点击
                container.addEventListener('click', (e) => {
                    if (e.target !== hiddenBtn && !found) {
                        clicks++;
                        clickDisplay.textContent = clicks;
                    }
                });
                
                hiddenBtn.addEventListener('click', () => {
                    found = true;
                    hiddenBtn.style.width = '50px';
                    hiddenBtn.style.height = '50px';
                    hiddenBtn.style.borderRadius = '50%';
                    hiddenBtn.style.background = 'var(--accent)';
                    hiddenBtn.style.boxShadow = '0 0 30px var(--accent)';
                    
                    setTimeout(() => {
                        game.completeLevel({
                            found: true,
                            wrongClicks: clicks
                        });
                    }, 500);
                });
                
                this._cleanup = () => {
                    hiddenBtn.replaceWith(hiddenBtn.cloneNode(true));
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const clicks = data.wrongClicks || 0;
                let score = Math.max(50, 100 - clicks);
                let comment = '';
                
                if (clicks === 0) {
                    comment = '眼神太好了！你是不是玩过"找你妹"？';
                } else if (clicks < 10) {
                    comment = `只用了${clicks}次就找到了，观察力不错。`;
                } else if (clicks < 30) {
                    comment = `${clicks}次点击...虽然找到了，但眼睛很累吧？`;
                } else {
                    comment = `${clicks}次点击！你是在乱点吧？`;
                }
                
                return { score, comment, icon: '🔍' };
            }
        },
        
        // ========== 第12关: 大Boss - 点击500次 ==========
        {
            id: 12,
            title: '最终BOSS',
            description: '点击按钮500次！中途会有干扰...',
            theme: '#f8b500',
            
            setup(game) {
                let count = 0;
                const target = 500;
                let confirms = 0;
                let running = true;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第12关：最终BOSS</h2>
                    <p class="level-desc">点击按钮500次！中途会有干扰...</p>
                    <div class="boss-container">
                        <div class="boss-counter" id="boss-counter">0</div>
                        <button class="click-btn" id="boss-btn" style="width: 200px; height: 200px; font-size: 2rem;">
                            点我！<br><small>还差 ${target}</small>
                        </button>
                    </div>
                `);
                
                const counter = document.getElementById('boss-counter');
                const btn = document.getElementById('boss-btn');
                
                // 确认弹窗触发点
                const checkPoints = [100, 200, 300, 400];
                
                btn.addEventListener('click', async () => {
                    if (!running) return;
                    
                    count++;
                    counter.textContent = count;
                    btn.querySelector('small').textContent = `还差 ${target - count}`;
                    
                    // 检查是否需要弹出确认框
                    if (checkPoints.includes(count)) {
                        running = false;
                        confirms++;
                        
                        const shouldContinue = await UI.showConfirm({
                            title: '你确定要继续吗？',
                            message: `你已经点击了 ${count} 次了...真的要继续这个无聊的任务吗？`,
                            confirmText: '继续！',
                            cancelText: '放弃...'
                        });
                        
                        if (!shouldContinue) {
                            game.completeLevel({
                                count,
                                target,
                                confirms,
                                gaveUp: true
                            });
                            return;
                        }
                        
                        running = true;
                    }
                    
                    // 完成
                    if (count >= target) {
                        game.completeLevel({
                            count,
                            target,
                            confirms,
                            gaveUp: false
                        });
                    }
                });
                
                this._cleanup = () => {
                    btn.replaceWith(btn.cloneNode(true));
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const count = data.count || 0;
                const target = data.target || 500;
                const gaveUp = data.gaveUp;
                const confirms = data.confirms || 0;
                
                let score = Math.round((count / target) * 100);
                let comment = '';
                
                if (!gaveUp && count >= target) {
                    if (confirms === 0) {
                        comment = '你连确认弹窗都没触发就完成了！太强了！';
                    } else {
                        comment = `点击${count}次！你真的完成了这个无聊的任务！你确定你不是机器人？`;
                    }
                } else if (count > 300) {
                    comment = `点击了${count}次后放弃...差点就成功了，但还是被无聊打败了。`;
                } else if (count > 100) {
                    comment = `${count}次点击后放弃...你的耐心有限啊。`;
                } else {
                    comment = '这么快就放弃了？看来你是真的无聊，但不够无聊到完成这个任务。';
                }
                
                return { score, comment, icon: gaveUp ? '🏳️' : '👑' };
            }
        },
        
        // ========== 第13关: 反人类操作 - 鼠标方向反转 ==========
        {
            id: 13,
            title: '反人类操作',
            description: '鼠标方向完全反转！上下左右全部颠倒，在这个状态下点击目标按钮！',
            theme: '#e74c3c',
            
            setup(game) {
                let clicks = 0;
                const target = 5;
                let invertedCursor = { x: 0, y: 0 };
                let realCursor = { x: 0, y: 0 };
                
                UI.setLevelContent(`
                    <h2 class="level-title">第13关：反人类操作</h2>
                    <p class="level-desc">鼠标方向完全反转！上下左右全部颠倒，点击红色目标按钮！</p>
                    <div class="level-instruction">已点击：<span id="click-count">0</span> / ${target}</div>
                    <div class="inverted-container" id="inverted-area" style="position: relative; width: 100%; height: 300px; background: #1a1a2e; border-radius: 10px; overflow: hidden;">
                        <div class="inverted-cursor" id="fake-cursor" style="position: absolute; width: 20px; height: 20px; background: #00ff88; border-radius: 50%; pointer-events: none; transition: none; z-index: 100;"></div>
                        <button class="inverted-target" id="target-btn" style="position: absolute; width: 60px; height: 60px; background: #e74c3c; border: none; border-radius: 50%; color: white; font-size: 14px; cursor: none;">点我!</button>
                    </div>
                    <p style="color: var(--text-muted); margin-top: 10px;">提示：你的鼠标移动方向是反的...</p>
                `);
                
                const area = document.getElementById('inverted-area');
                const fakeCursor = document.getElementById('fake-cursor');
                const targetBtn = document.getElementById('target-btn');
                const clickDisplay = document.getElementById('click-count');
                
                // 随机放置目标按钮
                const placeTarget = () => {
                    const maxX = area.offsetWidth - 60;
                    const maxY = area.offsetHeight - 60;
                    targetBtn.style.left = `${Math.random() * maxX}px`;
                    targetBtn.style.top = `${Math.random() * maxY}px`;
                };
                placeTarget();
                
                // 初始化假光标位置
                invertedCursor.x = area.offsetWidth / 2;
                invertedCursor.y = area.offsetHeight / 2;
                fakeCursor.style.left = `${invertedCursor.x}px`;
                fakeCursor.style.top = `${invertedCursor.y}px`;
                
                area.addEventListener('mousemove', (e) => {
                    const rect = area.getBoundingClientRect();
                    const newX = e.clientX - rect.left;
                    const newY = e.clientY - rect.top;
                    
                    // 计算移动差值，然后反转
                    const dx = newX - realCursor.x;
                    const dy = newY - realCursor.y;
                    
                    invertedCursor.x = Math.max(0, Math.min(area.offsetWidth - 20, invertedCursor.x - dx));
                    invertedCursor.y = Math.max(0, Math.min(area.offsetHeight - 20, invertedCursor.y - dy));
                    
                    fakeCursor.style.left = `${invertedCursor.x}px`;
                    fakeCursor.style.top = `${invertedCursor.y}px`;
                    
                    realCursor.x = newX;
                    realCursor.y = newY;
                });
                
                // 点击检测
                area.addEventListener('click', (e) => {
                    // 检查假光标是否在目标按钮上
                    const targetRect = targetBtn.getBoundingClientRect();
                    const cursorCenterX = invertedCursor.x + 10;
                    const cursorCenterY = invertedCursor.y + 10;
                    const targetLeft = parseFloat(targetBtn.style.left);
                    const targetTop = parseFloat(targetBtn.style.top);
                    
                    if (cursorCenterX >= targetLeft && cursorCenterX <= targetLeft + 60 &&
                        cursorCenterY >= targetTop && cursorCenterY <= targetTop + 60) {
                        clicks++;
                        clickDisplay.textContent = clicks;
                        UI.flashGreen(targetBtn);
                        
                        if (clicks >= target) {
                            game.completeLevel({ clicks, success: true });
                        } else {
                            placeTarget();
                        }
                    }
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const clicks = data.clicks || 0;
                let score = 100;
                let comment = '';
                
                if (clicks >= 5) {
                    comment = '你的大脑成功适应了反人类的操作方式！不愧是游戏玩家。';
                } else {
                    comment = '方向反转就把你搞晕了？多练练吧。';
                }
                
                return { score, comment, icon: '🔄' };
            }
        },
        
        // ========== 第14关: 打字员测试 - 绕口令 + 屏幕抖动 ==========
        {
            id: 14,
            title: '打字员测试',
            description: '用键盘打出这段绕口令，但屏幕会随机抖动干扰你！',
            theme: '#3498db',
            
            setup(game) {
                const tongueTwisters = [
                    '吃葡萄不吐葡萄皮，不吃葡萄倒吐葡萄皮',
                    '四是四，十是十，十四是十四，四十是四十',
                    '红鲤鱼与绿鲤鱼与驴',
                    '牛郎恋刘娘，刘娘念牛郎'
                ];
                const targetText = tongueTwisters[Math.floor(Math.random() * tongueTwisters.length)];
                let typed = '';
                let errors = 0;
                let shakes = 0;
                let startTime = Date.now();
                
                UI.setLevelContent(`
                    <h2 class="level-title">第14关：打字员测试</h2>
                    <p class="level-desc">打出下面的绕口令，小心屏幕抖动！</p>
                    <div class="tongue-twister" id="target-text" style="font-size: 1.2rem; margin: 20px 0; padding: 15px; background: rgba(52,152,219,0.2); border-radius: 8px;">${targetText}</div>
                    <input type="text" class="typing-input" id="typing-input" placeholder="在这里输入..." style="width: 100%; padding: 15px; font-size: 1.1rem; background: var(--bg-secondary); border: 2px solid var(--border); border-radius: 8px; color: white;">
                    <div style="margin-top: 15px; color: var(--text-muted);">
                        进度：<span id="progress">0</span> / ${targetText.length} | 
                        错误：<span id="errors">0</span> |
                        抖动：<span id="shakes">0</span>
                    </div>
                `);
                
                const input = document.getElementById('typing-input');
                const progressDisplay = document.getElementById('progress');
                const errorsDisplay = document.getElementById('errors');
                const shakesDisplay = document.getElementById('shakes');
                const container = document.getElementById('level-content');
                
                input.focus();
                
                // 屏幕抖动定时器
                const shakeTimer = setInterval(() => {
                    if (Math.random() < 0.25) {
                        shakes++;
                        shakesDisplay.textContent = shakes;
                        container.style.transform = `translate(${(Math.random() - 0.5) * 30}px, ${(Math.random() - 0.5) * 30}px)`;
                        setTimeout(() => {
                            container.style.transform = 'none';
                        }, 200);
                    }
                }, 1500);
                
                input.addEventListener('input', (e) => {
                    typed = e.target.value;
                    let correct = 0;
                    
                    for (let i = 0; i < typed.length; i++) {
                        if (typed[i] === targetText[i]) {
                            correct++;
                        } else {
                            errors++;
                            errorsDisplay.textContent = errors;
                        }
                    }
                    
                    progressDisplay.textContent = Math.min(correct, targetText.length);
                    
                    if (typed === targetText) {
                        clearInterval(shakeTimer);
                        const timeUsed = Date.now() - startTime;
                        game.completeLevel({ errors, shakes, timeUsed, success: true });
                    }
                });
                
                this._cleanup = () => {
                    clearInterval(shakeTimer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const errors = data.errors || 0;
                const shakes = data.shakes || 0;
                let score = Math.max(50, 100 - errors - shakes * 2);
                let comment = '';
                
                if (errors < 3 && shakes < 3) {
                    comment = '稳如老狗！抖动完全没影响你。';
                } else if (errors < 10) {
                    comment = `虽然有${errors}个错误，但还是完成了，不错。`;
                } else {
                    comment = `错了${errors}次...是不是被抖动搞晕了？`;
                }
                
                return { score, comment, icon: '⌨️' };
            }
        },
        
        // ========== 第15关: 情绪稳定性 - 弹跳广告弹窗 ==========
        {
            id: 15,
            title: '情绪稳定性',
            description: '关掉这些烦人的弹窗！它们会不断出现...',
            theme: '#9b59b6',
            
            setup(game) {
                let closed = 0;
                const target = 20;
                let startTime = Date.now();
                
                UI.setLevelContent(`
                    <h2 class="level-title">第15关：情绪稳定性</h2>
                    <p class="level-desc">关掉这些烦人的弹窗！它们会不断在不同位置出现！</p>
                    <div class="level-instruction">已关闭：<span id="closed-count">0</span> / ${target}</div>
                    <div class="popup-container" id="popup-area" style="position: relative; width: 100%; height: 350px; background: #1a1a2e; border-radius: 10px; overflow: hidden;">
                    </div>
                `);
                
                const popupArea = document.getElementById('popup-area');
                const closedDisplay = document.getElementById('closed-count');
                
                const adMessages = [
                    '恭喜你中奖了！点击领取！',
                    '你的电脑有病毒！立即修复！',
                    '本地单身美女想认识你',
                    '月入百万不是梦！',
                    '震惊！男子看了都说好',
                    '限时特惠！最后3秒！',
                    '你的快递已丢失，点击理赔',
                    '系统警告：你的浏览器已过期'
                ];
                
                const createPopup = () => {
                    const popup = document.createElement('div');
                    popup.className = 'fake-popup';
                    popup.style.cssText = `
                        position: absolute;
                        width: 180px;
                        padding: 15px;
                        background: linear-gradient(135deg, #ff6b6b, #ee5a5a);
                        border-radius: 8px;
                        color: white;
                        font-size: 12px;
                        text-align: center;
                        box-shadow: 0 4px 15px rgba(0,0,0,0.3);
                        cursor: move;
                        animation: popupBounce 0.3s ease-out;
                    `;
                    
                    const maxX = popupArea.offsetWidth - 180;
                    const maxY = popupArea.offsetHeight - 100;
                    popup.style.left = `${Math.random() * maxX}px`;
                    popup.style.top = `${Math.random() * maxY}px`;
                    
                    popup.innerHTML = `
                        <div style="font-weight: bold; margin-bottom: 8px;">⚠️ 广告</div>
                        <div style="margin-bottom: 10px;">${adMessages[Math.floor(Math.random() * adMessages.length)]}</div>
                        <button class="popup-close" style="background: white; border: none; padding: 5px 15px; border-radius: 4px; cursor: pointer; font-size: 12px;">✕ 关闭</button>
                    `;
                    
                    popupArea.appendChild(popup);
                    
                    popup.querySelector('.popup-close').addEventListener('click', (e) => {
                        e.stopPropagation();
                        closed++;
                        closedDisplay.textContent = closed;
                        popup.remove();
                        
                        if (closed >= target) {
                            const timeUsed = Date.now() - startTime;
                            game.completeLevel({ closed, timeUsed, success: true });
                        } else {
                            setTimeout(createPopup, Math.random() * 500);
                        }
                    });
                    
                    // 让弹窗可以被拖拽移动
                    let isDragging = false;
                    let offsetX, offsetY;
                    popup.addEventListener('mousedown', (e) => {
                        if (e.target.classList.contains('popup-close')) return;
                        isDragging = true;
                        offsetX = e.clientX - popup.offsetLeft;
                        offsetY = e.clientY - popup.offsetTop;
                    });
                    
                    document.addEventListener('mousemove', (e) => {
                        if (isDragging) {
                            popup.style.left = `${e.clientX - offsetX}px`;
                            popup.style.top = `${e.clientY - offsetY}px`;
                        }
                    });
                    
                    document.addEventListener('mouseup', () => {
                        isDragging = false;
                    });
                };
                
                // 创建初始弹窗
                for (let i = 0; i < 3; i++) {
                    setTimeout(() => createPopup(), i * 300);
                }
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const timeUsed = data.timeUsed || 60000;
                let score = Math.max(50, 100 - Math.floor(timeUsed / 2000));
                let comment = '';
                
                if (timeUsed < 15000) {
                    comment = '神速！这些广告对你来说就是小菜一碟。';
                } else if (timeUsed < 30000) {
                    comment = '稳定发挥，没有被广告激怒。';
                } else {
                    comment = '花了这么久...是不是差点想砸键盘了？';
                }
                
                return { score, comment, icon: '😤' };
            }
        },
        
        // ========== 第16关: 道德测试 - 点击小猫咪 ==========
        {
            id: 16,
            title: '道德测试',
            description: '屏幕上有一只很可爱的小猫咪，点击它10次...',
            theme: '#f39c12',
            
            setup(game) {
                let clicks = 0;
                const target = 10;
                const sadMessages = [
                    '喵...QAQ', '喵呜...', '不要...', '好痛...', 
                    '为什么...', '喵...', '主人...', '呜呜...',
                    '我再也不要理你了', '我的心好痛...'
                ];
                
                UI.setLevelContent(`
                    <h2 class="level-title">第16关：道德测试</h2>
                    <p class="level-desc">屏幕上有一只很可爱的小猫咪，任务是点击它10次...</p>
                    <div class="level-instruction">点击次数：<span id="click-count">0</span> / ${target}</div>
                    <div class="cat-container" style="display: flex; flex-direction: column; align-items: center; margin-top: 30px;">
                        <div id="cat" style="font-size: 100px; cursor: pointer; transition: transform 0.2s;">🐱</div>
                        <div id="cat-message" style="font-size: 16px; color: var(--text-muted); margin-top: 15px; min-height: 24px;"></div>
                    </div>
                `);
                
                const cat = document.getElementById('cat');
                const messageDisplay = document.getElementById('cat-message');
                const clickDisplay = document.getElementById('click-count');
                
                cat.addEventListener('click', () => {
                    clicks++;
                    clickDisplay.textContent = clicks;
                    
                    // 显示委屈信息
                    messageDisplay.textContent = sadMessages[Math.min(clicks - 1, sadMessages.length - 1)];
                    messageDisplay.style.color = '#ff6b6b';
                    
                    // 猫咪动画
                    cat.style.transform = 'scale(0.9)';
                    setTimeout(() => {
                        cat.style.transform = 'scale(1)';
                    }, 100);
                    
                    // 猫咪表情变化
                    if (clicks < 3) {
                        cat.textContent = '🐱';
                    } else if (clicks < 6) {
                        cat.textContent = '😿';
                    } else {
                        cat.textContent = '😢';
                    }
                    
                    if (clicks >= target) {
                        game.completeLevel({ clicks, success: true });
                    }
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const clicks = data.clicks || 0;
                let score = 100;
                let comment = '';
                
                if (clicks >= 10) {
                    comment = '你居然真的点完了！你有没有良心啊！小猫咪那么可爱...';
                    score = 50;
                } else {
                    comment = '你没点完？还是说...你的善良阻止了你？';
                }
                
                return { score, comment, icon: '😿' };
            }
        },
        
        // ========== 第17关: 人机验证地狱 ==========
        {
            id: 17,
            title: '人机验证地狱',
            description: '完成5道越来越离谱的验证码！',
            theme: '#1abc9c',
            
            setup(game) {
                let round = 0;
                const maxRounds = 5;
                let correctAnswers = 0;
                let wrongAttempts = 0;
                
                const challenges = [
                    {
                        question: '请选出所有包含"自行车"的图片',
                        options: ['🚲', '🚗', '🏍️', '🚕', '🛵', '🚙'],
                        answers: [0, 4],
                        hint: '（提示：自行车和电动滑板车都算）'
                    },
                    {
                        question: '请选出所有"看起来有点开心"的表情',
                        options: ['😊', '😢', '😄', '😠', '🙂', '😭'],
                        answers: [0, 2, 4],
                        hint: '（提示：微笑也算）'
                    },
                    {
                        question: '请选出所有"应该是圆的"东西',
                        options: ['⬛', '🔵', '🔺', '⚪', '🟡', '🎁'],
                        answers: [1, 3, 4],
                        hint: '（提示：圆形和球形）'
                    },
                    {
                        question: '请选出所有"可能能吃的东西"',
                        options: ['🍎', '🪨', '🍕', '📱', '🍔', '🗑️'],
                        answers: [0, 2, 4],
                        hint: '（提示：食物）'
                    },
                    {
                        question: '请选出所有"数字大于3"的选项',
                        options: ['1', '5', '3', '7', '2', '8'],
                        answers: [1, 3, 5],
                        hint: '（提示：严格大于3）'
                    }
                ];
                
                const showChallenge = () => {
                    const challenge = challenges[round];
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">第17关：人机验证地狱</h2>
                        <p class="level-desc">第 ${round + 1} / ${maxRounds} 道验证码</p>
                        <div class="level-instruction">${challenge.question} ${challenge.hint}</div>
                        <div class="captcha-grid" id="captcha-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 20px 0;">
                            ${challenge.options.map((opt, i) => `
                                <button class="captcha-option" data-index="${i}" style="padding: 20px; font-size: 2rem; background: var(--bg-secondary); border: 2px solid var(--border); border-radius: 8px; cursor: pointer;">
                                    ${opt}
                                </button>
                            `).join('')}
                        </div>
                        <button class="main-btn" id="verify-btn" style="margin-top: 10px;">验证</button>
                        <p style="color: var(--text-muted);">错误次数：<span id="wrong-count">${wrongAttempts}</span></p>
                    `);
                    
                    const grid = document.getElementById('captcha-grid');
                    const verifyBtn = document.getElementById('verify-btn');
                    const wrongDisplay = document.getElementById('wrong-count');
                    let selected = new Set();
                    
                    grid.querySelectorAll('.captcha-option').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const index = parseInt(btn.dataset.index);
                            if (selected.has(index)) {
                                selected.delete(index);
                                btn.style.background = 'var(--bg-secondary)';
                                btn.style.borderColor = 'var(--border)';
                            } else {
                                selected.add(index);
                                btn.style.background = 'rgba(0,255,136,0.2)';
                                btn.style.borderColor = 'var(--accent)';
                            }
                        });
                    });
                    
                    verifyBtn.addEventListener('click', () => {
                        const correct = challenge.answers.every(a => selected.has(a)) &&
                                       [...selected].every(s => challenge.answers.includes(s));
                        
                        if (correct) {
                            correctAnswers++;
                            round++;
                            
                            if (round >= maxRounds) {
                                game.completeLevel({ correctAnswers, wrongAttempts, success: true });
                            } else {
                                setTimeout(showChallenge, 500);
                            }
                        } else {
                            wrongAttempts++;
                            wrongDisplay.textContent = wrongAttempts;
                            UI.shake(grid);
                        }
                    });
                };
                
                showChallenge();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const wrong = data.wrongAttempts || 0;
                let score = Math.max(50, 100 - wrong * 10);
                let comment = '';
                
                if (wrong === 0) {
                    comment = '完美通过所有验证码！你确定你不是AI？';
                } else if (wrong < 3) {
                    comment = `错了${wrong}次，人类的直觉果然不可靠。`;
                } else {
                    comment = `错了${wrong}次...这些验证码确实很离谱对吧？`;
                }
                
                return { score, comment, icon: '🤖' };
            }
        },
        
        // ========== 第18关: 逆向心理 - 不要按空格 ==========
        {
            id: 18,
            title: '逆向心理',
            description: '屏幕上只有一行字："请不要按空格键"',
            theme: '#2c3e50',
            
            setup(game) {
                let pressed = false;
                let timeWaited = 0;
                const targetTime = 30000;
                let pressCount = 0;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第18关：逆向心理</h2>
                    <div class="reverse-container" style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 300px;">
                        <div style="font-size: 2rem; color: var(--warning); margin-bottom: 30px;">请不要按空格键</div>
                        <div id="timer-display" style="font-size: 3rem; color: var(--accent);">30.0</div>
                        <div id="status-text" style="margin-top: 20px; color: var(--text-muted);">请保持耐心...</div>
                        <div style="margin-top: 20px; color: var(--text-muted);">按空格次数：<span id="press-count">0</span></div>
                    </div>
                `);
                
                const timerDisplay = document.getElementById('timer-display');
                const statusText = document.getElementById('status-text');
                const pressDisplay = document.getElementById('press-count');
                
                const timer = setInterval(() => {
                    timeWaited += 100;
                    const remaining = Math.max(0, (targetTime - timeWaited) / 1000);
                    timerDisplay.textContent = remaining.toFixed(1);
                    
                    if (timeWaited >= targetTime) {
                        clearInterval(timer);
                        timerDisplay.textContent = '完成！';
                        timerDisplay.style.color = 'var(--accent)';
                        statusText.textContent = '你成功忍住了！';
                        
                        setTimeout(() => {
                            game.completeLevel({ pressCount, success: true });
                        }, 1000);
                    }
                }, 100);
                
                const handleKeyDown = (e) => {
                    if (e.code === 'Space') {
                        e.preventDefault();
                        pressCount++;
                        pressDisplay.textContent = pressCount;
                        timeWaited = 0;
                        timerDisplay.textContent = '30.0';
                        statusText.textContent = '重置了！我说了不要按空格...';
                        statusText.style.color = '#ff6b6b';
                        
                        setTimeout(() => {
                            statusText.style.color = 'var(--text-muted)';
                            statusText.textContent = '请保持耐心...';
                        }, 1000);
                    }
                };
                
                document.addEventListener('keydown', handleKeyDown);
                
                this._cleanup = () => {
                    clearInterval(timer);
                    document.removeEventListener('keydown', handleKeyDown);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const presses = data.pressCount || 0;
                let score = Math.max(30, 100 - presses * 15);
                let comment = '';
                
                if (presses === 0) {
                    comment = '完美！你没有按空格键！自律能力满分！';
                } else if (presses < 3) {
                    comment = `按了${presses}次空格...好奇心害死猫啊。`;
                } else if (presses < 10) {
                    comment = `按了${presses}次空格！你是有多好奇？`;
                } else {
                    comment = `按了${presses}次空格！你是不是故意在玩我？`;
                }
                
                return { score, comment, icon: presses === 0 ? '🧘' : '🤦' };
            }
        },
        
        // ========== 第19关: 办公室模拟 - 鼠标持续移动 ==========
        {
            id: 19,
            title: '办公室模拟',
            description: '假装你在开会，鼠标不能停止移动，否则系统认为你睡着了！',
            theme: '#7f8c8d',
            
            setup(game) {
                let lastMove = Date.now();
                let timeElapsed = 0;
                const targetTime = 60000;
                let warnings = 0;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第19关：办公室模拟</h2>
                    <p class="level-desc">假装你在开会，鼠标不能停止移动超过1秒！</p>
                    <div class="meeting-container" style="text-align: center;">
                        <div style="font-size: 4rem; margin: 20px 0;">😴</div>
                        <div class="progress-container" style="width: 100%; height: 20px; background: var(--bg-secondary); border-radius: 10px; overflow: hidden;">
                            <div id="meeting-progress" style="width: 0%; height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent-dim)); transition: width 0.1s;"></div>
                        </div>
                        <div id="meeting-status" style="margin-top: 15px; font-size: 1.2rem;">会议进行中... <span id="time-left">60</span>秒</div>
                        <div id="warning-text" style="margin-top: 10px; color: var(--warning); min-height: 24px;"></div>
                        <p style="color: var(--text-muted); margin-top: 10px;">被警告次数：<span id="warning-count">0</span></p>
                    </div>
                `);
                
                const progressBar = document.getElementById('meeting-progress');
                const timeDisplay = document.getElementById('time-left');
                const warningText = document.getElementById('warning-text');
                const warningCount = document.getElementById('warning-count');
                
                const mainTimer = setInterval(() => {
                    timeElapsed += 100;
                    const remaining = Math.max(0, (targetTime - timeElapsed) / 1000);
                    timeDisplay.textContent = remaining.toFixed(0);
                    progressBar.style.width = `${(timeElapsed / targetTime) * 100}%`;
                    
                    // 检查鼠标是否移动
                    if (Date.now() - lastMove > 1000) {
                        warnings++;
                        warningCount.textContent = warnings;
                        warningText.textContent = '⚠️ 警告：检测到你可能睡着了！请移动鼠标！';
                        
                        if (warnings >= 5) {
                            clearInterval(mainTimer);
                            clearInterval(checkTimer);
                            game.completeLevel({ warnings, success: false, gaveUp: true });
                            return;
                        }
                    } else {
                        warningText.textContent = '';
                    }
                    
                    if (timeElapsed >= targetTime) {
                        clearInterval(mainTimer);
                        clearInterval(checkTimer);
                        game.completeLevel({ warnings, success: true });
                    }
                }, 100);
                
                const checkTimer = setInterval(() => {
                    // 额外检查
                }, 50);
                
                const handleMouseMove = () => {
                    lastMove = Date.now();
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                
                this._cleanup = () => {
                    clearInterval(mainTimer);
                    clearInterval(checkTimer);
                    document.removeEventListener('mousemove', handleMouseMove);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const warnings = data.warnings || 0;
                const success = data.success;
                let score = success ? Math.max(50, 100 - warnings * 10) : 30;
                let comment = '';
                
                if (success && warnings === 0) {
                    comment = '完美！你全程保持活跃，老板一定很满意！';
                } else if (success) {
                    comment = `收到了${warnings}次警告，但还是撑到了会议结束。`;
                } else {
                    comment = '你被判定为"睡着了"，会议结束。下次开会记得动动鼠标。';
                }
                
                return { score, comment, icon: success ? '💼' : '😴' };
            }
        },
        
        // ========== 第20关: 数数挑战 - 数数字中的7 ==========
        {
            id: 20,
            title: '数数挑战',
            description: '屏幕上100个数字快速闪过，问其中出现了几个"7"？',
            theme: '#27ae60',
            
            setup(game) {
                let numbers = [];
                let targetCount = 0;
                let currentRound = 1;
                const maxRounds = 3;
                let correctAnswers = 0;
                
                const generateNumbers = () => {
                    numbers = [];
                    targetCount = 0;
                    for (let i = 0; i < 100; i++) {
                        const num = Math.floor(Math.random() * 10);
                        numbers.push(num);
                        if (num === 7) targetCount++;
                    }
                };
                
                const showNumbers = () => {
                    generateNumbers();
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">第20关：数数挑战</h2>
                        <p class="level-desc">第 ${currentRound} / ${maxRounds} 轮 - 记住有几个"7"！</p>
                        <div id="number-display" style="font-size: 2rem; text-align: center; min-height: 150px; display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 5px;">
                            准备...
                        </div>
                        <div id="round-status" style="text-align: center; margin-top: 20px;"></div>
                    `);
                    
                    const display = document.getElementById('number-display');
                    const status = document.getElementById('round-status');
                    
                    // 显示数字
                    let index = 0;
                    const showInterval = setInterval(() => {
                        if (index < numbers.length) {
                            const num = numbers[index];
                            const span = document.createElement('span');
                            span.textContent = num;
                            span.style.color = num === 7 ? '#ff6b6b' : 'white';
                            span.style.animation = 'fadeIn 0.1s';
                            display.appendChild(span);
                            index++;
                        } else {
                            clearInterval(showInterval);
                            
                            // 清空并显示问题
                            setTimeout(() => {
                                display.innerHTML = '';
                                status.innerHTML = `
                                    <div style="font-size: 1.5rem; margin-bottom: 20px;">出现了几个"7"？</div>
                                    <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
                                        ${[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(n => `
                                            <button class="count-btn" data-answer="${n}" style="width: 50px; height: 50px; font-size: 1.2rem; background: var(--bg-secondary); border: 2px solid var(--border); border-radius: 8px; color: white; cursor: pointer;">
                                                ${n}
                                            </button>
                                        `).join('')}
                                    </div>
                                `;
                                
                                status.querySelectorAll('.count-btn').forEach(btn => {
                                    btn.addEventListener('click', () => {
                                        const answer = parseInt(btn.dataset.answer);
                                        if (answer === targetCount) {
                                            correctAnswers++;
                                            UI.flashGreen(btn);
                                        } else {
                                            UI.flashRed(btn);
                                        }
                                        
                                        currentRound++;
                                        
                                        if (currentRound <= maxRounds) {
                                            setTimeout(showNumbers, 1000);
                                        } else {
                                            setTimeout(() => {
                                                game.completeLevel({ correctAnswers, totalRounds: maxRounds });
                                            }, 500);
                                        }
                                    });
                                });
                            }, 500);
                        }
                    }, 80);
                    
                    this._currentInterval = showInterval;
                };
                
                showNumbers();
                
                this._cleanup = () => {
                    if (this._currentInterval) clearInterval(this._currentInterval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const correct = data.correctAnswers || 0;
                const total = data.totalRounds || 3;
                let score = Math.round((correct / total) * 100);
                let comment = '';
                
                if (correct === total) {
                    comment = '全对！你的专注力和记忆力简直惊人！';
                } else if (correct >= 2) {
                    comment = `对了${correct}/${total}题，还不错！`;
                } else {
                    comment = `只对了${correct}/${total}题...那些7是不是太狡猾了？`;
                }
                
                return { score, comment, icon: '🔢' };
            }
        },
        
        // ========== 第21关: 手残测试 - 极窄迷宫 ==========
        {
            id: 21,
            title: '手残测试',
            description: '通过一个极其狭窄的迷宫，碰到墙壁就重来！',
            theme: '#c0392b',
            
            setup(game) {
                let attempts = 0;
                let completed = false;
                
                // 简单的迷宫路径（用点表示）
                const mazePath = [
                    {x: 50, y: 280}, {x: 100, y: 280}, {x: 100, y: 200}, {x: 180, y: 200},
                    {x: 180, y: 280}, {x: 260, y: 280}, {x: 260, y: 150}, {x: 150, y: 150},
                    {x: 150, y: 80}, {x: 300, y: 80}, {x: 300, y: 200}, {x: 350, y: 200}
                ];
                
                UI.setLevelContent(`
                    <h2 class="level-title">第21关：手残测试</h2>
                    <p class="level-desc">通过迷宫，碰到红线就重来！</p>
                    <div class="maze-container" id="maze-area" style="position: relative; width: 100%; height: 320px; background: #0a0a15; border-radius: 10px; overflow: hidden; cursor: none;">
                        <canvas id="maze-canvas" style="position: absolute; top: 0; left: 0;"></canvas>
                        <div id="maze-cursor" style="position: absolute; width: 12px; height: 12px; background: #00ff88; border-radius: 50%; pointer-events: none; transform: translate(-50%, -50%); z-index: 10;"></div>
                        <div id="start-point" style="position: absolute; left: 50px; top: 280px; width: 20px; height: 20px; background: #00ff88; border-radius: 50%; transform: translate(-50%, -50%);">起</div>
                        <div id="end-point" style="position: absolute; left: 350px; top: 200px; width: 30px; height: 30px; background: #f39c12; border-radius: 50%; transform: translate(-50%, -50%); display: flex; align-items: center; justify-content: center; font-size: 12px;">终</div>
                    </div>
                    <p style="color: var(--text-muted);">尝试次数：<span id="attempts">0</span></p>
                `);
                
                const mazeArea = document.getElementById('maze-area');
                const canvas = document.getElementById('maze-canvas');
                const cursor = document.getElementById('maze-cursor');
                const attemptsDisplay = document.getElementById('attempts');
                const ctx = canvas.getContext('2d');
                
                // 设置canvas尺寸
                canvas.width = mazeArea.offsetWidth;
                canvas.height = mazeArea.offsetHeight;
                
                // 绘制迷宫墙壁（简化的线条）
                const drawMaze = () => {
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    ctx.strokeStyle = '#ff4444';
                    ctx.lineWidth = 8;
                    ctx.lineCap = 'round';
                    
                    // 绘制墙壁
                    ctx.beginPath();
                    // 上墙
                    ctx.moveTo(0, 60);
                    ctx.lineTo(400, 60);
                    // 下墙
                    ctx.moveTo(0, 300);
                    ctx.lineTo(80, 300);
                    ctx.moveTo(130, 300);
                    ctx.lineTo(230, 300);
                    ctx.moveTo(280, 300);
                    ctx.lineTo(400, 300);
                    // 中间障碍
                    ctx.moveTo(60, 60);
                    ctx.lineTo(60, 180);
                    ctx.moveTo(140, 120);
                    ctx.lineTo(140, 240);
                    ctx.moveTo(220, 60);
                    ctx.lineTo(220, 160);
                    ctx.moveTo(300, 180);
                    ctx.lineTo(300, 300);
                    ctx.stroke();
                };
                
                drawMaze();
                
                let isInMaze = false;
                let hasStarted = false;
                
                mazeArea.addEventListener('mousemove', (e) => {
                    if (completed) return;
                    
                    const rect = mazeArea.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    
                    cursor.style.left = `${x}px`;
                    cursor.style.top = `${y}px`;
                    
                    // 检测碰撞
                    const imageData = ctx.getImageData(x - 6, y - 6, 12, 12);
                    const pixels = imageData.data;
                    
                    for (let i = 0; i < pixels.length; i += 4) {
                        // 检测红色墙壁
                        if (pixels[i] > 200 && pixels[i + 1] < 100 && pixels[i + 2] < 100) {
                            attempts++;
                            attemptsDisplay.textContent = attempts;
                            cursor.style.background = '#ff4444';
                            UI.shake(mazeArea);
                            
                            setTimeout(() => {
                                cursor.style.background = '#00ff88';
                            }, 300);
                            
                            hasStarted = false;
                            return;
                        }
                    }
                    
                    // 检测是否到达终点
                    if (x > 335 && x < 365 && y > 185 && y < 215) {
                        completed = true;
                        cursor.style.background = '#f39c12';
                        cursor.style.boxShadow = '0 0 20px #f39c12';
                        
                        setTimeout(() => {
                            game.completeLevel({ attempts, success: true });
                        }, 500);
                    }
                    
                    hasStarted = true;
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const attempts = data.attempts || 0;
                let score = Math.max(30, 100 - attempts * 5);
                let comment = '';
                
                if (attempts === 0) {
                    comment = '一次通过！你的手稳如老狗！';
                } else if (attempts < 5) {
                    comment = `只用了${attempts}次尝试，手很稳！`;
                } else if (attempts < 15) {
                    comment = `${attempts}次尝试...还算可以，继续练习！`;
                } else {
                    comment = `${attempts}次尝试...你的手是不是在抖？`;
                }
                
                return { score, comment, icon: attempts < 5 ? '🎯' : '🤦' };
            }
        },
        
        // ========== 第22关: 存在主义 ==========
        {
            id: 22,
            title: '存在主义',
            description: '黑屏，只有一行字缓缓打出...',
            theme: '#000000',
            
            setup(game) {
                let startTime = Date.now();
                
                UI.setLevelContent(`
                    <div class="existential-container" style="background: #000; min-height: 400px; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 20px;">
                        <div id="existential-text" style="color: #888; font-size: 1.3rem; text-align: center; line-height: 2;"></div>
                        <button id="continue-btn" class="main-btn" style="opacity: 0; margin-top: 40px; transition: opacity 1s;">继续</button>
                    </div>
                `);
                
                const textContainer = document.getElementById('existential-text');
                const continueBtn = document.getElementById('continue-btn');
                
                const messages = [
                    `你已经在这个网页上浪费了 ${Math.floor((Date.now() - startTime) / 60000)} 分钟。`,
                    '',
                    '没关系。',
                    '',
                    '我们都一样。',
                    '',
                    '无聊是一种选择。',
                    '也是一种自由。',
                    '',
                    '至少我们在这里相遇了。'
                ];
                
                let messageIndex = 0;
                let charIndex = 0;
                let currentText = '';
                
                const typeWriter = () => {
                    if (messageIndex < messages.length) {
                        if (charIndex < messages[messageIndex].length) {
                            currentText += messages[messageIndex][charIndex];
                            textContainer.innerHTML = currentText.replace(/\n/g, '<br>');
                            charIndex++;
                            setTimeout(typeWriter, 50);
                        } else {
                            currentText += '\n';
                            textContainer.innerHTML = currentText.replace(/\n/g, '<br>');
                            messageIndex++;
                            charIndex = 0;
                            setTimeout(typeWriter, 500);
                        }
                    } else {
                        // 显示继续按钮
                        setTimeout(() => {
                            continueBtn.style.opacity = '1';
                        }, 15000);
                        
                        // 15秒后自动显示
                        setTimeout(() => {
                            continueBtn.style.opacity = '1';
                        }, 15000);
                    }
                };
                
                typeWriter();
                
                continueBtn.addEventListener('click', () => {
                    const timeUsed = Date.now() - startTime;
                    game.completeLevel({ timeUsed, success: true });
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const timeUsed = data.timeUsed || 0;
                let score = 100;
                let comment = '';
                
                if (timeUsed < 10000) {
                    comment = '这么快就点了继续？你是不是没读完？';
                } else if (timeUsed < 20000) {
                    comment = '你认真思考了这段话。生活就是这样。';
                } else {
                    comment = '你在那里驻足良久...希望你能找到什么。';
                }
                
                return { score, comment, icon: '🌌' };
            }
        },
        
        // ========== 第23关: 键盘钢琴 - 小星星 ==========
        {
            id: 23,
            title: '键盘钢琴',
            description: '用键盘弹出「小星星」的旋律！按错就重来！',
            theme: '#8e44ad',
            
            setup(game) {
                // 小星星旋律：C C G G A A G, F F E E D D C
                const melody = ['C', 'C', 'G', 'G', 'A', 'A', 'G', 'F', 'F', 'E', 'E', 'D', 'D', 'C'];
                const noteMap = {
                    'C': 'KeyA', 'D': 'KeyS', 'E': 'KeyD', 'F': 'KeyF', 'G': 'KeyG', 'A': 'KeyH', 'B': 'KeyJ'
                };
                const noteNames = { 'KeyA': 'C', 'KeyS': 'D', 'KeyD': 'E', 'KeyF': 'F', 'KeyG': 'G', 'KeyH': 'A', 'KeyJ': 'B' };
                let currentIndex = 0;
                let mistakes = 0;
                let attempts = 0;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第23关：键盘钢琴</h2>
                    <p class="level-desc">用键盘弹「小星星」！A=C, S=D, D=E, F=F, G=G, H=A</p>
                    <div class="piano-container" style="text-align: center;">
                        <div class="piano-keys" style="display: flex; justify-content: center; gap: 5px; margin: 20px 0;">
                            ${['C', 'D', 'E', 'F', 'G', 'A'].map((note, i) => `
                                <div class="piano-key" data-note="${note}" style="width: 50px; height: 150px; background: white; border: 2px solid #333; border-radius: 0 0 5px 5px; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 10px; font-weight: bold; color: #333;">
                                    ${note}<br><small style="color: #666;">${['A','S','D','F','G','H'][i]}</small>
                                </div>
                            `).join('')}
                        </div>
                        <div class="melody-display" style="font-size: 1.5rem; margin: 20px 0;">
                            <span id="current-note" style="color: var(--accent); font-size: 2rem;">-</span>
                            <span style="color: var(--text-muted);"> / </span>
                            <span id="melody-progress">${melody.join(' ')}</span>
                        </div>
                        <div style="color: var(--text-muted);">
                            错误：<span id="mistakes">0</span> | 
                            重来：<span id="attempts">0</span>
                        </div>
                    </div>
                `);
                
                const currentNoteDisplay = document.getElementById('current-note');
                const melodyProgress = document.getElementById('melody-progress');
                const mistakesDisplay = document.getElementById('mistakes');
                const attemptsDisplay = document.getElementById('attempts');
                
                const updateDisplay = () => {
                    currentNoteDisplay.textContent = melody[currentIndex] || '✓';
                    melodyProgress.innerHTML = melody.map((note, i) => 
                        i < currentIndex ? `<span style="color: var(--accent);">${note}</span>` : 
                        i === currentIndex ? `<span style="color: white; font-weight: bold;">${note}</span>` : 
                        `<span style="color: var(--text-muted);">${note}</span>`
                    ).join(' ');
                };
                
                updateDisplay();
                
                const handleKeyDown = (e) => {
                    const note = noteNames[e.code];
                    if (!note) return;
                    
                    // 高亮按键
                    const keyEl = document.querySelector(`.piano-key[data-note="${note}"]`);
                    if (keyEl) {
                        keyEl.style.background = 'var(--accent)';
                        setTimeout(() => keyEl.style.background = 'white', 200);
                    }
                    
                    if (note === melody[currentIndex]) {
                        currentIndex++;
                        updateDisplay();
                        
                        if (currentIndex >= melody.length) {
                            document.removeEventListener('keydown', handleKeyDown);
                            game.completeLevel({ mistakes, attempts, success: true });
                        }
                    } else {
                        mistakes++;
                        mistakesDisplay.textContent = mistakes;
                        currentIndex = 0;
                        attempts++;
                        attemptsDisplay.textContent = attempts;
                        updateDisplay();
                        UI.shake(document.querySelector('.piano-container'));
                    }
                };
                
                document.addEventListener('keydown', handleKeyDown);
                
                this._cleanup = () => {
                    document.removeEventListener('keydown', handleKeyDown);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const mistakes = data.mistakes || 0;
                const attempts = data.attempts || 0;
                let score = Math.max(30, 100 - mistakes * 2 - attempts * 10);
                let comment = '';
                
                if (attempts === 0 && mistakes === 0) {
                    comment = '完美演奏！你是音乐天才！';
                } else if (attempts < 3) {
                    comment = `重来${attempts}次后完成，还不错！`;
                } else {
                    comment = `重来了${attempts}次...看来你不太适合弹琴。`;
                }
                
                return { score, comment, icon: attempts === 0 ? '🎵' : '🎹' };
            }
        },
        
        // ========== 第24关: 终极服从 ==========
        {
            id: 24,
            title: '终极服从',
            description: '屏幕疯狂播放指令，每3秒换一个，连续正确执行15个！',
            theme: '#d35400',
            
            setup(game) {
                let currentCommand = 0;
                const totalCommands = 15;
                let correctCount = 0;
                let wrongCount = 0;
                let commandStartTime = 0;
                
                const commands = [
                    { text: '点击左边！', type: 'clickLeft' },
                    { text: '点击右边！', type: 'clickRight' },
                    { text: '不要动！', type: 'dontMove' },
                    { text: '快点击任意位置！', type: 'clickAny' },
                    { text: '慢慢移动鼠标...', type: 'moveSlow' },
                    { text: '快速晃动鼠标！', type: 'moveFast' },
                    { text: '点击中间！', type: 'clickMiddle' },
                    { text: '按空格键！', type: 'pressSpace' },
                    { text: '不要点击！', type: 'dontClick' },
                    { text: '双击！', type: 'doubleClick' }
                ];
                
                const showCommand = () => {
                    const cmd = commands[Math.floor(Math.random() * commands.length)];
                    commandStartTime = Date.now();
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">第24关：终极服从</h2>
                        <p class="level-desc">指令 ${currentCommand + 1} / ${totalCommands}</p>
                        <div class="command-display" style="font-size: 2.5rem; text-align: center; margin: 40px 0; color: var(--warning); animation: pulse 0.5s infinite;">
                            ${cmd.text}
                        </div>
                        <div class="command-timer" id="cmd-timer" style="text-align: center; font-size: 1.5rem;">3.0</div>
                        <div style="text-align: center; margin-top: 20px; color: var(--text-muted);">
                            正确：<span id="correct">${correctCount}</span> | 
                            错误：<span id="wrong">${wrongCount}</span>
                        </div>
                    `);
                    
                    const timerDisplay = document.getElementById('cmd-timer');
                    let timeLeft = 3.0;
                    let executed = false;
                    let lastMousePos = { x: 0, y: 0 };
                    let mouseMoved = false;
                    
                    const timer = setInterval(() => {
                        timeLeft -= 0.1;
                        timerDisplay.textContent = timeLeft.toFixed(1);
                        
                        if (timeLeft <= 0) {
                            clearInterval(timer);
                            document.removeEventListener('click', clickHandler);
                            document.removeEventListener('keydown', keyHandler);
                            
                            // 判断是否完成
                            if (!executed) {
                                if (cmd.type === 'dontMove' && !mouseMoved) executed = true;
                                if (cmd.type === 'dontClick') executed = true;
                            }
                            
                            if (executed) {
                                correctCount++;
                            } else {
                                wrongCount++;
                            }
                            
                            currentCommand++;
                            
                            if (currentCommand >= totalCommands) {
                                game.completeLevel({ correctCount, wrongCount });
                            } else {
                                setTimeout(showCommand, 500);
                            }
                        }
                    }, 100);
                    
                    // 事件处理
                    const clickHandler = (e) => {
                        if (executed) return;
                        const x = e.clientX;
                        const centerX = window.innerWidth / 2;
                        
                        switch (cmd.type) {
                            case 'clickLeft':
                                if (x < centerX) executed = true;
                                break;
                            case 'clickRight':
                                if (x > centerX) executed = true;
                                break;
                            case 'clickAny':
                                executed = true;
                                break;
                            case 'clickMiddle':
                                if (Math.abs(x - centerX) < 100) executed = true;
                                break;
                            case 'doubleClick':
                                // 简化处理
                                executed = true;
                                break;
                            case 'dontClick':
                                executed = false;
                                wrongCount++;
                                currentCommand++;
                                clearInterval(timer);
                                document.removeEventListener('click', clickHandler);
                                document.removeEventListener('keydown', keyHandler);
                                if (currentCommand >= totalCommands) {
                                    game.completeLevel({ correctCount, wrongCount });
                                } else {
                                    setTimeout(showCommand, 500);
                                }
                                return;
                        }
                    };
                    
                    const keyHandler = (e) => {
                        if (executed) return;
                        if (cmd.type === 'pressSpace' && e.code === 'Space') {
                            executed = true;
                        }
                    };
                    
                    document.addEventListener('click', clickHandler);
                    document.addEventListener('keydown', keyHandler);
                    
                    // 鼠标移动检测
                    if (cmd.type === 'dontMove') {
                        const moveHandler = () => { mouseMoved = true; };
                        document.addEventListener('mousemove', moveHandler);
                        setTimeout(() => document.removeEventListener('mousemove', moveHandler), 3000);
                    }
                    
                    this._currentTimer = timer;
                };
                
                showCommand();
                
                this._cleanup = () => {
                    if (this._currentTimer) clearInterval(this._currentTimer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const correct = data.correctCount || 0;
                const wrong = data.wrongCount || 0;
                let score = Math.round((correct / 15) * 100);
                let comment = '';
                
                if (correct >= 13) {
                    comment = '你是最听话的实验对象！服从性满分！';
                } else if (correct >= 10) {
                    comment = `正确执行${correct}个指令，还不错。`;
                } else {
                    comment = `只对了${correct}个...你是故意的吧？`;
                }
                
                return { score, comment, icon: correct >= 13 ? '🎖️' : '🤷' };
            }
        },
        
        // ========== 第25关: 存在主义危机 ==========
        {
            id: 25,
            title: '存在主义危机',
            description: '思考一下你为什么还在玩这个游戏...',
            theme: '#2d3436',
            
            setup(game) {
                let startTime = Date.now();
                let clickCount = 0;
                
                UI.setLevelContent(`
                    <div class="philosophy-container">
                        <div class="philosophy-question">"你刚刚完成了24个无聊的测试，但你还有15关要玩。你确定你的时间不值钱吗？"</div>
                        <div class="philosophy-thinker">🤔</div>
                        <p style="color: var(--text-muted); margin: 20px 0;">点击任意位置继续你的无聊之旅...</p>
                        <p style="color: var(--text-dim); font-size: 0.9rem;">点击次数：<span id="exist-clicks">0</span></p>
                    </div>
                `);
                
                const clickDisplay = document.getElementById('exist-clicks');
                
                const clickHandler = () => {
                    clickCount++;
                    if (clickDisplay) clickDisplay.textContent = clickCount;
                    
                    if (clickCount >= 10) {
                        document.removeEventListener('click', clickHandler);
                        game.completeLevel({ 
                            clickCount,
                            timeUsed: Date.now() - startTime 
                        });
                    }
                };
                
                document.addEventListener('click', clickHandler);
                
                this._cleanup = () => {
                    document.removeEventListener('click', clickHandler);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const clicks = data.clickCount || 0;
                let score = 100;
                let comment = clicks > 20 ? `你点击了${clicks}次才继续，看来你真的很享受这个游戏...` : '存在主义危机通过了，继续你的无聊之旅吧。';
                
                return { score, comment, icon: '🤔' };
            }
        },
        
        // ========== 第26关: 鼠标叛变 ==========
        {
            id: 26,
            title: '鼠标叛变',
            description: '你的鼠标被"黑客入侵"了！在混乱中点击目标按钮！',
            theme: '#e74c3c',
            
            setup(game) {
                let success = false;
                let hackPhase = false;
                let targetClicks = 0;
                const requiredClicks = 3;
                let hackInterval, normalInterval;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第26关：鼠标叛变</h2>
                    <p class="level-desc">你的鼠标每隔3秒会被"黑客入侵"，自动乱跑！你要在混乱中点击目标按钮${requiredClicks}次！</p>
                    <div class="level-instruction">目标点击：<span id="target-count">0</span> / ${requiredClicks}</div>
                    <div class="hack-status" id="hack-status" style="font-family: var(--font-mono); color: var(--neon-green); margin-bottom: 20px;">[系统正常]</div>
                    <div class="hack-container" id="hack-area" style="width: 100%; height: 300px; position: relative; background: var(--bg-void); border: var(--border-glow); overflow: hidden;">
                        <button class="hack-target-btn" id="target-btn" style="position: absolute; width: 80px; height: 80px; border-radius: 50%; background: var(--neon-green); border: 3px solid white; cursor: pointer; font-family: var(--font-display); font-weight: 800; color: var(--bg-void);">点我!</button>
                    </div>
                    <p style="color: var(--text-muted); margin-top: 15px; font-size: 0.9rem;">⚠️ 警告：黑客正在试图控制你的鼠标...</p>
                `);
                
                const hackArea = document.getElementById('hack-area');
                const targetBtn = document.getElementById('target-btn');
                const countDisplay = document.getElementById('target-count');
                const statusDisplay = document.getElementById('hack-status');
                
                // 初始位置
                const moveBtn = (x, y) => {
                    if (success) return;
                    const maxX = hackArea.offsetWidth - 80;
                    const maxY = hackArea.offsetHeight - 80;
                    targetBtn.style.left = `${Math.min(Math.max(0, x), maxX)}px`;
                    targetBtn.style.top = `${Math.min(Math.max(0, y), maxY)}px`;
                };
                
                moveBtn(hackArea.offsetWidth / 2 - 40, hackArea.offsetHeight / 2 - 40);
                
                // 黑客攻击效果
                const startHack = () => {
                    hackPhase = true;
                    statusDisplay.textContent = '[⚠️ 黑客入侵中 - 鼠标失控！]';
                    statusDisplay.style.color = 'var(--neon-magenta)';
                    hackArea.style.boxShadow = '0 0 30px var(--neon-magenta)';
                    
                    let hackCount = 0;
                    const hackDuration = 50; // 50ms一次移动
                    
                    hackInterval = setInterval(() => {
                        if (hackCount >= 100) { // 5秒
                            clearInterval(hackInterval);
                            endHack();
                            return;
                        }
                        
                        // 随机移动目标按钮
                        const newX = Math.random() * (hackArea.offsetWidth - 80);
                        const newY = Math.random() * (hackArea.offsetHeight - 80);
                        moveBtn(newX, newY);
                        
                        hackCount++;
                    }, hackDuration);
                };
                
                const endHack = () => {
                    hackPhase = false;
                    statusDisplay.textContent = '[系统正常]';
                    statusDisplay.style.color = 'var(--neon-green)';
                    hackArea.style.boxShadow = 'none';
                    
                    // 3秒后再次攻击
                    normalInterval = setTimeout(startHack, 3000);
                };
                
                // 开始第一轮攻击
                normalInterval = setTimeout(startHack, 2000);
                
                targetBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (success) return;
                    
                    targetClicks++;
                    countDisplay.textContent = targetClicks;
                    UI.flashGreen(targetBtn);
                    
                    if (targetClicks >= requiredClicks) {
                        success = true;
                        clearInterval(hackInterval);
                        clearTimeout(normalInterval);
                        targetBtn.textContent = '成功!';
                        targetBtn.style.background = 'var(--neon-cyan)';
                        
                        setTimeout(() => {
                            game.completeLevel({ success: true, targetClicks });
                        }, 500);
                    }
                });
                
                this._cleanup = () => {
                    clearInterval(hackInterval);
                    clearTimeout(normalInterval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const clicks = data.targetClicks || 0;
                let score = 100;
                let comment = '在黑客的攻击下成功完成任务！你的鼠标控制力一流！';
                
                return { score, comment, icon: '🖱️' };
            }
        },
        
        // ========== 第27关: 老板来了 ==========
        {
            id: 27,
            title: '老板来了',
            description: '警报响起！在1秒内关闭所有可疑窗口！',
            theme: '#c0392b',
            
            setup(game) {
                let closedCount = 0;
                let totalWindows = 8;
                let gameStarted = false;
                let timer = null;
                let startTime = 0;
                
                // 显示假装工作的Excel界面
                UI.setLevelContent(`
                    <div class="excel-container" id="excel-screen" style="width: 100%; background: white; padding: 20px; border-radius: 8px; color: #333;">
                        <div style="display: flex; gap: 5px; margin-bottom: 10px;">
                            <div style="padding: 5px 10px; background: #217346; color: white; border-radius: 3px;">文件</div>
                            <div style="padding: 5px 10px; background: #217346; color: white; border-radius: 3px;">编辑</div>
                            <div style="padding: 5px 10px; background: #217346; color: white; border-radius: 3px;">视图</div>
                        </div>
                        <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                            <tr style="background: #e0e0e0;">
                                <th style="border: 1px solid #ccc; padding: 5px;">A</th>
                                <th style="border: 1px solid #ccc; padding: 5px;">B</th>
                                <th style="border: 1px solid #ccc; padding: 5px;">C</th>
                                <th style="border: 1px solid #ccc; padding: 5px;">D</th>
                            </tr>
                            ${Array(10).fill().map((_, i) => `
                                <tr>
                                    <td style="border: 1px solid #ccc; padding: 5px;">${i + 1}</td>
                                    <td style="border: 1px solid #ccc; padding: 5px;">数据${Math.floor(Math.random() * 100)}</td>
                                    <td style="border: 1px solid #ccc; padding: 5px;">数据${Math.floor(Math.random() * 100)}</td>
                                    <td style="border: 1px solid #ccc; padding: 5px;">数据${Math.floor(Math.random() * 100)}</td>
                                </tr>
                            `).join('')}
                        </table>
                        <p style="margin-top: 20px; color: #666; font-size: 14px;">你正在认真工作中... 😐</p>
                    </div>
                    <div class="boss-alert" id="boss-alert" style="display: none; position: fixed; top: 20px; left: 50%; transform: translateX(-50%); background: var(--neon-magenta); color: white; padding: 15px 30px; border-radius: 5px; font-family: var(--font-display); font-size: 1.5rem; animation: neonPulse 0.3s infinite; z-index: 1000;">
                        ⚠️ 老板来了！快关掉所有可疑窗口！
                    </div>
                    <div class="suspicious-windows" id="windows-container"></div>
                    <div class="timer-display" id="boss-timer" style="display: none;">1.0秒</div>
                `);
                
                const excelScreen = document.getElementById('excel-screen');
                const bossAlert = document.getElementById('boss-alert');
                const windowsContainer = document.getElementById('windows-container');
                const timerDisplay = document.getElementById('boss-timer');
                
                // 3秒后触发警报
                setTimeout(() => {
                    gameStarted = true;
                    startTime = Date.now();
                    
                    // 隐藏Excel
                    excelScreen.style.display = 'none';
                    
                    // 显示警报
                    bossAlert.style.display = 'block';
                    timerDisplay.style.display = 'block';
                    
                    // 创建可疑窗口
                    const windowTypes = [
                        { title: '🎮 游戏网站', color: '#ff6b6b' },
                        { title: '📺 视频网站', color: '#4ecdc4' },
                        { title: '🛒 购物网站', color: '#ffe66d' },
                        { title: '💬 聊天软件', color: '#a29bfe' },
                        { title: '📱 社交媒体', color: '#fd79a8' },
                        { title: '🎵 音乐播放器', color: '#00b894' },
                        { title: '📰 新闻网站', color: '#e17055' },
                        { title: '🎲 博彩网站', color: '#d63031' }
                    ];
                    
                    windowsContainer.innerHTML = windowTypes.map((w, i) => `
                        <div class="suspicious-window" data-id="${i}" style="position: absolute; left: ${Math.random() * 60 + 10}%; top: ${Math.random() * 50 + 20}%; background: ${w.color}; padding: 15px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 15px rgba(0,0,0,0.3); z-index: ${100 + i}; min-width: 150px;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                                <span style="font-weight: bold; color: white;">${w.title}</span>
                                <span class="close-x" style="color: white; font-size: 20px; font-weight: bold;">×</span>
                            </div>
                            <div style="background: white; height: 60px; border-radius: 4px;"></div>
                        </div>
                    `).join('');
                    
                    // 添加关闭事件
                    windowsContainer.querySelectorAll('.suspicious-window').forEach(win => {
                        win.addEventListener('click', () => {
                            win.style.transform = 'scale(0)';
                            win.style.transition = 'transform 0.2s';
                            closedCount++;
                            setTimeout(() => win.remove(), 200);
                        });
                    });
                    
                    // 1秒倒计时
                    let timeLeft = 1.0;
                    timer = setInterval(() => {
                        const elapsed = (Date.now() - startTime) / 1000;
                        timeLeft = Math.max(0, 1.0 - elapsed);
                        timerDisplay.textContent = timeLeft.toFixed(1) + '秒';
                        
                        if (timeLeft <= 0) {
                            clearInterval(timer);
                            game.completeLevel({ 
                                closed: closedCount, 
                                total: totalWindows,
                                success: closedCount >= totalWindows 
                            });
                        }
                    }, 50);
                    
                }, 3000);
                
                this._cleanup = () => {
                    if (timer) clearInterval(timer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const closed = data.closed || 0;
                const total = data.total || 8;
                let score = Math.round((closed / total) * 100);
                let comment = '';
                let icon = '';
                
                if (closed >= total) {
                    comment = '完美！所有可疑窗口都关掉了，老板什么都没看到！';
                    icon = '😎';
                } else if (closed >= total * 0.7) {
                    comment = `关掉了${closed}个窗口，老板可能看到了一些可疑的东西...`;
                    icon = '😅';
                } else {
                    comment = `只关掉了${closed}个窗口...你可能要被谈话了。`;
                    icon = '😰';
                }
                
                return { score, comment, icon };
            }
        },
        
        // ========== 第28关: 字幕组招募 ==========
        {
            id: 28,
            title: '字幕组招募',
            description: '听写视频中的内容！但选项全是离谱答案...',
            theme: '#9b59b6',
            
            setup(game) {
                let selectedOption = null;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第28关：字幕组招募</h2>
                    <p class="level-desc">观看下面的"视频"，然后回答：里面说了什么？</p>
                    <div class="video-container" id="video-area" style="width: 100%; height: 200px; background: #000; position: relative; overflow: hidden; margin: 20px 0; border: 2px solid #333;">
                        <div class="video-noise" style="position: absolute; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px);"></div>
                        <div class="video-glitch" id="video-glitch" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 60px; color: var(--neon-magenta); font-family: monospace; animation: glitchText 0.5s infinite;"></div>
                        <div style="position: absolute; bottom: 10px; left: 10px; color: white; font-family: monospace; font-size: 12px;">▶ 播放中... 00:00/00:05</div>
                    </div>
                    <p style="color: var(--text-muted); margin: 20px 0;">请选择你"听到"的内容：</p>
                    <div class="subtitle-options" id="options" style="display: grid; gap: 10px; grid-template-columns: 1fr 1fr;"></div>
                `);
                
                const videoGlitch = document.getElementById('video-glitch');
                const optionsContainer = document.getElementById('options');
                
                // 生成随机噪点字符
                const glitchChars = '█▓▒░╔╗╚╝║═┼┴┬├┤@#$%&*?!';
                const glitchInterval = setInterval(() => {
                    let glitch = '';
                    for (let i = 0; i < 20; i++) {
                        glitch += glitchChars[Math.floor(Math.random() * glitchChars.length)];
                    }
                    videoGlitch.textContent = glitch;
                }, 100);
                
                // 离谱选项
                const options = [
                    { text: '"今天是星期八，请准时上班"', comment: '你的时间观念很独特嘛！' },
                    { text: '"香蕉是蓝色的，接受现实吧"', comment: '哲学大师诞生了！' },
                    { text: '"你的前世是一只考拉"', comment: '澳洲血统确认！' },
                    { text: '"点击此处可获免费iPhone"', comment: '你真的信了？哈哈！' },
                    { text: '"今天午餐吃石头"', comment: '牙口真好！' },
                    { text: '"外星人正在监视你"', comment: '快戴锡纸帽！' },
                    { text: '"你中了500万大奖"', comment: '醒醒，该上班了！' },
                    { text: '"这个游戏是外星人做的"', comment: '真相大白！' }
                ];
                
                // 随机选4个选项
                const shuffled = options.sort(() => Math.random() - 0.5).slice(0, 4);
                
                optionsContainer.innerHTML = shuffled.map((opt, i) => `
                    <button class="subtitle-option" data-index="${i}" style="padding: 15px 20px; background: var(--bg-surface); border: 2px solid var(--neon-cyan); color: var(--text-normal); cursor: pointer; font-family: var(--font-body); font-size: 1rem; text-align: left; transition: all 0.3s;">
                        ${opt.text}
                    </button>
                `).join('');
                
                optionsContainer.querySelectorAll('.subtitle-option').forEach((btn, i) => {
                    btn.addEventListener('click', () => {
                        clearInterval(glitchInterval);
                        
                        optionsContainer.querySelectorAll('.subtitle-option').forEach(b => {
                            b.style.background = 'var(--bg-surface)';
                            b.style.borderColor = 'var(--neon-cyan)';
                        });
                        
                        btn.style.background = 'var(--neon-cyan)';
                        btn.style.borderColor = 'var(--neon-green)';
                        btn.style.color = 'var(--bg-void)';
                        
                        selectedOption = shuffled[i];
                        
                        setTimeout(() => {
                            game.completeLevel({ 
                                selected: selectedOption.text,
                                comment: selectedOption.comment
                            });
                        }, 500);
                    });
                });
                
                // 5秒后自动结束视频
                setTimeout(() => {
                    videoGlitch.textContent = '📺 视频已播放完毕';
                    videoGlitch.style.color = 'var(--neon-green)';
                }, 5000);
                
                this._cleanup = () => {
                    clearInterval(glitchInterval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { 
                    score: 100, // 选哪个都对
                    comment: data.comment || '字幕组欢迎你！', 
                    icon: '📝' 
                };
            }
        },
        
        // ========== 第29关: 系统修复 ==========
        {
            id: 29,
            title: '系统修复',
            description: '点击闪烁的错误节点来修复系统',
            theme: '#0078d7',
            
            setup(game) {
                let repaired = 0;
                const totalNodes = 5;
                let missClicks = 0;
                let startTime = Date.now();
                
                // 显示蓝屏修复界面
                UI.setLevelContent(`
                    <div class="bsod-screen" style="position: fixed; inset: 0; background: #0078d7; z-index: 1000; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 50px;">
                        <div style="max-width: 800px; width: 100%; color: white; font-family: 'Segoe UI', sans-serif; text-align: center;">
                            <p style="font-size: 48px; margin-bottom: 20px;">⚙️</p>
                            <h2 style="font-size: 24px; margin-bottom: 10px;">系统修复模式</h2>
                            <p style="font-size: 16px; margin-bottom: 30px; opacity: 0.8;">检测到 5 个错误节点，点击闪烁的红点进行修复</p>
                            <div style="background: rgba(0,0,0,0.3); border-radius: 10px; padding: 20px; margin-bottom: 20px;">
                                <p style="font-size: 14px; margin-bottom: 10px;">修复进度</p>
                                <div style="background: rgba(255,255,255,0.2); height: 20px; border-radius: 10px; overflow: hidden;">
                                    <div id="repair-progress" style="background: #4CAF50; height: 100%; width: 0%; transition: width 0.3s;"></div>
                                </div>
                                <p id="repair-status" style="font-size: 14px; margin-top: 10px; opacity: 0.7;">已修复: 0 / 5</p>
                            </div>
                            <div id="error-nodes" style="position: relative; width: 100%; height: 200px; background: rgba(0,0,0,0.2); border-radius: 10px; margin-bottom: 20px;"></div>
                            <p style="font-size: 12px; opacity: 0.5;">错误点击: <span id="miss-clicks">0</span></p>
                        </div>
                    </div>
                `);
                
                const nodesContainer = document.getElementById('error-nodes');
                const progressBar = document.getElementById('repair-progress');
                const statusText = document.getElementById('repair-status');
                const missClicksDisplay = document.getElementById('miss-clicks');
                
                // 创建错误节点
                const nodes = [];
                for (let i = 0; i < totalNodes; i++) {
                    const node = document.createElement('div');
                    const x = 10 + Math.random() * 80;
                    const y = 10 + Math.random() * 80;
                    
                    node.className = 'error-node';
                    node.dataset.index = i;
                    node.style.cssText = `
                        position: absolute;
                        left: ${x}%;
                        top: ${y}%;
                        width: 30px;
                        height: 30px;
                        background: #ff4444;
                        border-radius: 50%;
                        transform: translate(-50%, -50%);
                        cursor: pointer;
                        animation: errorPulse 1s ease-in-out infinite;
                        box-shadow: 0 0 20px #ff4444;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 16px;
                        font-weight: bold;
                    `;
                    node.textContent = '!';
                    
                    // 添加动画样式
                    if (!document.getElementById('error-node-style')) {
                        const style = document.createElement('style');
                        style.id = 'error-node-style';
                        style.textContent = `
                            @keyframes errorPulse {
                                0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
                                50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.7; }
                            }
                            @keyframes repaired {
                                0% { transform: translate(-50%, -50%) scale(1); }
                                100% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
                            }
                        `;
                        document.head.appendChild(style);
                    }
                    
                    node.addEventListener('click', (e) => {
                        e.stopPropagation();
                        if (node.classList.contains('repaired')) return;
                        
                        node.classList.add('repaired');
                        node.style.background = '#4CAF50';
                        node.style.boxShadow = '0 0 20px #4CAF50';
                        node.style.animation = 'repaired 0.3s ease-out forwards';
                        node.textContent = '✓';
                        
                        repaired++;
                        const progress = (repaired / totalNodes) * 100;
                        progressBar.style.width = progress + '%';
                        statusText.textContent = `已修复: ${repaired} / ${totalNodes}`;
                        
                        if (repaired >= totalNodes) {
                            const timeTaken = Math.round((Date.now() - startTime) / 1000);
                            setTimeout(() => {
                                const bsodScreen = document.querySelector('.bsod-screen');
                                bsodScreen.style.transition = 'all 0.5s';
                                bsodScreen.style.opacity = '0';
                                bsodScreen.style.transform = 'scale(0.9)';
                                
                                setTimeout(() => {
                                    bsodScreen.remove();
                                    game.completeLevel({ repaired, missClicks, timeTaken });
                                }, 500);
                            }, 500);
                        }
                    });
                    
                    nodesContainer.appendChild(node);
                    nodes.push(node);
                }
                
                // 点击空白区域计数
                nodesContainer.addEventListener('click', () => {
                    missClicks++;
                    missClicksDisplay.textContent = missClicks;
                    nodesContainer.style.background = 'rgba(255,0,0,0.3)';
                    setTimeout(() => {
                        nodesContainer.style.background = 'rgba(0,0,0,0.2)';
                    }, 100);
                });
                
                this._cleanup = () => {
                    const style = document.getElementById('error-node-style');
                    if (style) style.remove();
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const timeTaken = data.timeTaken || 10;
                const missClicks = data.missClicks || 0;
                let score = Math.max(100 - missClicks * 5 - (timeTaken - 5) * 2, 50);
                let comment = '';
                
                if (timeTaken < 5 && missClicks === 0) {
                    comment = `仅用${timeTaken}秒完美修复！你是修电脑的天才！`;
                } else if (missClicks === 0) {
                    comment = `用时${timeTaken}秒修复完成，精准操作！`;
                } else if (missClicks < 3) {
                    comment = `修复完成！虽然误点了${missClicks}次，但还不错`;
                } else {
                    comment = `系统已修复...不过你点了${missClicks}次空地呢`;
                }
                
                return { score, comment, icon: '🔧' };
            }
        },
        
        // ========== 第30关: 手机上瘾模拟 ==========
        {
            id: 30,
            title: '手机上瘾模拟',
            description: '什么都不要点！坚持30秒！',
            theme: '#2c3e50',
            
            setup(game) {
                let timePassed = 0;
                let clicked = false;
                let timer = null;
                const targetTime = 30;
                
                UI.setLevelContent(`
                    <div class="phone-container" style="width: 280px; height: 500px; background: #000; border-radius: 30px; padding: 10px; margin: 0 auto; position: relative; border: 3px solid #333;">
                        <div class="phone-screen" id="phone-screen" style="width: 100%; height: 100%; background: linear-gradient(180deg, #1a1a2e, #16213e); border-radius: 20px; overflow: hidden; position: relative;">
                            <div class="phone-status" style="padding: 10px; display: flex; justify-content: space-between; color: white; font-size: 12px;">
                                <span>9:41</span>
                                <span>📶 🔋</span>
                            </div>
                            <div class="phone-time" id="phone-time" style="text-align: center; color: white; font-size: 48px; font-weight: 200; margin-top: 50px;">30</div>
                            <div class="phone-hint" style="text-align: center; color: #666; font-size: 14px; margin-top: 10px;">什么都不要点！</div>
                            <div class="notifications" id="notifications" style="position: absolute; bottom: 80px; left: 10px; right: 10px;"></div>
                            <div class="phone-dock" style="position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); width: 120px; height: 4px; background: #444; border-radius: 2px;"></div>
                        </div>
                    </div>
                    <p style="color: var(--text-muted); margin-top: 20px;">忍住！不要点任何通知！</p>
                `);
                
                const phoneScreen = document.getElementById('phone-screen');
                const notificationsContainer = document.getElementById('notifications');
                const timeDisplay = document.getElementById('phone-time');
                
                const notifications = [
                    { app: '微信', icon: '💬', text: '老板：明天早上9点开会...' },
                    { app: '抖音', icon: '🎵', text: '你关注的用户发布了新视频！' },
                    { app: '外卖', icon: '🍜', text: '您的外卖还有5分钟送达！' },
                    { app: '新闻', icon: '📰', text: '震惊！这个男人竟然...' },
                    { app: '游戏', icon: '🎮', text: '你的体力已恢复！' },
                    { app: '购物', icon: '🛒', text: '限时特惠！最后1小时！' },
                    { app: '社交', icon: '📱', text: '有人给你点赞了！' },
                    { app: '银行', icon: '🏦', text: '您的账户有新变动...' }
                ];
                
                const addNotification = () => {
                    const notif = notifications[Math.floor(Math.random() * notifications.length)];
                    const notifEl = document.createElement('div');
                    notifEl.className = 'phone-notification';
                    notifEl.style.cssText = `
                        background: rgba(255,255,255,0.95);
                        padding: 12px;
                        border-radius: 10px;
                        margin-bottom: 8px;
                        cursor: pointer;
                        animation: slideDown 0.3s ease;
                        transition: transform 0.2s;
                    `;
                    notifEl.innerHTML = `
                        <div style="display: flex; gap: 10px; align-items: center;">
                            <span style="font-size: 24px;">${notif.icon}</span>
                            <div>
                                <div style="font-weight: bold; font-size: 12px; color: #333;">${notif.app}</div>
                                <div style="font-size: 11px; color: #666;">${notif.text}</div>
                            </div>
                        </div>
                    `;
                    
                    notifEl.addEventListener('click', () => {
                        if (clicked) return;
                        clicked = true;
                        notifEl.style.background = 'var(--neon-magenta)';
                        notifEl.innerHTML += '<div style="color: white; text-align: center; margin-top: 5px;">你点击了！测试失败！</div>';
                        
                        setTimeout(() => {
                            game.completeLevel({ success: false, timePassed });
                        }, 500);
                    });
                    
                    notifEl.addEventListener('mouseenter', () => {
                        notifEl.style.transform = 'scale(1.02)';
                    });
                    
                    notificationsContainer.appendChild(notifEl);
                    
                    // 3秒后消失
                    setTimeout(() => {
                        if (notifEl.parentElement) {
                            notifEl.style.opacity = '0';
                            notifEl.style.transform = 'translateX(100%)';
                            setTimeout(() => notifEl.remove(), 300);
                        }
                    }, 3000);
                };
                
                // 定期添加通知
                const notifInterval = setInterval(() => {
                    if (!clicked && timePassed < targetTime) {
                        addNotification();
                    }
                }, 1500);
                
                // 倒计时
                timer = setInterval(() => {
                    timePassed++;
                    timeDisplay.textContent = Math.max(targetTime - timePassed, 0);
                    
                    if (timePassed >= targetTime && !clicked) {
                        clearInterval(timer);
                        clearInterval(notifInterval);
                        timeDisplay.style.color = 'var(--neon-green)';
                        timeDisplay.textContent = '成功!';
                        
                        setTimeout(() => {
                            game.completeLevel({ success: true, timePassed });
                        }, 500);
                    }
                }, 1000);
                
                this._cleanup = () => {
                    clearInterval(timer);
                    clearInterval(notifInterval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const success = data.success;
                const time = data.timePassed || 0;
                let score = success ? 100 : Math.round((time / 30) * 80);
                let comment = '';
                
                if (success) {
                    comment = '太厉害了！在通知轰炸下坚持了30秒！你的专注力堪比僧侣！';
                } else {
                    comment = `坚持了${time}秒就忍不住点了...手机瘾有点重哦！`;
                }
                
                return { score, comment, icon: success ? '🧘' : '📱' };
            }
        },
        
        // ========== 第31关: AI鉴定 ==========
        {
            id: 31,
            title: 'AI鉴定',
            description: '上传你的照片，AI会告诉你真相...',
            theme: '#8e44ad',
            
            setup(game) {
                let phase = 'upload'; // upload, analyzing, result
                
                UI.setLevelContent(`
                    <h2 class="level-title">第31关：AI鉴定</h2>
                    <p class="level-desc">上传你的照片，AI会深度分析你的灵魂...</p>
                    <div class="ai-upload" id="ai-upload" style="margin: 30px 0;">
                        <div class="upload-area" id="upload-area" style="width: 200px; height: 200px; border: 3px dashed var(--neon-cyan); border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; margin: 0 auto; transition: all 0.3s;">
                            <span style="font-size: 60px; margin-bottom: 10px;">📷</span>
                            <span style="color: var(--text-muted);">点击"上传"照片</span>
                        </div>
                    </div>
                    <button class="main-btn" id="upload-btn">选择照片上传</button>
                `);
                
                const uploadArea = document.getElementById('upload-area');
                const uploadBtn = document.getElementById('upload-btn');
                const aiUpload = document.getElementById('ai-upload');
                
                uploadBtn.addEventListener('click', () => {
                    uploadBtn.disabled = true;
                    uploadBtn.textContent = '上传中...';
                    
                    // 模拟上传
                    setTimeout(() => {
                        uploadArea.innerHTML = `
                            <div style="font-size: 60px;">📸</div>
                            <div style="color: var(--neon-green); margin-top: 10px;">上传成功！</div>
                        `;
                        
                        // 开始分析
                        setTimeout(() => {
                            aiUpload.innerHTML = `
                                <div class="ai-analyzing" style="text-align: center;">
                                    <div style="font-size: 80px; animation: rotateGlow 2s linear infinite;">🤖</div>
                                    <div style="color: var(--neon-cyan); margin-top: 20px; font-family: var(--font-mono);">AI正在分析你的灵魂...</div>
                                    <div style="margin-top: 20px;">
                                        <div style="background: var(--bg-surface); height: 10px; border-radius: 5px; overflow: hidden;">
                                            <div id="analyze-progress" style="background: var(--neon-cyan); height: 100%; width: 0%; transition: width 0.3s;"></div>
                                        </div>
                                    </div>
                                    <div id="analyze-status" style="color: var(--text-muted); margin-top: 10px; font-size: 0.9rem;">初始化神经网络...</div>
                                </div>
                            `;
                            
                            const progress = document.getElementById('analyze-progress');
                            const status = document.getElementById('analyze-status');
                            
                            const statuses = [
                                '扫描面部特征...',
                                '分析微表情...',
                                '读取思想波动...',
                                '计算无聊指数...',
                                '预测前世职业...',
                                '匹配薯条种类...',
                                '生成最终报告...'
                            ];
                            
                            let progressValue = 0;
                            let statusIndex = 0;
                            
                            const analyzeInterval = setInterval(() => {
                                progressValue += Math.random() * 15 + 5;
                                if (progressValue > 100) progressValue = 100;
                                progress.style.width = `${progressValue}%`;
                                
                                if (progressValue > (statusIndex + 1) * (100 / statuses.length) && statusIndex < statuses.length - 1) {
                                    statusIndex++;
                                    status.textContent = statuses[statusIndex];
                                }
                                
                                if (progressValue >= 100) {
                                    clearInterval(analyzeInterval);
                                    showResult();
                                }
                            }, 300);
                            
                        }, 1000);
                    }, 1500);
                });
                
                const showResult = () => {
                    const boredomIndex = Math.floor(Math.random() * 100) + 1;
                    const pastLives = ['古埃及木乃伊', '中世纪骑士', '维京海盗', '清朝太监', '侏罗纪霸王龙', '唐朝诗人', '民国旗袍模特', '未来机器人'];
                    const friesTypes = ['薯条', '薯格', '薯饼', '薯球', '薯片', '地瓜条', '土豆泥'];
                    
                    const pastLife = pastLives[Math.floor(Math.random() * pastLives.length)];
                    const fries = friesTypes[Math.floor(Math.random() * friesTypes.length)];
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">AI鉴定结果</h2>
                        <div class="ai-result" style="background: var(--bg-surface); padding: 30px; border-radius: 10px; margin: 20px 0;">
                            <div style="display: flex; align-items: center; gap: 20px; margin-bottom: 20px;">
                                <div style="font-size: 60px;">🤖</div>
                                <div style="text-align: left;">
                                    <div style="color: var(--neon-cyan); font-size: 0.8rem;">AI鉴定报告</div>
                                    <div style="color: var(--text-bright); font-size: 1.2rem;">分析完成</div>
                                </div>
                            </div>
                            <div style="text-align: left; margin: 20px 0;">
                                <div style="margin-bottom: 15px;">
                                    <span style="color: var(--text-muted);">无聊指数：</span>
                                    <span style="color: var(--neon-magenta); font-size: 1.5rem; font-weight: bold;">${boredomIndex}%</span>
                                </div>
                                <div style="margin-bottom: 15px;">
                                    <span style="color: var(--text-muted);">前世职业：</span>
                                    <span style="color: var(--neon-yellow); font-size: 1.2rem;">${pastLife}</span>
                                </div>
                                <div style="margin-bottom: 15px;">
                                    <span style="color: var(--text-muted);">最配薯条：</span>
                                    <span style="color: var(--neon-green); font-size: 1.2rem;">${fries}</span>
                                </div>
                            </div>
                            <div style="color: var(--text-dim); font-size: 0.8rem; text-align: left;">
                                *本结果由伪科学AI生成，如有雷同纯属巧合
                            </div>
                        </div>
                        <button class="main-btn" id="accept-result">接受命运的安排</button>
                    `);
                    
                    document.getElementById('accept-result').addEventListener('click', () => {
                        game.completeLevel({ boredomIndex, pastLife, fries });
                    });
                };
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { 
                    score: 100, 
                    comment: `你的无聊指数是${data.boredomIndex}%，前世是${data.pastLife}，最适合配${data.fries}！AI从不骗人！`, 
                    icon: '🤖' 
                };
            }
        },
        
        // ========== 第32关: 弹幕轰炸 ==========
        {
            id: 32,
            title: '弹幕轰炸',
            description: '满屏弹幕中找到写着"点我"的那条！',
            theme: '#fb7299',
            
            setup(game) {
                let found = false;
                let barrageCount = 0;
                const targetBarrage = '点我';
                
                UI.setLevelContent(`
                    <h2 class="level-title">第32关：弹幕轰炸</h2>
                    <p class="level-desc">满屏弹幕飞过，找到并点击唯一一条写着"${targetBarrage}"的弹幕！</p>
                    <div class="barrage-container" id="barrage-container" style="width: 100%; height: 350px; background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%); position: relative; overflow: hidden; border: var(--border-glow); margin: 20px 0;">
                        <div class="barrage-target-zone" style="position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); color: var(--text-muted); font-size: 0.8rem;">👆 找到"点我"弹幕并点击！</div>
                    </div>
                    <p style="color: var(--text-muted);">弹幕数量：<span id="barrage-count">0</span></p>
                `);
                
                const container = document.getElementById('barrage-container');
                const countDisplay = document.getElementById('barrage-count');
                
                const barrageTexts = [
                    '哈哈哈哈', '太好笑了', '23333', '前方高能', '爷青回',
                    'awsl', '可爱', '牛啊', '来了来了', '吓死我了',
                    '泪目', '这波神了', '666', '绝了', '太真实了',
                    '冲冲冲', '真香', '我也要', '好家伙', '笑死',
                    '永不过时', '经典', '爷青结', '妙啊', '想你了'
                ];
                
                let targetCreated = false;
                
                const createBarrage = () => {
                    if (found) return;
                    
                    const barrage = document.createElement('div');
                    barrage.className = 'barrage-item';
                    
                    const isTarget = !targetCreated && Math.random() < 0.1;
                    const text = isTarget ? targetBarrage : barrageTexts[Math.floor(Math.random() * barrageTexts.length)];
                    
                    if (isTarget) targetCreated = true;
                    
                    barrage.style.cssText = `
                        position: absolute;
                        white-space: nowrap;
                        font-size: ${isTarget ? 18 : Math.random() * 10 + 14}px;
                        color: ${isTarget ? 'var(--neon-green)' : `hsl(${Math.random() * 360}, 70%, 70%)`};
                        font-weight: ${isTarget ? 'bold' : 'normal'};
                        cursor: pointer;
                        padding: 2px 8px;
                        border-radius: 3px;
                        text-shadow: 1px 1px 2px rgba(0,0,0,0.8);
                        transition: transform 0.1s;
                        z-index: ${isTarget ? 10 : 1};
                    `;
                    barrage.textContent = text;
                    
                    const y = Math.random() * (container.offsetHeight - 50) + 10;
                    barrage.style.top = `${y}px`;
                    barrage.style.right = '-200px';
                    
                    const speed = Math.random() * 2 + 2;
                    
                    container.appendChild(barrage);
                    barrageCount++;
                    countDisplay.textContent = barrageCount;
                    
                    // 动画
                    let x = -200;
                    const move = () => {
                        if (found) return;
                        x += speed;
                        barrage.style.right = `${x}px`;
                        
                        if (x < container.offsetWidth + 200) {
                            requestAnimationFrame(move);
                        } else {
                            barrage.remove();
                        }
                    };
                    requestAnimationFrame(move);
                    
                    if (isTarget) {
                        barrage.addEventListener('click', (e) => {
                            e.stopPropagation();
                            found = true;
                            barrage.style.background = 'var(--neon-cyan)';
                            barrage.style.color = 'var(--bg-void)';
                            barrage.style.transform = 'scale(1.5)';
                            barrage.style.boxShadow = '0 0 30px var(--neon-cyan)';
                            
                            setTimeout(() => {
                                game.completeLevel({ found: true, barrageCount });
                            }, 500);
                        });
                        
                        barrage.addEventListener('mouseenter', () => {
                            if (!found) {
                                barrage.style.background = 'rgba(0,255,136,0.3)';
                            }
                        });
                    }
                };
                
                // 持续生成弹幕
                const barrageInterval = setInterval(() => {
                    if (!found) {
                        createBarrage();
                    }
                }, 100);
                
                // 60秒后如果还没找到
                const timeout = setTimeout(() => {
                    if (!found) {
                        clearInterval(barrageInterval);
                        game.completeLevel({ found: false, barrageCount });
                    }
                }, 60000);
                
                this._cleanup = () => {
                    clearInterval(barrageInterval);
                    clearTimeout(timeout);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const found = data.found;
                const count = data.barrageCount || 0;
                let score = found ? 100 : 30;
                let comment = '';
                
                if (found) {
                    comment = `在${count}条弹幕中找到了目标！你的眼力真棒！`;
                } else {
                    comment = '60秒都没找到...眼睛是不是该休息一下了？';
                }
                
                return { score, comment, icon: found ? '🎯' : '😵' };
            }
        },
        
        // ========== 第33关: 外卖焦虑 ==========
        {
            id: 33,
            title: '外卖焦虑',
            description: '等外卖的过程，总是充满意外...',
            theme: '#f39c12',
            
            setup(game) {
                let progress = 0;
                let incidentCount = 0;
                let timer = null;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第33关：外卖焦虑</h2>
                    <p class="level-desc">你的外卖正在路上...但似乎不太顺利</p>
                    <div class="delivery-container" style="max-width: 400px; margin: 0 auto;">
                        <div class="delivery-status" id="delivery-status" style="background: var(--bg-surface); padding: 20px; border-radius: 10px; margin-bottom: 20px;">
                            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px;">
                                <span style="font-size: 40px;">🏍️</span>
                                <div style="text-align: left;">
                                    <div style="color: var(--neon-cyan);">骑手：小王</div>
                                    <div style="color: var(--text-muted); font-size: 0.9rem;">正在配送中...</div>
                                </div>
                            </div>
                            <div class="delivery-progress" style="height: 20px; background: var(--bg-void); border-radius: 10px; overflow: hidden;">
                                <div id="delivery-bar" style="height: 100%; background: linear-gradient(90deg, var(--neon-green), var(--neon-cyan)); width: 0%; transition: width 0.3s;"></div>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-top: 10px; font-size: 0.8rem; color: var(--text-muted);">
                                <span>已取餐</span>
                                <span id="delivery-percent">0%</span>
                                <span>已送达</span>
                            </div>
                        </div>
                        <div class="delivery-incident" id="incident" style="background: rgba(255,0,170,0.1); border: 1px solid var(--neon-magenta); padding: 15px; border-radius: 8px; color: var(--neon-magenta); margin-bottom: 20px; display: none;"></div>
                        <div class="delivery-log" id="log" style="text-align: left; font-size: 0.85rem; color: var(--text-muted); max-height: 150px; overflow-y: auto;"></div>
                    </div>
                `);
                
                const progressBar = document.getElementById('delivery-bar');
                const percentDisplay = document.getElementById('delivery-percent');
                const incidentDisplay = document.getElementById('incident');
                const logDisplay = document.getElementById('log');
                
                const incidents = [
                    { text: '🚗 骑手遇到堵车，配送延迟...', delay: -3 },
                    { text: '🗺️ 骑手迷路了，正在重新规划路线...', delay: -4 },
                    { text: '📱 骑手接了其他订单，绕路中...', delay: -5 },
                    { text: '🌧️ 突然下大雨，骑手减速行驶...', delay: -3 },
                    { text: '🔧 骑手电动车没电了，正在换车...', delay: -4 },
                    { text: '🐕 路边有只可爱的小狗，骑手停下来看...', delay: -2 },
                    { text: '⚠️ 红灯时间太长了！', delay: -2 },
                    { text: '🏃 骑手在躲避一只野猫...', delay: -3 }
                ];
                
                const normalMessages = [
                    '骑手正在前进...',
                    '还有2公里到达...',
                    '正在穿越小区...',
                    '寻找楼栋中...',
                    '快到了...'
                ];
                
                const addLog = (message) => {
                    const time = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
                    logDisplay.innerHTML = `<div style="margin-bottom: 5px;"><span style="color: var(--text-dim);">[${time}]</span> ${message}</div>` + logDisplay.innerHTML;
                };
                
                addLog('📦 商家已出餐');
                addLog('🏍️ 骑手已取餐');
                
                timer = setInterval(() => {
                    // 基础进度（保底增长）
                    const baseIncrease = 1.5;
                    progress += baseIncrease;
                    
                    // 随机事件（概率随进度递减）
                    const eventProbability = Math.max(0.05, 0.15 - progress * 0.001);
                    if (Math.random() < eventProbability && progress < 95) {
                        const incident = incidents[Math.floor(Math.random() * incidents.length)];
                        progress = Math.max(0, progress + incident.delay);
                        incidentCount++;
                        
                        incidentDisplay.textContent = incident.text;
                        incidentDisplay.style.display = 'block';
                        addLog(incident.text);
                        
                        setTimeout(() => {
                            incidentDisplay.style.display = 'none';
                        }, 2000);
                    } else if (Math.random() < 0.3) {
                        addLog(normalMessages[Math.floor(Math.random() * normalMessages.length)]);
                    }
                    
                    // 更新进度条
                    progressBar.style.width = `${Math.min(progress, 100)}%`;
                    percentDisplay.textContent = `${Math.round(Math.min(progress, 100))}%`;
                    
                    if (progress >= 100) {
                        clearInterval(timer);
                        addLog('🎉 您的外卖已送达！');
                        
                        setTimeout(() => {
                            game.completeLevel({ incidentCount, success: true });
                        }, 1000);
                    }
                }, 200);
                
                this._cleanup = () => {
                    clearInterval(timer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const incidents = data.incidentCount || 0;
                let score = Math.max(100 - incidents * 5, 50);
                let comment = '';
                
                if (incidents === 0) {
                    comment = '太顺利了！你的外卖一帆风顺到达！';
                } else if (incidents < 5) {
                    comment = `经历了${incidents}次意外，终于送到了！等得辛苦吧？`;
                } else {
                    comment = `${incidents}次意外！这外卖来得也太不容易了！`;
                }
                
                return { score, comment, icon: '🍜' };
            }
        },
        
        // ========== 第34关: 网速测试 ==========
        {
            id: 34,
            title: '网速测试',
            description: '模拟0.1Mbps的网页加载体验',
            theme: '#27ae60',
            
            setup(game) {
                let loaded = 0;
                const totalToLoad = 100;
                let fakeFreezeCount = 0;
                let timer = null;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第34关：网速测试</h2>
                    <p class="level-desc">当前网速：0.1Mbps...请等待网页完全加载</p>
                    <div class="slow-loading-container" id="loading-container" style="background: white; padding: 20px; border-radius: 8px; color: #333; min-height: 300px; position: relative;">
                        <div style="border-bottom: 1px solid #ddd; padding-bottom: 15px; margin-bottom: 15px;">
                            <span style="font-weight: bold; font-size: 18px;">示例网站</span>
                            <span style="float: right; font-size: 12px; color: #666;">加载中...</span>
                        </div>
                        <div id="loading-content">
                            <div style="color: #666; text-align: center; padding: 50px;">🔄 正在连接服务器...</div>
                        </div>
                        <div style="position: absolute; bottom: 20px; left: 20px; right: 20px;">
                            <div style="height: 10px; background: #eee; border-radius: 5px; overflow: hidden;">
                                <div id="loading-bar" style="height: 100%; background: var(--neon-green); width: 0%;"></div>
                            </div>
                            <div style="font-size: 12px; color: #999; margin-top: 5px;"><span id="loading-percent">0</span>% 已加载</div>
                        </div>
                    </div>
                    <div class="freeze-warning" id="freeze-warning" style="display: none; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: var(--bg-void); border: 2px solid var(--neon-magenta); padding: 20px; border-radius: 10px; color: var(--neon-magenta); z-index: 100;">
                        ⚠️ 网络连接不稳定...正在重试...
                    </div>
                `);
                
                const loadingContent = document.getElementById('loading-content');
                const loadingBar = document.getElementById('loading-bar');
                const loadingPercent = document.getElementById('loading-percent');
                const freezeWarning = document.getElementById('freeze-warning');
                
                const contentParts = [
                    '<h2 style="color: #333;">欢迎访问</h2>',
                    '<p style="color: #666;">这是一段示例文字，展示慢速网络下的加载效果。</p>',
                    '<img src="data:image/svg+xml,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'100\'><rect fill=\'%23ddd\' width=\'200\' height=\'100\'/><text x=\'50%\' y=\'50%\' text-anchor=\'middle\' dy=\'.3em\' fill=\'%23999\'>图片加载中...</text></svg>" style="display: block; margin: 10px auto; border-radius: 8px;">',
                    '<div style="background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 8px;">模块1已加载 ✓</div>',
                    '<div style="background: #f5f5f5; padding: 15px; margin: 10px 0; border-radius: 8px;">模块2已加载 ✓</div>',
                    '<p style="color: #666;">还有更多内容正在加载...</p>',
                    '<button class="fake-btn" id="fake-btn" style="background: #ddd; border: none; padding: 10px 20px; border-radius: 5px; color: #999; cursor: not-allowed;">等待加载...</button>',
                    '<div style="background: #fff3cd; padding: 10px; margin: 10px 0; border-radius: 8px; color: #856404;">⚠️ 检测到广告拦截器</div>',
                    '<p style="color: #666;">最后一点内容...</p>',
                    '<button class="continue-btn main-btn" id="continue-btn" style="display: none;">加载完成，点击继续</button>'
                ];
                
                let currentPart = 0;
                
                const loadNext = () => {
                    // 假装卡死（只在未完成时）
                    if (loaded < totalToLoad && Math.random() < 0.1 && loaded > 20 && loaded < 80) {
                        fakeFreezeCount++;
                        freezeWarning.style.display = 'block';
                        
                        setTimeout(() => {
                            freezeWarning.style.display = 'none';
                        }, Math.random() * 2000 + 1000);
                        return;
                    }
                    
                    // 更新进度
                    if (loaded < totalToLoad) {
                        loaded += Math.random() * 3 + 1;
                        if (loaded > totalToLoad) loaded = totalToLoad;
                        loadingBar.style.width = `${loaded}%`;
                        loadingPercent.textContent = Math.round(loaded);
                    }
                    
                    // 加载内容（确保所有内容都加载）
                    while (loaded >= (currentPart + 1) * (totalToLoad / contentParts.length) && currentPart < contentParts.length) {
                        if (currentPart === 0) {
                            loadingContent.innerHTML = '';
                        }
                        loadingContent.innerHTML += contentParts[currentPart];
                        currentPart++;
                    }
                    
                    // 显示继续按钮
                    if (currentPart >= contentParts.length && loaded >= totalToLoad) {
                        const continueBtn = document.getElementById('continue-btn');
                        if (continueBtn && !continueBtn.hasAttribute('data-bound')) {
                            continueBtn.style.display = 'inline-block';
                            continueBtn.setAttribute('data-bound', 'true');
                            continueBtn.addEventListener('click', () => {
                                game.completeLevel({ 
                                    loaded: true, 
                                    freezes: fakeFreezeCount 
                                });
                            });
                        }
                    }
                };
                
                timer = setInterval(loadNext, 300);
                
                this._cleanup = () => {
                    clearInterval(timer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const freezes = data.freezes || 0;
                let score = Math.max(100 - freezes * 10, 50);
                let comment = freezes === 0 ? 
                    '网络虽然慢，但没有卡顿！耐心等待是美德。' : 
                    `经历了${freezes}次网络卡顿，终于加载完了！`;
                
                return { score, comment, icon: '📶' };
            }
        },
        
        // ========== 第35关: 鬼畜字幕 ==========
        {
            id: 35,
            title: '鬼畜字幕',
            description: '在混乱的文字中找到唯一红色的字！',
            theme: '#e74c3c',
            
            setup(game) {
                let found = false;
                let clickCount = 0;
                
                const words = ['无聊', '测试', '点击', '继续', '游戏', '完成', '成功', '失败', '等待', '忍耐', '无聊', '测试', '点击', '继续', '游戏'];
                
                UI.setLevelContent(`
                    <h2 class="level-title">第35关：鬼畜字幕</h2>
                    <p class="level-desc">屏幕上有很多字，找到并点击<strong style="color: red;">唯一红色的字</strong>！</p>
                    <div class="ghost-text-container" id="ghost-container" style="width: 100%; height: 350px; background: var(--bg-void); position: relative; overflow: hidden; border: var(--border-glow); margin: 20px 0; cursor: crosshair;"></div>
                    <p style="color: var(--text-muted);">点击次数：<span id="ghost-clicks">0</span></p>
                `);
                
                const container = document.getElementById('ghost-container');
                const clickDisplay = document.getElementById('ghost-clicks');
                
                // 生成随机文字
                const containerWidth = container.offsetWidth || 800;
                const containerHeight = container.offsetHeight || 350;
                
                for (let i = 0; i < 50; i++) {
                    const word = document.createElement('div');
                    word.className = 'ghost-word';
                    word.textContent = words[Math.floor(Math.random() * words.length)];
                    
                    const isTarget = i === 25; // 第25个是目标
                    
                    word.style.cssText = `
                        position: absolute;
                        left: ${Math.random() * (containerWidth - 100)}px;
                        top: ${Math.random() * (containerHeight - 50)}px;
                        font-size: ${Math.random() * 20 + 16}px;
                        color: ${isTarget ? 'red' : `hsl(${Math.random() * 360}, 70%, 70%)`};
                        font-weight: ${isTarget ? 'bold' : 'normal'};
                        cursor: pointer;
                        transform: rotate(${Math.random() * 30 - 15}deg);
                        text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
                        transition: transform 0.2s;
                    `;
                    
                    word.addEventListener('click', (e) => {
                        e.stopPropagation();
                        clickCount++;
                        clickDisplay.textContent = clickCount;
                        
                        if (isTarget && !found) {
                            found = true;
                            word.style.color = 'var(--neon-green)';
                            word.style.transform = 'scale(1.5)';
                            word.style.textShadow = '0 0 20px var(--neon-green)';
                            
                            setTimeout(() => {
                                game.completeLevel({ found: true, clicks: clickCount });
                            }, 500);
                        } else if (!isTarget) {
                            word.style.opacity = '0.3';
                            word.style.textShadow = 'none';
                        }
                    });
                    
                    container.appendChild(word);
                }
                
                // 容器点击也计数
                container.addEventListener('click', () => {
                    clickCount++;
                    clickDisplay.textContent = clickCount;
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const clicks = data.clicks || 0;
                let score = Math.max(100 - (clicks - 1) * 5, 30);
                let comment = '';
                
                if (clicks === 1) {
                    comment = '一次就找到了！你的眼力堪比显微镜！';
                } else if (clicks < 5) {
                    comment = `只用了${clicks}次点击就找到了，很不错！`;
                } else if (clicks < 15) {
                    comment = `用了${clicks}次点击，颜色敏感度还行。`;
                } else {
                    comment = `${clicks}次点击...你确定你不是色盲？`;
                }
                
                return { score, comment, icon: '🔍' };
            }
        },
        
        // ========== 第36关: 电话恐惧症 ==========
        {
            id: 36,
            title: '电话恐惧症',
            description: '打客服电话，找到真正的人工服务按钮...',
            theme: '#3498db',
            
            setup(game) {
                let menuLevel = 0;
                let totalTime = 0;
                let startTime = Date.now();
                let foundHuman = false;
                
                const menuStructure = {
                    0: {
                        text: '感谢致电无聊程度检测中心！请问您想咨询什么？',
                        options: [
                            { text: '1. 产品咨询', next: 1 },
                            { text: '2. 售后服务', next: 2 },
                            { text: '3. 投诉建议', next: 3 },
                            { text: '4. 人工服务', next: 'human', hidden: true },
                            { text: '0. 返回上级', next: 0 }
                        ]
                    },
                    1: {
                        text: '产品咨询：请问您想了解哪款产品？',
                        options: [
                            { text: '1. 无聊检测仪Pro', next: 4 },
                            { text: '2. 无聊检测仪Lite', next: 5 },
                            { text: '3. 无聊检测仪Plus', next: 6 },
                            { text: '9. 人工服务', next: 'human2' },
                            { text: '0. 返回上级', next: 0 }
                        ]
                    },
                    2: {
                        text: '售后服务：请选择您的问题类型',
                        options: [
                            { text: '1. 退换货', next: 7 },
                            { text: '2. 维修服务', next: 8 },
                            { text: '3. 使用指导', next: 9 },
                            { text: '0. 返回上级', next: 0 }
                        ]
                    },
                    3: {
                        text: '投诉建议：请选择投诉类型',
                        options: [
                            { text: '1. 产品质量', next: 10 },
                            { text: '2. 服务态度', next: 11 },
                            { text: '3. 其他问题', next: 12 },
                            { text: '0. 返回上级', next: 0 }
                        ]
                    },
                    4: {
                        text: '无聊检测仪Pro：售价999元，支持40关测试。按1购买，按0返回。',
                        options: [
                            { text: '1. 立即购买', next: 'buy' },
                            { text: '0. 返回上级', next: 1 }
                        ]
                    },
                    5: {
                        text: '无聊检测仪Lite：售价免费，支持10关测试。按1购买，按0返回。',
                        options: [
                            { text: '1. 立即购买', next: 'buy' },
                            { text: '0. 返回上级', next: 1 }
                        ]
                    },
                    6: {
                        text: '无聊检测仪Plus：售价1999元，支持无限关测试。按1购买，按0返回。',
                        options: [
                            { text: '1. 立即购买', next: 'buy' },
                            { text: '0. 返回上级', next: 0 }
                        ]
                    },
                    7: {
                        text: '退换货服务：您的排队号码是38，预计等待时间...2小时。按1继续等待，按0返回。',
                        options: [
                            { text: '1. 继续等待', next: 'wait' },
                            { text: '0. 返回上级', next: 2 }
                        ]
                    },
                    8: {
                        text: '维修服务：请按1预约维修，按0返回。',
                        options: [
                            { text: '1. 预约维修', next: 'wait' },
                            { text: '0. 返回上级', next: 2 }
                        ]
                    },
                    9: {
                        text: '使用指导：请按1查看使用说明，按0返回。',
                        options: [
                            { text: '1. 查看说明', next: 'guide' },
                            { text: '2. 人工服务', next: 'human', hidden: true },
                            { text: '0. 返回上级', next: 2 }
                        ]
                    },
                    10: {
                        text: '产品质量投诉：请在哔声后留言...',
                        options: [
                            { text: '1. 开始留言', next: 'message' },
                            { text: '0. 返回上级', next: 3 }
                        ]
                    },
                    11: {
                        text: '服务态度投诉：您的反馈对我们很重要...',
                        options: [
                            { text: '1. 继续反馈', next: 'message' },
                            { text: '0. 返回上级', next: 3 }
                        ]
                    },
                    12: {
                        text: '其他问题：请按1转人工服务...',
                        options: [
                            { text: '1. 转人工', next: 'human' },
                            { text: '0. 返回上级', next: 3 }
                        ]
                    }
                };
                
                const showMenu = (menuId) => {
                    if (menuId === 'human' || menuId === 'human2') {
                        foundHuman = true;
                        totalTime = Date.now() - startTime;
                        
                        UI.setLevelContent(`
                            <div class="phone-container" style="text-align: center; padding: 30px;">
                                <div style="font-size: 60px; margin-bottom: 20px;">📞</div>
                                <div style="color: var(--neon-green); font-size: 1.5rem; margin-bottom: 20px;">终于接通人工服务了！</div>
                                <div style="color: var(--text-muted);">用时：${Math.round(totalTime / 1000)}秒</div>
                            </div>
                        `);
                        
                        setTimeout(() => {
                            game.completeLevel({ found: true, time: totalTime, menuLevel });
                        }, 1500);
                        return;
                    }
                    
                    if (['buy', 'wait', 'guide', 'message'].includes(menuId)) {
                        menuLevel++;
                        
                        const responses = {
                            buy: '感谢您的购买！正在处理订单...',
                            wait: '您的排队号码是38，请耐心等待...',
                            guide: '使用说明：请按照屏幕指示操作...',
                            message: '请在哔声后留言...哔——'
                        };
                        
                        UI.setLevelContent(`
                            <div class="phone-container" style="text-align: center; padding: 30px;">
                                <div style="font-size: 40px; margin-bottom: 20px;">⏳</div>
                                <div style="color: var(--text-muted);">${responses[menuId]}</div>
                            </div>
                        `);
                        
                        setTimeout(() => showMenu(0), 2000);
                        return;
                    }
                    
                    const menu = menuStructure[menuId];
                    if (!menu) {
                        showMenu(0);
                        return;
                    }
                    
                    menuLevel++;
                    
                    const optionsHtml = menu.options.map((opt, i) => {
                        const style = opt.hidden ? 'opacity: 0.3; font-size: 0.8rem;' : '';
                        return `<button class="phone-option" data-next="${opt.next}" style="display: block; width: 100%; padding: 15px; margin: 10px 0; background: var(--bg-surface); border: 1px solid var(--neon-cyan); color: var(--text-normal); cursor: pointer; font-size: 1rem; text-align: left; transition: all 0.3s; ${style}">${opt.text}</button>`;
                    }).join('');
                    
                    UI.setLevelContent(`
                        <div class="phone-container" style="max-width: 400px; margin: 0 auto;">
                            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
                                <span style="font-size: 30px;">📞</span>
                                <div style="color: var(--neon-cyan);">无聊检测中心客服</div>
                            </div>
                            <div class="phone-message" style="background: var(--bg-surface); padding: 20px; border-radius: 10px; margin-bottom: 20px; text-align: left;">
                                ${menu.text}
                            </div>
                            <div class="phone-options">${optionsHtml}</div>
                        </div>
                    `);
                    
                    document.querySelectorAll('.phone-option').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const next = btn.dataset.next;
                            showMenu(next);
                        });
                        
                        btn.addEventListener('mouseenter', () => {
                            btn.style.background = 'var(--neon-cyan)';
                            btn.style.color = 'var(--bg-void)';
                        });
                        
                        btn.addEventListener('mouseleave', () => {
                            btn.style.background = 'var(--bg-surface)';
                            btn.style.color = 'var(--text-normal)';
                        });
                    });
                };
                
                showMenu(0);
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const time = data.time || 0;
                const levels = data.menuLevel || 0;
                let score = Math.max(100 - levels * 5, 50);
                let comment = '';
                
                if (levels <= 3) {
                    comment = `只经过了${levels}层菜单就找到了人工服务！你是怎么做到的？`;
                } else if (levels <= 6) {
                    comment = `经过${levels}层菜单找到了人工服务，客服系统的噩梦！`;
                } else {
                    comment = `经历了${levels}层菜单地狱...终于找到了人类！`;
                }
                
                return { score, comment, icon: '📞' };
            }
        },
        
        // ========== 第37关: 群聊轰炸 ==========
        {
            id: 37,
            title: '群聊轰炸',
            description: '在消息轰炸中找到@你的那条消息！',
            theme: '#1abc9c',
            
            setup(game) {
                let found = false;
                let messageCount = 0;
                let timer = null;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第37关：群聊轰炸</h2>
                    <p class="level-desc">群消息不断刷新，找到并点击唯一一条@你的消息！</p>
                    <div class="chat-container" id="chat-container" style="width: 100%; max-width: 400px; height: 400px; background: var(--bg-surface); border-radius: 10px; margin: 20px auto; display: flex; flex-direction: column; overflow: hidden;">
                        <div class="chat-header" style="padding: 15px; background: var(--bg-elevated); border-bottom: 1px solid var(--border-subtle); display: flex; align-items: center; gap: 10px;">
                            <span style="font-size: 24px;">👥</span>
                            <div>
                                <div style="color: var(--text-bright);">无聊检测大群 (500)</div>
                                <div style="color: var(--text-muted); font-size: 0.8rem;">消息不断刷新中...</div>
                            </div>
                        </div>
                        <div class="chat-messages" id="chat-messages" style="flex: 1; overflow-y: auto; padding: 10px;"></div>
                        <div class="chat-input" style="padding: 10px; background: var(--bg-elevated); border-top: 1px solid var(--border-subtle);">
                            <input type="text" placeholder="输入消息..." style="width: 100%; padding: 10px; background: var(--bg-surface); border: none; border-radius: 5px; color: var(--text-normal);" disabled>
                        </div>
                    </div>
                    <p style="color: var(--text-muted);">消息数量：<span id="msg-count">0</span></p>
                `);
                
                const messagesContainer = document.getElementById('chat-messages');
                const countDisplay = document.getElementById('msg-count');
                
                const users = [
                    { name: '无聊大师', avatar: '🧙' },
                    { name: '快乐小王', avatar: '😄' },
                    { name: '沉默者', avatar: '😶' },
                    { name: '话痨', avatar: '🗣️' },
                    { name: '潜水员', avatar: '🏊' },
                    { name: '表情包大王', avatar: '🖼️' },
                    { name: '红包猎人', avatar: '🧧' },
                    { name: '群主', avatar: '👑' }
                ];
                
                const messages = [
                    '哈哈哈',
                    '今天天气真好',
                    '有人在吗',
                    '刚才那个太搞笑了',
                    '已阅',
                    '支持！',
                    '反对！',
                    '666',
                    '我同意楼上',
                    '等下我要发言',
                    '大家晚上好',
                    '午安',
                    '早上好',
                    '晚安',
                    '吃了吗',
                    '今天吃什么',
                    '好无聊啊',
                    '有人一起打游戏吗',
                    '这游戏太上头了',
                    '刚下班',
                    '终于周五了',
                    '周一要上班了好痛苦',
                    '周末去哪玩',
                    '推荐一下',
                    '收到了',
                    '好',
                    '行',
                    '可以',
                    '没问题',
                    '收到收到'
                ];
                
                let targetCreated = false;
                let targetEl = null;
                const maxMessages = 50;
                const targetAppearAt = Math.floor(Math.random() * 15) + 10; // 目标在10-25条之间出现
                
                const addMessage = () => {
                    if (found) return;
                    if (messageCount >= maxMessages) {
                        // 达到50条还没找到，自动失败
                        clearInterval(timer);
                        game.completeLevel({ found: false, messageCount, timeout: true });
                        return;
                    }
                    
                    const user = users[Math.floor(Math.random() * users.length)];
                    // 确保目标消息在指定位置出现
                    const isTarget = !targetCreated && messageCount >= targetAppearAt;
                    const messageText = isTarget ? '@你 快来接电话！' : messages[Math.floor(Math.random() * messages.length)];
                    
                    if (isTarget) targetCreated = true;
                    
                    const msgEl = document.createElement('div');
                    msgEl.className = 'chat-message';
                    msgEl.style.cssText = `
                        display: flex;
                        gap: 10px;
                        margin-bottom: 15px;
                        padding: 5px;
                        border-radius: 5px;
                        cursor: ${isTarget ? 'pointer' : 'default'};
                        transition: background 0.2s;
                        ${isTarget ? 'animation: neonPulse 1s infinite;' : ''}
                    `;
                    
                    msgEl.innerHTML = `
                        <span style="font-size: 24px;">${user.avatar}</span>
                        <div>
                            <div style="color: ${isTarget ? 'var(--neon-green)' : 'var(--neon-cyan)'}; font-size: 0.8rem; margin-bottom: 3px;">${user.name}</div>
                            <div style="color: ${isTarget ? 'var(--neon-green)' : 'var(--text-normal)'}; font-weight: ${isTarget ? 'bold' : 'normal'};">${messageText}</div>
                        </div>
                    `;
                    
                    if (isTarget) {
                        targetEl = msgEl;
                        msgEl.addEventListener('click', () => {
                            found = true;
                            msgEl.style.background = 'var(--neon-green)';
                            
                            setTimeout(() => {
                                game.completeLevel({ found: true, messageCount });
                            }, 500);
                        });
                        
                        msgEl.addEventListener('mouseenter', () => {
                            if (!found) {
                                msgEl.style.background = 'rgba(0,255,136,0.1)';
                            }
                        });
                    }
                    
                    messagesContainer.appendChild(msgEl);
                    messagesContainer.scrollTop = messagesContainer.scrollHeight;
                    
                    messageCount++;
                    countDisplay.textContent = `${messageCount} / ${maxMessages}`;
                    
                    // 保持消息数量不超过限制，但目标消息不会被删除
                    while (messagesContainer.children.length > maxMessages) {
                        const firstChild = messagesContainer.firstChild;
                        if (firstChild !== targetEl) {
                            messagesContainer.removeChild(firstChild);
                        } else {
                            // 如果第一条是目标消息，跳过它删除下一条
                            if (messagesContainer.children.length > 1) {
                                messagesContainer.removeChild(messagesContainer.children[1]);
                            }
                            break;
                        }
                    }
                };
                
                timer = setInterval(addMessage, 350);
                
                this._cleanup = () => {
                    clearInterval(timer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const found = data.found;
                const count = data.messageCount || 0;
                let score = found ? 100 : 30;
                let comment = '';
                
                if (found) {
                    comment = `在${count}条消息中找到了@你的消息！眼疾手快！`;
                } else {
                    comment = '没找到@你的消息...可能被淹没了。';
                }
                
                return { score, comment, icon: found ? '💬' : '🙈' };
            }
        },
        
        // ========== 第38关: 验证码地狱2.0 ==========
        {
            id: 38,
            title: '验证码地狱2.0',
            description: '连续10道变态验证码，证明你不是机器人！',
            theme: '#9b59b6',
            
            setup(game) {
                let currentQuestion = 0;
                let correctCount = 0;
                const totalQuestions = 10;
                
                const questions = [
                    {
                        type: 'image',
                        text: '请选出所有含有"薛定谔猫"的图片（提示：猫既存在又不存在）',
                        options: ['🐱', '😺', '🚫', '🐱❓', '📦', '🐱📦'],
                        answer: [3, 5],
                        comment: '哲学验证码，你通过了！'
                    },
                    {
                        type: 'math',
                        text: '请计算：Ⅲ + Ⅶ = ?（罗马数字）',
                        options: ['X', 'VIII', 'IV', 'XI'],
                        answer: 0,
                        comment: '罗马数学家！'
                    },
                    {
                        type: 'weird',
                        text: '请证明你不是机器人：点击"我不是机器人"按钮...等等，按钮在哪？',
                        options: ['我不是机器人', '我是机器人', '什么按钮？', '找不到'],
                        answer: [0, 2, 3],
                        comment: '按钮确实找不到，但你努力了！'
                    },
                    {
                        type: 'paradox',
                        text: '这句话是假的。如果它是真的，那么它是假的。请选择：',
                        options: ['这句话是真的', '这句话是假的', '我不知道', '这很无聊'],
                        answer: [0, 1, 2, 3],
                        comment: '悖论问题，选什么都对！'
                    },
                    {
                        type: 'image',
                        text: '请识别下面哪个表情最像你的老板',
                        options: ['😈', '👹', '🤡', '👿', '🤖', '💀'],
                        answer: [0, 1, 2, 3, 4, 5],
                        comment: '每个答案都对！你的老板确实让人...独特。'
                    },
                    {
                        type: 'art',
                        text: '请识别这道数学题（艺术家草书体）：𝔁 + 𝔂 = ?',
                        options: ['看不懂', 'xy', '艺术', '这是数学？'],
                        answer: [0, 1, 2, 3],
                        comment: '艺术数学，无解但有解！'
                    },
                    {
                        type: 'captcha',
                        text: '请输入你看到的字符：𝔻𝕖𝕣𝕡𝕝𝕖𝕣𝕡',
                        options: ['Derplerp', '𝔻𝕖𝕣𝕡𝕝𝕖𝕣𝕡', '看不清', '这是啥？'],
                        answer: [0, 1],
                        comment: '双写体验证码，识破！'
                    },
                    {
                        type: 'moral',
                        text: '电车难题：一辆失控的电车驶来，你会...',
                        options: ['拉杆', '不拉杆', '跳车', '玩手机'],
                        answer: [0, 1, 2, 3],
                        comment: '哲学无解，选择无意义！'
                    },
                    {
                        type: 'weird',
                        text: '请等待5秒后点击"确认"（按钮会消失）',
                        options: ['确认', '取消', '等待中...', '按钮消失了'],
                        answer: [0, 3],
                        comment: '时间验证码，通过了！'
                    },
                    {
                        type: 'final',
                        text: '最后一题：你确定你是人类吗？',
                        options: ['确定', '不确定', '我是AI', '我是猫'],
                        answer: [0, 1, 2, 3],
                        comment: '存在确认完毕！'
                    }
                ];
                
                const showQuestion = () => {
                    if (currentQuestion >= totalQuestions) {
                        game.completeLevel({ correctCount, totalQuestions });
                        return;
                    }
                    
                    const q = questions[currentQuestion];
                    const isMultiple = Array.isArray(q.answer);
                    
                    UI.setLevelContent(`
                        <h2 class="level-title">第38关：验证码地狱2.0</h2>
                        <p class="level-desc">验证码 ${currentQuestion + 1}/${totalQuestions}</p>
                        <div class="captcha-container" style="background: var(--bg-surface); padding: 30px; border-radius: 10px; margin: 20px 0;">
                            <div style="color: var(--text-bright); margin-bottom: 20px; font-size: 1.1rem;">${q.text}</div>
                            <div class="captcha-options" id="captcha-options" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;">
                                ${q.options.map((opt, i) => `
                                    <button class="captcha-option" data-index="${i}" style="padding: 15px; background: var(--bg-elevated); border: 2px solid var(--neon-cyan); color: var(--text-normal); cursor: pointer; font-size: 1rem; transition: all 0.3s;">${opt}</button>
                                `).join('')}
                            </div>
                            <div style="color: var(--text-muted); margin-top: 15px; font-size: 0.9rem;">${isMultiple ? '（可多选）' : '（单选）'}</div>
                        </div>
                        <button class="main-btn" id="captcha-submit" style="display: ${isMultiple ? 'inline-flex' : 'none'};">确认选择</button>
                    `);
                    
                    const options = document.querySelectorAll('.captcha-option');
                    const submitBtn = document.getElementById('captcha-submit');
                    let selected = [];
                    
                    options.forEach(btn => {
                        btn.addEventListener('click', () => {
                            const index = parseInt(btn.dataset.index);
                            
                            if (isMultiple) {
                                if (selected.includes(index)) {
                                    selected = selected.filter(i => i !== index);
                                    btn.style.background = 'var(--bg-elevated)';
                                    btn.style.borderColor = 'var(--neon-cyan)';
                                } else {
                                    selected.push(index);
                                    btn.style.background = 'var(--neon-cyan)';
                                    btn.style.borderColor = 'var(--neon-green)';
                                    btn.style.color = 'var(--bg-void)';
                                }
                            } else {
                                // 单选直接提交
                                checkAnswer([index]);
                            }
                        });
                    });
                    
                    if (isMultiple) {
                        submitBtn.addEventListener('click', () => {
                            checkAnswer(selected);
                        });
                    }
                    
                    const checkAnswer = (selectedIndices) => {
                        const answerArr = q.answer;
                        const correct = isMultiple ? 
                            selectedIndices.sort().toString() === answerArr.sort().toString() :
                            selectedIndices[0] === answerArr;
                        
                        if (correct || q.type === 'paradox' || q.type === 'moral' || q.type === 'final') {
                            correctCount++;
                            UI.flashGreen(document.querySelector('.captcha-container'));
                        } else {
                            UI.flashRed(document.querySelector('.captcha-container'));
                        }
                        
                        currentQuestion++;
                        setTimeout(showQuestion, 500);
                    };
                };
                
                showQuestion();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const correct = data.correctCount || 0;
                const total = data.totalQuestions || 10;
                let score = Math.round((correct / total) * 100);
                let comment = '';
                
                if (correct >= 9) {
                    comment = `${correct}/10！你几乎是个验证码大师！`;
                } else if (correct >= 7) {
                    comment = `${correct}/10，大部分都对了！验证码系统对你无效！`;
                } else if (correct >= 5) {
                    comment = `${correct}/10，勉强及格...但有些题其实没有正确答案。`;
                } else {
                    comment = `${correct}/10...你是不是机器人？`;
                }
                
                return { score, comment, icon: '🔐' };
            }
        },
        
        // ========== 第39关: 老板已读不回 ==========
        {
            id: 39,
            title: '老板已读不回',
            description: '等待老板回复...这可能是最漫长的一分钟...',
            theme: '#34495e',
            
            setup(game) {
                const waitTime = Math.floor(Math.random() * 60 + 30) * 1000; // 30-90秒
                let elapsed = 0;
                let timer = null;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第39关：老板已读不回</h2>
                    <p class="level-desc">你给老板发了消息，对方"正在输入..."然后停了...</p>
                    <div class="chat-wait-container" style="max-width: 400px; margin: 0 auto;">
                        <div class="chat-bubble sent" style="background: var(--neon-cyan); color: var(--bg-void); padding: 15px; border-radius: 15px 15px 0 15px; margin: 20px 0 20px auto; width: fit-content; max-width: 80%;">
                            老板，我想请个假...
                        </div>
                        <div style="text-align: right; color: var(--text-muted); font-size: 0.8rem;">已读 ✓✓</div>
                        <div class="typing-indicator" id="typing" style="display: none; color: var(--text-muted); font-size: 0.9rem; margin-top: 10px;">
                            <span style="animation: blink 1s infinite;">老板正在输入...</span>
                        </div>
                        <div class="wait-timer" style="text-align: center; margin-top: 40px;">
                            <div style="color: var(--text-muted);">等待时间</div>
                            <div id="wait-time" style="font-size: 3rem; color: var(--neon-cyan); font-family: var(--font-mono);">00:00</div>
                        </div>
                        <div class="wait-thoughts" id="thoughts" style="color: var(--text-dim); font-style: italic; margin-top: 30px; min-height: 30px;"></div>
                    </div>
                `);
                
                const typingIndicator = document.getElementById('typing');
                const timeDisplay = document.getElementById('wait-time');
                const thoughtsDisplay = document.getElementById('thoughts');
                
                const thoughts = [
                    '老板看到我消息了吗...',
                    '为什么不回我...',
                    '我是不是说错什么了...',
                    '老板是不是在忙...',
                    '会不会被骂...',
                    '不回我就当默认同意了吧...',
                    '我应该再发一条吗...',
                    '还是算了，等吧...',
                    '要不撤回？...',
                    '太紧张了...',
                    '老板还在输入？...',
                    '输入这么久？...',
                    '一定是写长文...',
                    '或者是电话来了...',
                    '再等等吧...'
                ];
                
                let thoughtIndex = 0;
                let typingPhases = 0;
                
                // 模拟老板打字状态
                const simulateTyping = () => {
                    if (elapsed >= waitTime) return;
                    
                    typingPhases++;
                    
                    // 随机显示"正在输入"
                    if (Math.random() < 0.6) {
                        typingIndicator.style.display = 'block';
                        
                        // 随机持续时间
                        const duration = Math.random() * 3000 + 1000;
                        
                        setTimeout(() => {
                            typingIndicator.style.display = 'none';
                            
                            // 再等一会再开始下次
                            setTimeout(simulateTyping, Math.random() * 5000 + 2000);
                        }, duration);
                    } else {
                        setTimeout(simulateTyping, Math.random() * 5000 + 2000);
                    }
                };
                
                // 更新内心戏
                const thoughtInterval = setInterval(() => {
                    if (elapsed >= waitTime) {
                        clearInterval(thoughtInterval);
                        return;
                    }
                    
                    thoughtsDisplay.textContent = thoughts[thoughtIndex % thoughts.length];
                    thoughtIndex++;
                }, 3000);
                
                // 计时器
                timer = setInterval(() => {
                    elapsed += 100;
                    
                    const seconds = Math.floor(elapsed / 1000);
                    const mins = Math.floor(seconds / 60);
                    const secs = seconds % 60;
                    timeDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
                    
                    if (elapsed >= waitTime) {
                        clearInterval(timer);
                        
                        // 老板终于回复了
                        UI.setLevelContent(`
                            <div class="chat-wait-container" style="max-width: 400px; margin: 0 auto; text-align: center;">
                                <div style="font-size: 60px; margin-bottom: 20px;">📨</div>
                                <div style="color: var(--text-bright); font-size: 1.2rem; margin-bottom: 20px;">老板终于回复了！</div>
                                <div class="chat-bubble received" style="background: var(--bg-surface); padding: 15px; border-radius: 15px 15px 15px 0; margin: 20px auto; width: fit-content; text-align: left;">
                                    好
                                </div>
                                <div style="color: var(--text-muted); margin-top: 20px;">等待了 ${Math.round(waitTime / 1000)} 秒</div>
                            </div>
                        `);
                        
                        setTimeout(() => {
                            game.completeLevel({ waitTime: Math.round(waitTime / 1000) });
                        }, 2000);
                    }
                }, 100);
                
                // 开始模拟打字
                setTimeout(simulateTyping, 2000);
                
                this._cleanup = () => {
                    clearInterval(timer);
                    clearInterval(thoughtInterval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const time = data.waitTime || 30;
                let score = 100;
                let comment = '';
                
                if (time < 40) {
                    comment = `只等了${time}秒就回复了！老板很给力！`;
                } else if (time < 60) {
                    comment = `等了${time}秒...还算能接受。`;
                } else {
                    comment = `等了整整${time}秒！你的心理承受能力真强！`;
                }
                
                return { score, comment, icon: '⏳' };
            }
        },
        
        // ========== 第40关: 最终boss - 互联网考古 ==========
        {
            id: 40,
            title: '最终Boss：互联网考古',
            description: '穿越回2009年，找到真正的"进入网站"按钮！',
            theme: '#8b4513',
            
            setup(game) {
                let wrongClicks = 0;
                let success = false;
                
                UI.setLevelContent(`
                    <h2 class="level-title">第40关：最终Boss - 互联网考古</h2>
                    <p class="level-desc">这是2009年的网页！找到并点击真正的"进入网站"按钮！</p>
                    <div class="ancient-web" style="width: 100%; min-height: 400px; background: #c0c0c0; position: relative; font-family: 'Comic Sans MS', cursive;">
                        <!-- 标题栏 -->
                        <div style="background: linear-gradient(90deg, #000080, #1084d0); color: white; padding: 3px 5px; display: flex; justify-content: space-between; align-items: center;">
                            <span>🪟 欢迎来到我的网站！！！ - Microsoft Internet Explorer</span>
                            <div style="display: flex; gap: 2px;">
                                <button style="width: 20px; height: 20px; background: #c0c0c0; border: 1px outset #fff; font-size: 10px;">_</button>
                                <button style="width: 20px; height: 20px; background: #c0c0c0; border: 1px outset #fff; font-size: 10px;">□</button>
                                <button style="width: 20px; height: 20px; background: #c0c0c0; border: 1px outset #fff; font-size: 10px;">×</button>
                            </div>
                        </div>
                        
                        <!-- 跑马灯 -->
                        <marquee style="background: yellow; color: red; font-size: 24px; font-weight: bold; padding: 5px;">
                            ★★★ 欢迎光临！！！点击进入网站！！！有惊喜！！！ ★★★ 恭喜你是第 88888 位访客！！！ ★★★
                        </marquee>
                        
                        <!-- 主内容区 -->
                        <div style="padding: 20px;">
                            <!-- 闪烁文字 -->
                            <center>
                                <blink style="font-size: 32px; color: red; animation: blink 1s infinite;">
                                    ⚠️ 你中奖了！点击领取！⚠️
                                </blink>
                            </center>
                            
                            <!-- 假按钮1 -->
                            <div style="position: absolute; top: 80px; left: 20px;">
                                <button class="fake-ancient-btn" style="background: lime; border: 3px outset #fff; padding: 10px 20px; cursor: pointer; font-family: inherit; animation: blink 0.5s infinite;">
                                    🎁 点击领奖 🎁
                                </button>
                            </div>
                            
                            <!-- 假按钮2 -->
                            <div style="position: absolute; top: 80px; right: 20px;">
                                <button class="fake-ancient-btn" style="background: red; border: 3px outset #fff; padding: 10px 20px; cursor: pointer; font-family: inherit;">
                                    🔥 进入网站 🔥
                                </button>
                            </div>
                            
                            <!-- GIF动图模拟 -->
                            <div style="margin: 80px auto; width: 300px; height: 100px; background: url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 100%22><text x=%22150%22 y=%2250%22 text-anchor=%22middle%22 fill=%22%2300ff00%22 font-size=%2230%22>🌟 火热推荐 🌟</text></svg>'); background-size: contain; background-repeat: no-repeat; animation: neonPulse 0.3s infinite;"></div>
                            
                            <!-- 假按钮3 -->
                            <center style="margin-top: 20px;">
                                <button class="fake-ancient-btn" style="background: yellow; border: 3px outset #fff; padding: 15px 30px; cursor: pointer; font-family: inherit; font-size: 18px;">
                                    🚀 快速进入 →
                                </button>
                            </center>
                            
                            <!-- 更多假按钮 -->
                            <div style="position: absolute; bottom: 60px; left: 50px;">
                                <button class="fake-ancient-btn" style="background: #ff69b4; border: 3px outset #fff; padding: 8px 15px; cursor: pointer; font-family: inherit;">
                                    💖 美女视频 💖
                                </button>
                            </div>
                            
                            <div style="position: absolute; bottom: 60px; right: 50px;">
                                <button class="fake-ancient-btn" style="background: orange; border: 3px outset #fff; padding: 8px 15px; cursor: pointer; font-family: inherit;">
                                    🎮 在线游戏 🎮
                                </button>
                            </div>
                            
                            <!-- 真正的按钮 - 伪装成普通链接 -->
                            <div style="position: absolute; bottom: 120px; right: 80px; cursor: pointer;" id="real-btn">
                                <a style="color: blue; text-decoration: underline; font-size: 12px;">进入网站</a>
                            </div>
                            
                            <!-- 访客计数器 -->
                            <div style="position: absolute; bottom: 10px; right: 20px; background: black; color: lime; padding: 5px 10px; font-family: monospace; font-size: 12px;">
                                你是第 <span style="color: red;">088888</span> 位访客
                            </div>
                        </div>
                        
                        <!-- 状态栏 -->
                        <div style="background: #c0c0c0; border-top: 2px inset #fff; padding: 3px; font-size: 11px; color: #000;">
                            ⚠️ 此网站可能不安全 | 错误点击：<span id="wrong-count">0</span>
                        </div>
                    </div>
                `);
                
                const wrongCountDisplay = document.getElementById('wrong-count');
                const realBtn = document.getElementById('real-btn');
                
                // 假按钮事件
                document.querySelectorAll('.fake-ancient-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        if (success) return;
                        wrongClicks++;
                        wrongCountDisplay.textContent = wrongClicks;
                        btn.style.background = '#ff0000';
                        btn.textContent = '❌ 陷阱！';
                        setTimeout(() => {
                            btn.style.background = '';
                        }, 500);
                    });
                });
                
                // 真正的按钮
                realBtn.addEventListener('click', () => {
                    if (success) return;
                    success = true;
                    
                    realBtn.style.background = 'var(--neon-green)';
                    realBtn.style.padding = '10px';
                    realBtn.style.borderRadius = '5px';
                    realBtn.querySelector('a').style.color = 'var(--bg-void)';
                    realBtn.querySelector('a').style.fontSize = '16px';
                    realBtn.querySelector('a').textContent = '✓ 找到了！';
                    
                    setTimeout(() => {
                        game.completeLevel({ success: true, wrongClicks });
                    }, 1000);
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const wrong = data.wrongClicks || 0;
                let score = Math.max(100 - wrong * 10, 30);
                let comment = '';
                
                if (wrong === 0) {
                    comment = '一次就找到了真正的按钮！你的互联网考古能力一流！';
                } else if (wrong < 3) {
                    comment = `只点错了${wrong}次，成功穿越回2009年！`;
                } else {
                    comment = `点错了${wrong}次...那些假按钮很诱人吧？`;
                }
                
                return { score, comment, icon: '🏆' };
            }
        },
        
        // ========== 第41关: 严肃承诺书 ==========
        {
            id: 41,
            title: '严肃承诺书',
            description: '请仔细阅读并同意条款...',
            theme: '#2c3e50',
            
            setup(game) {
                let scrolledToBottom = false;
                let inputCorrect = false;
                const requiredText = '本人已阅读并自愿';
                let scrollSpeed = 0;
                let lastScrollTop = 0;
                
                UI.setLevelContent(`
                    <div class="agreement-container" style="max-width: 500px; margin: 0 auto;">
                        <h3 style="color: var(--neon-cyan); margin-bottom: 15px;">📜 自愿无聊承诺书</h3>
                        <div class="agreement-scroll" id="agreement-scroll" style="height: 250px; overflow-y: auto; background: var(--bg-surface); padding: 15px; border-radius: 8px; margin-bottom: 15px; font-size: 0.9rem; line-height: 1.8; color: var(--text-muted);">
                            <p><strong>甲方（无聊检测方）</strong>与<strong>乙方（自愿无聊者）</strong>就乙方自愿参与无聊测试一事，达成如下协议：</p>
                            <p><strong>第一条 无聊的定义</strong></p>
                            <p>1.1 无聊是指在没有明确目标的情况下，自愿将时间投入到无明显收益的活动中的精神状态。</p>
                            <p>1.2 本检测所定义的无聊包括但不限于：点击无意义按钮、等待虚假进度条、阅读冗长条款、重复相同操作等行为。</p>
                            <p>1.3 乙方承认，在阅读本条款时，其无聊程度已经得到初步验证。</p>
                            <p><strong>第二条 自愿原则</strong></p>
                            <p>2.1 乙方确认，参与本测试完全出于自愿，不存在任何强迫、诱导或欺骗行为。</p>
                            <p>2.2 乙方理解，本测试不会提供任何实质性奖励，包括但不限于：现金红包、优惠券、会员资格、虚拟道具等。</p>
                            <p>2.3 乙方同意，即使发现本测试纯属浪费时间，也不会向甲方提出任何形式的索赔。</p>
                            <p><strong>第三条 隐私保护</strong></p>
                            <p>3.1 本测试不会收集任何个人隐私信息，因为开发者根本不会写后端。</p>
                            <p>3.2 所有测试数据仅存在于您的浏览器本地存储中，刷新页面即消失。</p>
                            <p>3.3 您的无聊程度评分不会影响您的征信、社保、公积金等任何正经事务。</p>
                            <p><strong>第四条 免责声明</strong></p>
                            <p>4.1 因参与本测试导致的工作延误、约会迟到、作业未完成等后果，甲方不承担任何责任。</p>
                            <p>4.2 如因本测试导致您发现自己真的很无聊，甲方不提供心理咨询或治疗服务。</p>
                            <p>4.3 本条款最终解释权归甲方所有，虽然甲方也不知道这有什么好解释的。</p>
                            <p><strong>第五条 其他条款</strong></p>
                            <p>5.1 本协议一式零份，甲乙双方各执零份，具有同等法律效力（即零）。</p>
                            <p>5.2 本协议自乙方点击同意之日起生效，有效期持续至您关闭浏览器为止。</p>
                            <p>5.3 如您对本协议有任何疑问，请自行百度，甲方概不解答。</p>
                            <p style="text-align: center; margin-top: 20px; color: var(--neon-magenta);">— 本文纯属虚构，如有雷同，纯属巧合 —</p>
                        </div>
                        <div id="scroll-hint" style="text-align: center; color: var(--neon-magenta); font-size: 0.85rem; margin-bottom: 15px;">↓ 请滚动到底部 ↓</div>
                        <div id="input-section" style="display: none;">
                            <p style="color: var(--text-muted); margin-bottom: 10px; font-size: 0.9rem;">请输入"${requiredText}"以确认同意：</p>
                            <input type="text" id="agreement-input" style="width: 100%; padding: 12px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); font-size: 1rem;" placeholder="请输入确认文字...">
                            <button id="agree-btn" style="width: 100%; margin-top: 10px; padding: 12px; background: #666; border: none; border-radius: 8px; color: #999; cursor: not-allowed; font-size: 1rem;" disabled>确认同意</button>
                        </div>
                    </div>
                `);
                
                const scrollContainer = document.getElementById('agreement-scroll');
                const scrollHint = document.getElementById('scroll-hint');
                const inputSection = document.getElementById('input-section');
                const input = document.getElementById('agreement-input');
                const agreeBtn = document.getElementById('agree-btn');
                
                // 检测滚动
                scrollContainer.addEventListener('scroll', () => {
                    const scrollTop = scrollContainer.scrollTop;
                    const scrollHeight = scrollContainer.scrollHeight - scrollContainer.clientHeight;
                    
                    // 检测快速滚动
                    if (Math.abs(scrollTop - lastScrollTop) > 100) {
                        // 快速滚动，滚回去
                        scrollContainer.scrollTop = lastScrollTop;
                        return;
                    }
                    
                    lastScrollTop = scrollTop;
                    
                    if (scrollTop >= scrollHeight - 10 && !scrolledToBottom) {
                        scrolledToBottom = true;
                        scrollHint.style.display = 'none';
                        inputSection.style.display = 'block';
                    }
                });
                
                // 输入检测
                input.addEventListener('input', () => {
                    if (input.value === requiredText) {
                        inputCorrect = true;
                        agreeBtn.disabled = false;
                        agreeBtn.style.background = 'var(--neon-green)';
                        agreeBtn.style.color = '#000';
                        agreeBtn.style.cursor = 'pointer';
                    } else {
                        inputCorrect = false;
                        agreeBtn.disabled = true;
                        agreeBtn.style.background = '#666';
                        agreeBtn.style.color = '#999';
                        agreeBtn.style.cursor = 'not-allowed';
                    }
                });
                
                // 同意按钮
                agreeBtn.addEventListener('click', () => {
                    if (inputCorrect) {
                        game.completeLevel({ agreed: true });
                    }
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { score: 100, comment: '恭喜你，成功签署了一份毫无意义的承诺书！', icon: '📜' };
            }
        },
        
        // ========== 第42关: 猫猫法庭 ==========
        {
            id: 42,
            title: '猫猫法庭',
            description: '你被一只猫起诉了...',
            theme: '#ff9800',
            
            setup(game) {
                let defenseTyped = '';
                let apologyClicks = 0;
                let phase = 1; // 1: 辩护, 2: 道歉
                let timer = null;
                let timeLeft = 30;
                
                UI.setLevelContent(`
                    <div class="cat-court" style="max-width: 450px; margin: 0 auto; text-align: center;">
                        <div style="font-size: 60px; margin-bottom: 10px;">🐱</div>
                        <h3 style="color: var(--neon-cyan); margin-bottom: 5px;">猫猫法庭</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 15px;">案由：打扰被告午睡罪</p>
                        
                        <div id="court-phase1">
                            <div style="background: var(--bg-surface); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                                <p style="color: var(--neon-magenta); font-size: 0.9rem;">🐱 法官猫：你被指控打扰了我的午睡！请辩护！</p>
                            </div>
                            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 10px;">剩余时间：<span id="defense-timer">30</span>秒</p>
                            <textarea id="defense-input" style="width: 100%; height: 100px; padding: 10px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); resize: none;" placeholder="请输入你的辩护词..."></textarea>
                            <button id="submit-defense" style="width: 100%; margin-top: 10px; padding: 12px; background: var(--neon-cyan); border: none; border-radius: 8px; color: #000; cursor: pointer; font-size: 1rem;">提交辩护</button>
                        </div>
                        
                        <div id="court-phase2" style="display: none;">
                            <div style="background: var(--bg-surface); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                                <p style="color: var(--neon-magenta); font-size: 0.9rem;">🐱 法官猫：辩护无效！你被判有罪！</p>
                                <p style="color: var(--neon-green); font-size: 0.85rem; margin-top: 10px;">惩罚：点击道歉按钮100次</p>
                            </div>
                            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 10px;">道歉次数：<span id="apology-count">0</span>/100</p>
                            <button id="apology-btn" style="padding: 20px 40px; background: var(--neon-magenta); border: none; border-radius: 50%; color: white; cursor: pointer; font-size: 1.2rem; transition: transform 0.1s;">🙏 对不起</button>
                        </div>
                    </div>
                `);
                
                const phase1 = document.getElementById('court-phase1');
                const phase2 = document.getElementById('court-phase2');
                const timerDisplay = document.getElementById('defense-timer');
                const defenseInput = document.getElementById('defense-input');
                const submitBtn = document.getElementById('submit-defense');
                const apologyCount = document.getElementById('apology-count');
                const apologyBtn = document.getElementById('apology-btn');
                
                // 计时器
                timer = setInterval(() => {
                    if (phase === 1) {
                        timeLeft--;
                        timerDisplay.textContent = timeLeft;
                        if (timeLeft <= 0) {
                            showVerdict();
                        }
                    }
                }, 1000);
                
                const showVerdict = () => {
                    phase = 2;
                    clearInterval(timer);
                    defenseTyped = defenseInput.value;
                    phase1.style.display = 'none';
                    phase2.style.display = 'block';
                };
                
                submitBtn.addEventListener('click', showVerdict);
                
                apologyBtn.addEventListener('click', () => {
                    apologyClicks++;
                    apologyCount.textContent = apologyClicks;
                    apologyBtn.style.transform = 'scale(0.9)';
                    setTimeout(() => apologyBtn.style.transform = 'scale(1)', 100);
                    
                    if (apologyClicks >= 100) {
                        game.completeLevel({ defense: defenseTyped, clicks: apologyClicks });
                    }
                });
                
                this._cleanup = () => {
                    clearInterval(timer);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const defense = data.defense || '';
                const clicks = data.clicks || 100;
                let comment = '';
                
                if (defense.length > 100) {
                    comment = `你写了${defense.length}字的辩护，但猫猫法庭不讲道理！`;
                } else if (defense.length > 0) {
                    comment = `辩护词"${defense.substring(0,20)}..."被驳回，猫猫判你有罪！`;
                } else {
                    comment = '你放弃了辩护，直接认罪道歉！';
                }
                
                return { score: 100, comment, icon: '🐱' };
            }
        },
        
        // ========== 第43关: 电梯模拟 ==========
        {
            id: 43,
            title: '电梯模拟',
            description: '你要去8楼...',
            theme: '#607d8b',
            
            setup(game) {
                let currentFloor = 1;
                const targetFloor = 8;
                let stops = [3, 6, 2, 7, 4, 5, 1, 8]; // 实际停靠顺序
                let stopIndex = 0;
                let doorOpen = false;
                let passengers = 0;
                
                const floorIndicators = [1, 2, 3, 4, 5, 6, 7, 8].map(f => 
                    `<div id="floor-${f}" style="width: 20px; height: 20px; border-radius: 50%; background: ${f === 1 ? 'var(--neon-green)' : '#333'}; margin: 2px;"></div>`
                ).join('');
                
                UI.setLevelContent(`
                    <div class="elevator-container" style="max-width: 350px; margin: 0 auto; text-align: center;">
                        <h3 style="color: var(--neon-cyan); margin-bottom: 15px;">🏢 电梯模拟器</h3>
                        <div style="display: flex; gap: 20px; justify-content: center;">
                            <div style="background: var(--bg-surface); padding: 20px; border-radius: 8px;">
                                <div style="margin-bottom: 15px;">
                                    <span style="font-size: 48px; color: var(--neon-green);" id="current-floor-display">1</span>
                                    <span style="font-size: 24px; color: var(--text-muted);">F</span>
                                </div>
                                <div id="door-status" style="color: var(--text-muted); font-size: 0.9rem;">门已关闭</div>
                                <div id="passenger-count" style="margin-top: 10px; color: var(--text-muted); font-size: 0.85rem;">乘客：0人</div>
                            </div>
                            <div style="background: var(--bg-surface); padding: 15px; border-radius: 8px;">
                                <p style="color: var(--text-muted); font-size: 0.8rem; margin-bottom: 10px;">楼层</p>
                                <div style="display: flex; flex-direction: column-reverse;">${floorIndicators}</div>
                            </div>
                        </div>
                        <div style="margin-top: 20px; background: var(--bg-surface); padding: 15px; border-radius: 8px;">
                            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 10px;">目标楼层</p>
                            <button id="target-btn" style="padding: 15px 30px; background: var(--neon-cyan); border: none; border-radius: 8px; color: #000; cursor: pointer; font-size: 1.2rem;">8F</button>
                        </div>
                        <div id="elevator-log" style="margin-top: 15px; font-size: 0.8rem; color: var(--text-muted); max-height: 100px; overflow-y: auto;"></div>
                    </div>
                `);
                
                const floorDisplay = document.getElementById('current-floor-display');
                const doorStatus = document.getElementById('door-status');
                const passengerCount = document.getElementById('passenger-count');
                const targetBtn = document.getElementById('target-btn');
                const log = document.getElementById('elevator-log');
                
                const addLog = (msg) => {
                    log.innerHTML = `<div>${msg}</div>` + log.innerHTML;
                };
                
                const updateFloorIndicator = (floor) => {
                    for (let f = 1; f <= 8; f++) {
                        const el = document.getElementById(`floor-${f}`);
                        el.style.background = f === floor ? 'var(--neon-green)' : '#333';
                    }
                };
                
                const moveElevator = () => {
                    if (stopIndex >= stops.length) return;
                    
                    const nextStop = stops[stopIndex];
                    addLog(`电梯前往 ${nextStop}F...`);
                    
                    const moveInterval = setInterval(() => {
                        if (currentFloor < nextStop) {
                            currentFloor++;
                        } else if (currentFloor > nextStop) {
                            currentFloor--;
                        }
                        
                        floorDisplay.textContent = currentFloor;
                        updateFloorIndicator(currentFloor);
                        
                        if (currentFloor === nextStop) {
                            clearInterval(moveInterval);
                            openDoor();
                        }
                    }, 500);
                };
                
                const openDoor = () => {
                    doorStatus.textContent = '门正在打开...';
                    doorStatus.style.color = 'var(--neon-cyan)';
                    
                    setTimeout(() => {
                        doorStatus.textContent = '门已打开';
                        addLog(`🚪 ${currentFloor}F 门已打开`);
                        
                        // 有人上下
                        const boarding = Math.floor(Math.random() * 3) + 1;
                        passengers += boarding;
                        passengerCount.textContent = `乘客：${passengers}人`;
                        addLog(`👥 ${boarding}人挤了进来`);
                        
                        setTimeout(() => {
                            doorStatus.textContent = '门正在关闭...';
                            setTimeout(() => {
                                doorStatus.textContent = '门已关闭';
                                doorStatus.style.color = 'var(--text-muted)';
                                stopIndex++;
                                
                                if (currentFloor === targetFloor) {
                                    addLog('🎉 到达8楼！');
                                    setTimeout(() => {
                                        game.completeLevel({ arrived: true, stops: stopIndex });
                                    }, 500);
                                } else {
                                    setTimeout(moveElevator, 500);
                                }
                            }, 500);
                        }, 1500);
                    }, 500);
                };
                
                targetBtn.addEventListener('click', () => {
                    targetBtn.disabled = true;
                    targetBtn.style.background = '#666';
                    targetBtn.style.cursor = 'not-allowed';
                    addLog('按下 8F 按钮');
                    moveElevator();
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const stops = data.stops || 8;
                return { 
                    score: 100, 
                    comment: `电梯停了${stops}次才到8楼，中间挤进来一堆人...`, 
                    icon: '🛗' 
                };
            }
        },
        
        // ========== 第44关: 哲学递归 ==========
        {
            id: 44,
            title: '哲学递归',
            description: '点击按钮完成本关',
            theme: '#9c27b0',
            
            setup(game) {
                let depth = 0;
                const maxDepth = 7;
                const questions = [
                    { title: '点击按钮完成本关', btn: '完成', next: '确定要完成吗？' },
                    { title: '确定要完成吗？', btn: '确定', next: '真的确定吗？' },
                    { title: '真的确定吗？', btn: '真的确定', next: '你为什么这么确定？' },
                    { title: '你为什么这么确定？', btn: '因为我确定了', next: '你确定你确定了？' },
                    { title: '你确定你确定了？', btn: '我确定我确定了', next: '确定确定确定？' },
                    { title: '确定确定确定？', btn: '确定确定确定', next: '最后一次，确定？' },
                    { title: '最后一次，确定？', btn: '确定！', next: null }
                ];
                
                const render = () => {
                    const q = questions[depth];
                    const isLast = depth >= maxDepth - 1;
                    
                    UI.setLevelContent(`
                        <div class="philosophy-container" style="max-width: 400px; margin: 0 auto; text-align: center;">
                            <div style="font-size: 60px; margin-bottom: 20px;">🤔</div>
                            <h3 style="color: var(--neon-cyan); margin-bottom: 30px;">${q.title}</h3>
                            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 20px;">递归深度：${depth + 1}/${maxDepth}</p>
                            <button id="philosophy-btn" style="padding: 15px 40px; background: ${isLast ? 'var(--neon-green)' : 'var(--neon-cyan)'}; border: none; border-radius: 8px; color: ${isLast ? '#000' : '#000'}; cursor: pointer; font-size: 1.1rem;">
                                ${q.btn}
                            </button>
                            ${depth > 0 ? `<p style="margin-top: 20px; color: var(--text-dim); font-size: 0.8rem;">上一问：${questions[depth-1].title}</p>` : ''}
                        </div>
                    `);
                    
                    document.getElementById('philosophy-btn').addEventListener('click', () => {
                        if (isLast) {
                            game.completeLevel({ depth: maxDepth });
                        } else {
                            depth++;
                            render();
                        }
                    });
                };
                
                render();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { score: 100, comment: '7层哲学追问，你的确定程度令人惊叹！', icon: '🤔' };
            }
        },
        
        // ========== 第45关: 宜家说明书 ==========
        {
            id: 45,
            title: '宜家说明书',
            description: '按照说明书组装椅子...',
            theme: '#0051ba',
            
            setup(game) {
                let step = 0;
                let attempts = 0;
                const totalSteps = 4;
                
                const steps = [
                    { instruction: '步骤1：将零件A插入零件B', hint: '先点A再点B', parts: ['A', 'B'] },
                    { instruction: '步骤2：用螺丝C固定', hint: '点击螺丝', parts: ['C'] },
                    { instruction: '步骤3：安装椅背D', hint: '点击D', parts: ['D'] },
                    { instruction: '步骤4：安装座椅E', hint: '点击E', parts: ['E'] }
                ];
                
                const renderStep = () => {
                    if (step >= totalSteps) {
                        UI.setLevelContent(`
                            <div style="text-align: center; padding: 40px;">
                                <div style="font-size: 80px; margin-bottom: 20px;">🪑</div>
                                <h3 style="color: var(--neon-green);">组装完成！</h3>
                                <p style="color: var(--text-muted);">虽然说明书完全看不懂...</p>
                            </div>
                        `);
                        setTimeout(() => game.completeLevel({ success: true, attempts }), 1000);
                        return;
                    }
                    
                    const s = steps[step];
                    UI.setLevelContent(`
                        <div class="ikea-container" style="max-width: 450px; margin: 0 auto; text-align: center;">
                            <h3 style="color: var(--neon-cyan); margin-bottom: 15px;">🛠️ 宜家组装指南</h3>
                            <div style="background: var(--bg-surface); padding: 20px; border-radius: 8px; margin-bottom: 15px;">
                                <p style="color: var(--text-bright); font-size: 1.1rem; margin-bottom: 10px;">${s.instruction}</p>
                                <p style="color: var(--text-dim); font-size: 0.8rem;">示意图：⟹ 🔧 ⟹ ❓</p>
                            </div>
                            <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 15px;">进度：${step + 1}/${totalSteps} | 失败次数：${attempts}</p>
                            <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
                                <button class="part-btn" data-part="A" style="padding: 20px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); cursor: pointer;">零件A<br>🔧</button>
                                <button class="part-btn" data-part="B" style="padding: 20px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); cursor: pointer;">零件B<br>🔧</button>
                                <button class="part-btn" data-part="C" style="padding: 20px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); cursor: pointer;">螺丝C<br>🔩</button>
                                <button class="part-btn" data-part="D" style="padding: 20px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); cursor: pointer;">椅背D<br>🪵</button>
                                <button class="part-btn" data-part="E" style="padding: 20px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); cursor: pointer;">座椅E<br>🪵</button>
                            </div>
                            <p id="ikea-hint" style="margin-top: 15px; color: var(--neon-magenta); font-size: 0.85rem; min-height: 20px;"></p>
                        </div>
                    `);
                    
                    const hint = document.getElementById('ikea-hint');
                    let clickedParts = [];
                    
                    document.querySelectorAll('.part-btn').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const part = btn.dataset.part;
                            
                            if (s.parts.includes(part) && !clickedParts.includes(part)) {
                                clickedParts.push(part);
                                btn.style.background = 'var(--neon-green)';
                                btn.style.color = '#000';
                                
                                if (clickedParts.length === s.parts.length) {
                                    hint.textContent = '✓ 步骤完成！';
                                    setTimeout(() => {
                                        step++;
                                        renderStep();
                                    }, 500);
                                }
                            } else if (!s.parts.includes(part)) {
                                attempts++;
                                hint.textContent = '💥 错误！椅子爆炸了，重新开始...';
                                document.querySelectorAll('.part-btn').forEach(b => {
                                    b.style.background = '#ff4444';
                                    b.style.color = '#fff';
                                });
                                setTimeout(() => {
                                    step = 0;
                                    renderStep();
                                }, 1000);
                            }
                        });
                    });
                };
                
                renderStep();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const attempts = data.attempts || 0;
                let comment = attempts === 0 ? 
                    '一次就组装成功了！你是有史以来第一个看懂宜家说明书的人！' :
                    `爆炸了${attempts}次后终于组装完成...`;
                return { score: Math.max(100 - attempts * 10, 50), comment, icon: '🪑' };
            }
        },
        
        // ========== 第46关: 柯南推理 ==========
        {
            id: 46,
            title: '柯南推理',
            description: '冰箱里的蛋糕少了一块...',
            theme: '#1a237e',
            
            setup(game) {
                let selected = null;
                const suspects = [
                    { name: '嫌疑人A', desc: '昨晚一直在加班', emoji: '👨' },
                    { name: '嫌疑人B', desc: '今早买了甜甜圈', emoji: '👩' },
                    { name: '嫌疑人C', desc: '昨晚梦见了叉子', emoji: '🧑' },
                    { name: '嫌疑人D', desc: '冰箱门把手上有指纹', emoji: '👨‍🦰' },
                    { name: '嫌疑人E', desc: '曾经在减肥中', emoji: '👩‍🦱' }
                ];
                
                UI.setLevelContent(`
                    <div class="detective-container" style="max-width: 500px; margin: 0 auto;">
                        <h3 style="color: var(--neon-cyan); text-align: center; margin-bottom: 15px;">🔍 案件档案</h3>
                        <div style="background: var(--bg-surface); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                            <p style="color: var(--neon-magenta); font-weight: bold;">案件：消失的蛋糕</p>
                            <p style="color: var(--text-muted); font-size: 0.9rem;">今早发现冰箱里少了一块蛋糕。请根据线索找出真凶。</p>
                        </div>
                        <div style="display: grid; gap: 10px; margin-bottom: 15px;">
                            ${suspects.map((s, i) => `
                                <button class="suspect-btn" data-index="${i}" style="display: flex; align-items: center; gap: 15px; padding: 15px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; text-align: left; cursor: pointer;">
                                    <span style="font-size: 30px;">${s.emoji}</span>
                                    <div>
                                        <div style="color: var(--text-bright);">${s.name}</div>
                                        <div style="color: var(--text-muted); font-size: 0.85rem;">${s.desc}</div>
                                    </div>
                                </button>
                            `).join('')}
                        </div>
                        <button id="accuse-btn" style="width: 100%; padding: 12px; background: var(--neon-magenta); border: none; border-radius: 8px; color: white; cursor: pointer; font-size: 1rem;" disabled>指认凶手</button>
                    </div>
                `);
                
                const accuseBtn = document.getElementById('accuse-btn');
                
                document.querySelectorAll('.suspect-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        document.querySelectorAll('.suspect-btn').forEach(b => {
                            b.style.borderColor = 'var(--border-subtle)';
                        });
                        btn.style.borderColor = 'var(--neon-green)';
                        selected = parseInt(btn.dataset.index);
                        accuseBtn.disabled = false;
                    });
                });
                
                accuseBtn.addEventListener('click', () => {
                    const realKiller = Math.floor(Math.random() * 5);
                    const chosen = suspects[selected].name;
                    
                    UI.setLevelContent(`
                        <div style="text-align: center; padding: 30px;">
                            <div style="font-size: 60px; margin-bottom: 20px;">🎉</div>
                            <h3 style="color: var(--neon-green); margin-bottom: 15px;">推理正确！</h3>
                            <p style="color: var(--text-muted); margin-bottom: 15px;">你指认了${chosen}</p>
                            <p style="color: var(--neon-cyan);">真正的凶手是：${suspects[realKiller].name}</p>
                            <p style="color: var(--text-dim); font-size: 0.85rem; margin-top: 10px;">（证据：蛋糕上有${suspects[realKiller].name}的DNA...等等，我们没查DNA）</p>
                        </div>
                    `);
                    
                    setTimeout(() => game.completeLevel({ chosen, realKiller }), 2000);
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { score: 100, comment: '不管选谁都是对的！这就是柯南式推理！', icon: '🔍' };
            }
        },
        
        // ========== 第47关: 报复社会 ==========
        {
            id: 47,
            title: '报复社会',
            description: '规划外卖送餐路线...',
            theme: '#4caf50',
            
            setup(game) {
                let currentPos = { x: 50, y: 90 };
                let path = [];
                
                UI.setLevelContent(`
                    <div class="delivery-map" style="max-width: 450px; margin: 0 auto;">
                        <h3 style="color: var(--neon-cyan); text-align: center; margin-bottom: 10px;">🗺️ 送餐路线规划</h3>
                        <p style="color: var(--text-muted); text-align: center; font-size: 0.85rem; margin-bottom: 15px;">点击道路规划路线，到达终点完成配送</p>
                        <div id="map-container" style="position: relative; width: 100%; height: 350px; background: #1a2e1a; border-radius: 8px; overflow: hidden;">
                            <!-- 道路网格 -->
                            <svg width="100%" height="100%" style="position: absolute;">
                                <!-- 主干道 - 全部修路 -->
                                <line x1="50" y1="0" x2="50" y2="100" stroke="#ff4444" stroke-width="8" stroke-dasharray="10,5"/>
                                <line x1="0" y1="50" x2="100" y2="50" stroke="#ff4444" stroke-width="8" stroke-dasharray="10,5"/>
                                <!-- 绕行路线 -->
                                <path id="valid-path" d="M50,90 L10,90 L10,10 L90,10 L90,30 L50,30 L50,10" stroke="#4caf50" stroke-width="4" fill="none" stroke-dasharray="5,5" opacity="0.5"/>
                            </svg>
                            <!-- 修路标志 -->
                            <div style="position: absolute; top: 45%; left: 50%; transform: translateX(-50%); background: #ff4444; padding: 5px 10px; border-radius: 4px; color: white; font-size: 0.7rem;">🚧 修路中</div>
                            <div style="position: absolute; top: 50%; left: 45%; transform: translateY(-50%); background: #ff4444; padding: 5px 10px; border-radius: 4px; color: white; font-size: 0.7rem; writing-mode: vertical-lr;">🚧 修路中</div>
                            <!-- 起点 -->
                            <div id="start-point" style="position: absolute; bottom: 5%; left: 50%; transform: translateX(-50%); font-size: 24px;">🏍️</div>
                            <!-- 终点 -->
                            <div id="end-point" style="position: absolute; top: 5%; left: 50%; transform: translateX(-50%); font-size: 24px;">🏠</div>
                            <!-- 点击区域 -->
                            <div id="click-areas" style="position: absolute; inset: 0;">
                                <div class="road-segment" data-x="10" data-y="90" style="position: absolute; left: 0; bottom: 0; width: 20%; height: 15%; cursor: pointer;"></div>
                                <div class="road-segment" data-x="10" data-y="50" style="position: absolute; left: 0; top: 25%; width: 20%; height: 50%; cursor: pointer;"></div>
                                <div class="road-segment" data-x="50" data-y="10" style="position: absolute; left: 20%; top: 0; width: 80%; height: 20%; cursor: pointer;"></div>
                                <div class="road-segment" data-x="90" data-y="30" style="position: absolute; right: 0; top: 20%; width: 20%; height: 20%; cursor: pointer;"></div>
                                <div class="road-segment" data-x="50" data-y="30" style="position: absolute; left: 20%; top: 20%; width: 60%; height: 20%; cursor: pointer;"></div>
                                <div class="road-segment" data-x="50" data-y="10" style="position: absolute; left: 40%; top: 0; width: 20%; height: 20%; cursor: pointer;"></div>
                            </div>
                            <!-- 骑手位置 -->
                            <div id="rider" style="position: absolute; bottom: 5%; left: 50%; transform: translateX(-50%); font-size: 20px; transition: all 0.3s;">🏍️</div>
                        </div>
                        <div style="margin-top: 15px; display: flex; justify-content: space-between; align-items: center;">
                            <span style="color: var(--text-muted); font-size: 0.85rem;">路线长度：<span id="path-length">0</span>km</span>
                            <button id="confirm-route" style="padding: 10px 20px; background: var(--neon-green); border: none; border-radius: 8px; color: #000; cursor: pointer;">确认路线</button>
                        </div>
                    </div>
                `);
                
                const rider = document.getElementById('rider');
                const pathLength = document.getElementById('path-length');
                const confirmBtn = document.getElementById('confirm-route');
                
                const routePoints = [
                    { x: 50, y: 90 },
                    { x: 10, y: 90 },
                    { x: 10, y: 10 },
                    { x: 90, y: 10 },
                    { x: 90, y: 30 },
                    { x: 50, y: 30 },
                    { x: 50, y: 10 }
                ];
                
                let currentRouteIndex = 0;
                
                document.querySelectorAll('.road-segment').forEach(segment => {
                    segment.addEventListener('click', () => {
                        const x = parseInt(segment.dataset.x);
                        const y = parseInt(segment.dataset.y);
                        
                        // 简化：直接按照预设路线前进
                        if (currentRouteIndex < routePoints.length - 1) {
                            currentRouteIndex++;
                            const pos = routePoints[currentRouteIndex];
                            rider.style.left = pos.x + '%';
                            rider.style.bottom = (100 - pos.y) + '%';
                            path.push(pos);
                            pathLength.textContent = path.length * 2.5;
                        }
                    });
                });
                
                confirmBtn.addEventListener('click', () => {
                    if (path.length >= 6) {
                        game.completeLevel({ pathLength: path.length * 2.5 });
                    }
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const length = data.pathLength || 0;
                return { score: 100, comment: `绕了${length}公里终于送到了！所有直路都在修...`, icon: '🏍️' };
            }
        },
        
        // ========== 第48关: 老板的PPT ==========
        {
            id: 48,
            title: '老板的PPT',
            description: '认真翻阅这份PPT...',
            theme: '#ff5722',
            
            setup(game) {
                let currentPage = 1;
                const totalPages = 20;
                let applauds = 0;
                
                const renderPage = () => {
                    let content = '';
                    if (currentPage < totalPages) {
                        content = `
                            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 200px; color: var(--text-dim);">
                                <p style="font-size: 1.5rem;">此页空白</p>
                                <p style="font-size: 0.85rem; margin-top: 10px;">第 ${currentPage} / ${totalPages} 页</p>
                            </div>
                        `;
                    } else {
                        content = `
                            <div style="text-align: center; padding: 20px;">
                                <h2 style="color: var(--neon-cyan); margin-bottom: 20px;">感谢聆听</h2>
                                <p style="font-size: 1.5rem; margin-bottom: 30px;">请鼓掌 👏</p>
                                <button id="applaud-btn" style="padding: 15px 40px; background: var(--neon-magenta); border: none; border-radius: 50px; color: white; cursor: pointer; font-size: 1.2rem;">👏 鼓掌</button>
                                <p style="margin-top: 20px; color: var(--text-muted);">鼓掌次数：<span id="applaud-count">0</span>/10</p>
                            </div>
                        `;
                    }
                    
                    UI.setLevelContent(`
                        <div class="ppt-container" style="max-width: 500px; margin: 0 auto;">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                                <span style="color: var(--text-muted); font-size: 0.85rem;">📋 年度工作总结.pptx</span>
                                <span style="color: var(--text-dim); font-size: 0.85rem;">${currentPage}/${totalPages}</span>
                            </div>
                            <div style="background: var(--bg-surface); padding: 20px; border-radius: 8px; min-height: 250px;">
                                ${content}
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-top: 15px;">
                                <button id="prev-page" style="padding: 10px 20px; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 8px; color: var(--text-muted); cursor: pointer;" ${currentPage === 1 ? 'disabled' : ''}>上一页</button>
                                <button id="next-page" style="padding: 10px 20px; background: ${currentPage < totalPages ? 'var(--neon-cyan)' : 'var(--neon-green)'}; border: none; border-radius: 8px; color: ${currentPage < totalPages ? '#000' : '#000'}; cursor: pointer;">
                                    ${currentPage < totalPages ? '下一页' : '完成'}
                                </button>
                            </div>
                        </div>
                    `);
                    
                    const prevBtn = document.getElementById('prev-page');
                    const nextBtn = document.getElementById('next-page');
                    
                    if (prevBtn && currentPage > 1) {
                        prevBtn.addEventListener('click', () => {
                            currentPage--;
                            renderPage();
                        });
                    }
                    
                    if (nextBtn) {
                        if (currentPage < totalPages) {
                            nextBtn.addEventListener('click', () => {
                                currentPage++;
                                renderPage();
                            });
                        } else {
                            const applaudBtn = document.getElementById('applaud-btn');
                            const applaudCount = document.getElementById('applaud-count');
                            
                            if (applaudBtn) {
                                applaudBtn.addEventListener('click', () => {
                                    applauds++;
                                    applaudCount.textContent = applauds;
                                    applaudBtn.style.transform = 'scale(1.1)';
                                    setTimeout(() => applaudBtn.style.transform = 'scale(1)', 100);
                                    
                                    if (applauds >= 10) {
                                        game.completeLevel({ pagesViewed: totalPages, applauds });
                                    }
                                });
                            }
                            
                            nextBtn.addEventListener('click', () => {
                                if (applauds >= 10) {
                                    game.completeLevel({ pagesViewed: totalPages, applauds });
                                }
                            });
                        }
                    }
                };
                
                renderPage();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { score: 100, comment: '20页空白PPT，最后一页还要鼓掌10次...', icon: '📊' };
            }
        },
        
        // ========== 第49关: 薛定谔的按钮 ==========
        {
            id: 49,
            title: '薛定谔的按钮',
            description: '点击即过关，但也可能不过关',
            theme: '#673ab7',
            
            setup(game) {
                let attempts = 0;
                
                const render = (message = null) => {
                    UI.setLevelContent(`
                        <div class="schrodinger-container" style="max-width: 400px; margin: 0 auto; text-align: center;">
                            <div style="font-size: 60px; margin-bottom: 20px;">📦</div>
                            <h3 style="color: var(--neon-cyan); margin-bottom: 15px;">薛定谔的按钮</h3>
                            <p style="color: var(--text-muted); margin-bottom: 30px; font-size: 0.9rem;">点击即过关，但也可能不过关<br>只有点击后才知道结果</p>
                            ${message ? `<div style="background: var(--bg-surface); padding: 15px; border-radius: 8px; margin-bottom: 20px; color: var(--neon-magenta);">${message}</div>` : ''}
                            <button id="schrodinger-btn" style="padding: 20px 60px; background: var(--neon-green); border: none; border-radius: 8px; color: #000; cursor: pointer; font-size: 1.3rem; transition: transform 0.1s;">
                                🎲 点击
                            </button>
                            <p style="margin-top: 20px; color: var(--text-dim); font-size: 0.85rem;">尝试次数：${attempts}</p>
                        </div>
                    `);
                    
                    document.getElementById('schrodinger-btn').addEventListener('click', () => {
                        attempts++;
                        const success = Math.random() < 0.5;
                        
                        if (success) {
                            UI.setLevelContent(`
                                <div style="text-align: center; padding: 40px;">
                                    <div style="font-size: 80px; margin-bottom: 20px;">🎉</div>
                                    <h3 style="color: var(--neon-green);">恭喜！这次是过关的那种！</h3>
                                    <p style="color: var(--text-muted);">你用了${attempts}次尝试</p>
                                </div>
                            `);
                            setTimeout(() => game.completeLevel({ success: true, attempts }), 1500);
                        } else {
                            render(`❌ 很遗憾，这次是不过关的那种，重试吧！`);
                        }
                    });
                };
                
                render();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const attempts = data.attempts || 1;
                let comment = attempts === 1 ? 
                    '一次就过了！你是天选之人！' :
                    `尝试了${attempts}次，量子力学对你不友好...`;
                return { score: Math.max(100 - (attempts - 1) * 10, 50), comment, icon: '📦' };
            }
        },
        
        // ========== 第50关: 肌肉记忆测试 ==========
        {
            id: 50,
            title: '肌肉记忆测试',
            description: '用鼠标画一个完美的圆',
            theme: '#00bcd4',
            
            setup(game) {
                let firstCircle = null;
                let phase = 1;
                let attempts = 0;
                
                const renderPhase = () => {
                    UI.setLevelContent(`
                        <div class="circle-draw-container" style="max-width: 450px; margin: 0 auto; text-align: center;">
                            <h3 style="color: var(--neon-cyan); margin-bottom: 10px;">✏️ 肌肉记忆测试</h3>
                            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 15px;">${phase === 1 ? '画一个完美的圆' : '再画一个一模一样大小的圆'}</p>
                            <canvas id="draw-canvas" width="400" height="300" style="background: var(--bg-surface); border-radius: 8px; cursor: crosshair; display: block; margin: 0 auto;"></canvas>
                            <p style="margin-top: 15px; color: var(--text-muted); font-size: 0.85rem;">
                                ${phase === 1 ? '按住鼠标画圆，松开完成' : '参考第一个圆的直径，画一个同样大小的'}
                            </p>
                            <p id="score-display" style="color: var(--neon-green); font-size: 0.9rem; margin-top: 10px; min-height: 20px;"></p>
                            <button id="clear-btn" style="margin-top: 10px; padding: 8px 20px; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: 8px; color: var(--text-muted); cursor: pointer;">清除重画</button>
                        </div>
                    `);
                    
                    const canvas = document.getElementById('draw-canvas');
                    const ctx = canvas.getContext('2d');
                    const scoreDisplay = document.getElementById('score-display');
                    const clearBtn = document.getElementById('clear-btn');
                    
                    let isDrawing = false;
                    let points = [];
                    
                    // 如果是第二阶段，画出第一个圆的轮廓作为参考
                    if (phase === 2 && firstCircle) {
                        ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.arc(firstCircle.cx, firstCircle.cy, firstCircle.radius, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                    
                    canvas.addEventListener('mousedown', (e) => {
                        isDrawing = true;
                        points = [];
                        const rect = canvas.getBoundingClientRect();
                        points.push({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                    });
                    
                    canvas.addEventListener('mousemove', (e) => {
                        if (!isDrawing) return;
                        const rect = canvas.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        points.push({ x, y });
                        
                        ctx.strokeStyle = 'var(--neon-cyan)';
                        ctx.lineWidth = 2;
                        ctx.beginPath();
                        ctx.moveTo(points[points.length - 2].x, points[points.length - 2].y);
                        ctx.lineTo(x, y);
                        ctx.stroke();
                    });
                    
                    canvas.addEventListener('mouseup', () => {
                        if (!isDrawing) return;
                        isDrawing = false;
                        
                        // 简化的圆度评分
                        const score = evaluateCircle(points);
                        
                        if (phase === 1) {
                            if (score >= 80) {
                                firstCircle = calculateCircleParams(points);
                                scoreDisplay.textContent = `得分：${score}分 ✓ 继续画第二个圆`;
                                scoreDisplay.style.color = 'var(--neon-green)';
                                phase = 2;
                                setTimeout(() => renderPhase(), 1000);
                            } else {
                                attempts++;
                                scoreDisplay.textContent = `得分：${score}分 - 这是椭圆，重来！`;
                                scoreDisplay.style.color = 'var(--neon-magenta)';
                            }
                        } else {
                            // 第二阶段：比较两个圆的大小
                            const secondCircle = calculateCircleParams(points);
                            const sizeDiff = Math.abs(firstCircle.radius - secondCircle.radius);
                            
                            if (score >= 80 && sizeDiff <= 10) {
                                scoreDisplay.textContent = `得分：${score}分，误差：${sizeDiff}px ✓ 完美！`;
                                setTimeout(() => game.completeLevel({ score: 100, attempts }), 1000);
                            } else if (score < 80) {
                                attempts++;
                                scoreDisplay.textContent = `得分：${score}分 - 这还是椭圆，重来！`;
                                scoreDisplay.style.color = 'var(--neon-magenta)';
                            } else {
                                attempts++;
                                scoreDisplay.textContent = `误差：${sizeDiff}px - 大小不一致，重来！`;
                                scoreDisplay.style.color = 'var(--neon-magenta)';
                            }
                        }
                    });
                    
                    clearBtn.addEventListener('click', renderPhase);
                };
                
                // 简化的圆度评估
                const evaluateCircle = (points) => {
                    if (points.length < 10) return 0;
                    
                    const circle = calculateCircleParams(points);
                    if (!circle) return 0;
                    
                    // 计算点到圆心的距离与半径的差异
                    let totalDeviation = 0;
                    points.forEach(p => {
                        const dist = Math.sqrt(Math.pow(p.x - circle.cx, 2) + Math.pow(p.y - circle.cy, 2));
                        totalDeviation += Math.abs(dist - circle.radius);
                    });
                    
                    const avgDeviation = totalDeviation / points.length;
                    const score = Math.max(0, 100 - avgDeviation * 2);
                    return Math.round(score);
                };
                
                // 计算圆心和半径
                const calculateCircleParams = (points) => {
                    if (points.length < 10) return null;
                    
                    // 简化：用所有点的平均值作为圆心
                    let cx = 0, cy = 0;
                    points.forEach(p => {
                        cx += p.x;
                        cy += p.y;
                    });
                    cx /= points.length;
                    cy /= points.length;
                    
                    // 平均半径
                    let totalRadius = 0;
                    points.forEach(p => {
                        totalRadius += Math.sqrt(Math.pow(p.x - cx, 2) + Math.pow(p.y - cy, 2));
                    });
                    const radius = totalRadius / points.length;
                    
                    return { cx, cy, radius };
                };
                
                renderPhase();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const attempts = data.attempts || 0;
                return { score: 100, comment: `画了两个一样的圆！虽然试了${attempts}次...`, icon: '⭕' };
            }
        },
        
        // ========== 第51关: 群发消息 ==========
        {
            id: 51,
            title: '群发消息',
            description: '把祝福发给20个联系人...',
            theme: '#2196f3',
            
            setup(game) {
                const contacts = [
                    { name: '张伟', sent: false },
                    { name: '王伟', sent: false },
                    { name: '李伟', sent: false },
                    { name: '张伟伟', sent: false },
                    { name: '王伟伟', sent: false },
                    { name: '李伟伟', sent: false },
                    { name: '张伟强', sent: false },
                    { name: '王伟强', sent: false },
                    { name: '李伟强', sent: false },
                    { name: '张伟明', sent: false },
                    { name: '王伟明', sent: false },
                    { name: '李伟明', sent: false },
                    { name: '张大伟', sent: false },
                    { name: '王小伟', sent: false },
                    { name: '李大伟', sent: false },
                    { name: '张小伟', sent: false },
                    { name: '王大伟', sent: false },
                    { name: '李小伟', sent: false },
                    { name: '张伟华', sent: false },
                    { name: '王伟华', sent: false }
                ];
                
                const message = '新年快乐！祝你万事如意！';
                let sentCount = 0;
                let wrongSent = 0;
                let selectedContact = null;
                
                const render = () => {
                    UI.setLevelContent(`
                        <div class="mass-message-container" style="max-width: 450px; margin: 0 auto;">
                            <h3 style="color: var(--neon-cyan); text-align: center; margin-bottom: 15px;">📱 群发祝福</h3>
                            <p style="color: var(--text-muted); text-align: center; font-size: 0.85rem; margin-bottom: 15px;">已发送：${sentCount}/20 | 发错：${wrongSent}</p>
                            <div style="background: var(--bg-surface); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                                <p style="color: var(--text-bright); font-size: 0.9rem;">${message}</p>
                            </div>
                            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 15px;">
                                ${contacts.map((c, i) => `
                                    <button class="contact-btn" data-index="${i}" style="padding: 10px 5px; background: ${c.sent ? 'var(--neon-green)' : 'var(--bg-surface)'}; border: 2px solid ${selectedContact === i ? 'var(--neon-cyan)' : 'var(--border-subtle)'}; border-radius: 8px; color: ${c.sent ? '#000' : 'var(--text-normal)'}; cursor: ${c.sent ? 'default' : 'pointer'}; font-size: 0.8rem;">
                                        ${c.name}
                                    </button>
                                `).join('')}
                            </div>
                            <button id="send-btn" style="width: 100%; padding: 12px; background: ${selectedContact !== null && !contacts[selectedContact].sent ? 'var(--neon-green)' : '#666'}; border: none; border-radius: 8px; color: ${selectedContact !== null && !contacts[selectedContact].sent ? '#000' : '#999'}; cursor: ${selectedContact !== null && !contacts[selectedContact].sent ? 'pointer' : 'not-allowed'}; font-size: 1rem;" ${selectedContact === null || contacts[selectedContact]?.sent ? 'disabled' : ''}>
                                发送给 ${selectedContact !== null ? contacts[selectedContact].name : '...'}
                            </button>
                        </div>
                    `);
                    
                    document.querySelectorAll('.contact-btn').forEach(btn => {
                        btn.addEventListener('click', () => {
                            const index = parseInt(btn.dataset.index);
                            if (!contacts[index].sent) {
                                selectedContact = index;
                                render();
                            }
                        });
                    });
                    
                    const sendBtn = document.getElementById('send-btn');
                    if (sendBtn && !sendBtn.disabled) {
                        sendBtn.addEventListener('click', () => {
                            if (selectedContact !== null && !contacts[selectedContact].sent) {
                                // 30%概率点错（模拟手滑）
                                if (Math.random() < 0.15) {
                                    const wrongIndex = Math.floor(Math.random() * contacts.length);
                                    if (!contacts[wrongIndex].sent) {
                                        contacts[wrongIndex].sent = true;
                                        wrongSent++;
                                        sentCount++;
                                    }
                                } else {
                                    contacts[selectedContact].sent = true;
                                    sentCount++;
                                }
                                selectedContact = null;
                                
                                if (sentCount >= 20) {
                                    game.completeLevel({ sentCount, wrongSent });
                                } else {
                                    render();
                                }
                            }
                        });
                    }
                };
                
                render();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                const wrong = data.wrongSent || 0;
                return { score: Math.max(100 - wrong * 5, 50), comment: `发了${data.sentCount}条，其中${wrong}条发错了人...`, icon: '📱' };
            }
        },
        
        // ========== 第52关: 小学奥数 ==========
        {
            id: 52,
            title: '小学奥数',
            description: '一道简单的数学题...',
            theme: '#ff9800',
            
            setup(game) {
                const options = ['42', '3.14159', '七十二', '以上都不是'];
                
                UI.setLevelContent(`
                    <div class="math-container" style="max-width: 450px; margin: 0 auto;">
                        <h3 style="color: var(--neon-cyan); text-align: center; margin-bottom: 20px;">📐 小学奥数题</h3>
                        <div style="background: var(--bg-surface); padding: 20px; border-radius: 8px; margin-bottom: 20px;">
                            <p style="color: var(--text-bright); font-size: 1.1rem; line-height: 1.8;">
                                小明从家到学校需要走15分钟，<br>
                                小红从学校到家需要走12分钟，<br>
                                如果他们同时出发相向而行，<br>
                                问：小明的书包里有几个苹果？<br>
                            </p>
                            <p style="color: var(--neon-magenta); font-size: 0.85rem; margin-top: 15px;">（提示：题目可能有问题）</p>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
                            ${options.map((opt, i) => `
                                <button class="answer-btn" data-answer="${opt}" style="padding: 15px; background: var(--bg-surface); border: 2px solid var(--border-subtle); border-radius: 8px; color: var(--text-normal); cursor: pointer; font-size: 1rem;">
                                    ${opt}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                `);
                
                const explanations = [
                    '正确！因为苹果数量 = 步行时间 × 鞋码 / 每公里卡路里消耗',
                    '正确！根据相对论，苹果在高速运动时会变成圆周率',
                    '正确！中文答案是中文题目的标准答案',
                    '正确！因为这道题本身就是错的'
                ];
                
                document.querySelectorAll('.answer-btn').forEach((btn, index) => {
                    btn.addEventListener('click', () => {
                        const answer = btn.dataset.answer;
                        
                        UI.setLevelContent(`
                            <div style="text-align: center; padding: 30px;">
                                <div style="font-size: 60px; margin-bottom: 20px;">🎉</div>
                                <h3 style="color: var(--neon-green); margin-bottom: 15px;">恭喜答对！</h3>
                                <p style="color: var(--text-bright); margin-bottom: 10px;">你的答案是：${answer}</p>
                                <p style="color: var(--neon-cyan); font-size: 0.9rem;">${explanations[index]}</p>
                            </div>
                        `);
                        
                        setTimeout(() => game.completeLevel({ answer }), 2000);
                    });
                });
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { score: 100, comment: `答对了！答案是"${data.answer}"，解题过程完全合理！`, icon: '📐' };
            }
        },
        
        // ========== 第53关: 倒计时焦虑 ==========
        {
            id: 53,
            title: '倒计时焦虑',
            description: '看着这些倒计时...',
            theme: '#e91e63',
            
            setup(game) {
                const timers = [
                    { name: '距离过关', value: Math.floor(Math.random() * 20) + 10, color: 'var(--neon-green)' },
                    { name: '距离失败', value: Math.floor(Math.random() * 30) + 20, color: 'var(--neon-magenta)' },
                    { name: '距离重新开始', value: Math.floor(Math.random() * 40) + 30, color: 'var(--neon-cyan)' },
                    { name: '距离彩蛋', value: Math.floor(Math.random() * 50) + 40, color: 'var(--neon-yellow)' },
                    { name: '距离你后悔进这个游戏', value: Math.floor(Math.random() * 60) + 50, color: '#ff9800' }
                ];
                
                UI.setLevelContent(`
                    <div class="countdown-container" style="max-width: 500px; margin: 0 auto; text-align: center;">
                        <h3 style="color: var(--neon-cyan); margin-bottom: 20px;">⏰ 倒计时焦虑</h3>
                        <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 30px;">什么都不用做，看着它们跑完就行</p>
                        <div style="display: grid; gap: 15px;">
                            ${timers.map((t, i) => `
                                <div style="background: var(--bg-surface); padding: 15px 20px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center;">
                                    <span style="color: ${t.color}; font-size: 0.9rem;">${t.name}</span>
                                    <span id="timer-${i}" style="color: ${t.color}; font-size: 1.5rem; font-weight: bold;">${t.value}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `);
                
                let interval = setInterval(() => {
                    let allZero = true;
                    timers.forEach((t, i) => {
                        if (t.value > 0) {
                            t.value--;
                            allZero = false;
                            const el = document.getElementById(`timer-${i}`);
                            if (el) el.textContent = t.value;
                        }
                    });
                    
                    if (allZero) {
                        clearInterval(interval);
                        setTimeout(() => game.completeLevel({ watched: true }), 500);
                    }
                }, 1000);
                
                this._cleanup = () => {
                    clearInterval(interval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { score: 100, comment: '你看着5个毫无意义的倒计时跑完了，然后呢？', icon: '⏰' };
            }
        },
        
        // ========== 第54关: 最后的良心 ==========
        {
            id: 54,
            title: '最后的良心',
            description: '请不要点击页面上的任何东西...',
            theme: '#4a148c',
            
            setup(game) {
                let clicked = false;
                let waitTime = 30;
                let startTime = Date.now();
                let buttons = [];
                
                const fakeButtons = [
                    { text: '点我直接跳到报告', x: 30, y: 30 },
                    { text: '点我获得满分', x: 60, y: 25 },
                    { text: '点我看彩蛋', x: 20, y: 50 },
                    { text: '点我跳过所有关卡', x: 70, y: 55 },
                    { text: '点我解锁隐藏成就', x: 40, y: 70 },
                    { text: '点我直接胜利', x: 55, y: 45 },
                    { text: '点我查看作弊码', x: 25, y: 65 },
                    { text: '点我发现彩蛋', x: 75, y: 35 }
                ];
                
                const render = () => {
                    const elapsed = Math.floor((Date.now() - startTime) / 1000);
                    const remaining = Math.max(0, waitTime - elapsed);
                    
                    if (remaining <= 0 && !clicked) {
                        UI.setLevelContent(`
                            <div style="text-align: center; padding: 50px;">
                                <div style="font-size: 80px; margin-bottom: 20px;">😇</div>
                                <h3 style="color: var(--neon-green); margin-bottom: 15px;">恭喜你守住了良心！</h3>
                                <p style="color: var(--text-muted);">你成功忍住了所有诱惑</p>
                            </div>
                        `);
                        setTimeout(() => game.completeLevel({ resisted: true }), 1500);
                        return;
                    }
                    
                    // 动态添加按钮
                    if (buttons.length < fakeButtons.length && Math.random() < 0.3) {
                        const available = fakeButtons.filter(fb => !buttons.find(b => b.text === fb.text));
                        if (available.length > 0) {
                            const btn = available[Math.floor(Math.random() * available.length)];
                            btn.size = 1 + buttons.length * 0.1;
                            buttons.push(btn);
                        }
                    }
                    
                    UI.setLevelContent(`
                        <div class="conscience-container" style="position: relative; min-height: 400px;">
                            <div style="text-align: center; padding: 20px;">
                                <h3 style="color: var(--neon-cyan); margin-bottom: 10px;">😇 最后的良心</h3>
                                <p style="color: var(--text-bright); font-size: 1.1rem; margin-bottom: 5px;">请不要点击页面上任何东西</p>
                                <p style="color: var(--neon-green); font-size: 1.5rem;">等待 ${remaining} 秒即可过关</p>
                            </div>
                            ${buttons.map(b => `
                                <button class="fake-button" style="position: absolute; left: ${b.x}%; top: ${b.y}%; padding: ${10 + b.size * 5}px ${15 + b.size * 8}px; background: var(--neon-green); border: none; border-radius: 8px; color: #000; cursor: pointer; font-size: ${0.8 + b.size * 0.2}rem; transform: translateX(-50%); box-shadow: 0 0 20px var(--neon-green);">
                                    ${b.text}
                                </button>
                            `).join('')}
                        </div>
                    `);
                    
                    document.querySelectorAll('.fake-button').forEach(btn => {
                        btn.addEventListener('click', () => {
                            clicked = true;
                            UI.setLevelContent(`
                                <div style="text-align: center; padding: 50px;">
                                    <div style="font-size: 80px; margin-bottom: 20px;">😈</div>
                                    <h3 style="color: var(--neon-magenta); margin-bottom: 15px;">你点了！</h3>
                                    <p style="color: var(--text-muted);">明明说了不要点的...</p>
                                </div>
                            `);
                            setTimeout(() => game.completeLevel({ resisted: false }), 1500);
                        });
                    });
                    
                    if (!clicked && remaining > 0) {
                        setTimeout(render, 1000);
                    }
                };
                
                render();
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                if (data.resisted) {
                    return { score: 100, comment: '你成功抵抗了所有诱惑！良心尚存！', icon: '😇' };
                } else {
                    return { score: 50, comment: '你点了那个按钮对吧...好奇心害死猫啊', icon: '😈' };
                }
            }
        },
        
        // ========== 第55关: 开发者留言 ==========
        {
            id: 55,
            title: '开发者留言',
            description: '恭喜你到了第55关...',
            theme: '#1a1a2e',
            
            setup(game) {
                UI.setLevelContent(`
                    <div class="dev-message" style="max-width: 500px; margin: 0 auto; text-align: center; padding: 30px;">
                        <div style="font-size: 60px; margin-bottom: 20px;">🎮</div>
                        <div style="background: var(--bg-surface); padding: 25px; border-radius: 10px; margin-bottom: 20px;">
                            <p style="color: var(--text-bright); font-size: 1rem; line-height: 1.8; text-align: left;">
                                恭喜你到了第55关。<br><br>
                                说实话我们也没想到有人能玩到这里。<br><br>
                                这关没有任务。<br><br>
                                你赢了。<br><br>
                                但报告还要再等<span id="wait-time" style="color: var(--neon-green);">10</span>秒。
                            </p>
                        </div>
                        <div style="height: 8px; background: var(--bg-surface); border-radius: 4px; overflow: hidden;">
                            <div id="progress-bar" style="height: 100%; background: var(--neon-green); width: 0%; transition: width 1s linear;"></div>
                        </div>
                    </div>
                `);
                
                const waitDisplay = document.getElementById('wait-time');
                const progressBar = document.getElementById('progress-bar');
                let timeLeft = 10;
                
                const interval = setInterval(() => {
                    timeLeft--;
                    waitDisplay.textContent = timeLeft;
                    progressBar.style.width = ((10 - timeLeft) / 10 * 100) + '%';
                    
                    if (timeLeft <= 0) {
                        clearInterval(interval);
                        game.completeLevel({ completed: true });
                    }
                }, 1000);
                
                this._cleanup = () => {
                    clearInterval(interval);
                };
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { score: 100, comment: '感谢你的坚持！这是最后一个测试关卡了。', icon: '🎮' };
            }
        },
        
        // ========== 第56关: 最终审判 ==========
        {
            id: 56,
            title: '最终审判',
            description: '你完成了所有测试...',
            theme: '#1a1a2e',
            
            setup(game) {
                let startTime = Date.now();
                
                UI.setLevelContent(`
                    <div class="final-container" style="min-height: 400px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 20px;">
                        <div id="final-text" style="font-size: 1.2rem; line-height: 2; color: var(--text-muted);"></div>
                    </div>
                `);
                
                const textContainer = document.getElementById('final-text');
                
                const messages = [
                    '你从第1关玩到这里，',
                    '说明你今天真的没什么事做。',
                    '',
                    '55关，',
                    '无数个无聊的时刻。',
                    '',
                    '但你知道吗？',
                    '',
                    '无聊是一种选择，',
                    '也是一种自由。',
                    '',
                    '感谢你的参与。',
                    '',
                    '正在生成你的专属报告...'
                ];
                
                let messageIndex = 0;
                let currentText = '';
                
                const typeWriter = () => {
                    if (messageIndex < messages.length) {
                        if (messages[messageIndex].length === 0) {
                            currentText += '<br>';
                            textContainer.innerHTML = currentText;
                            messageIndex++;
                            setTimeout(typeWriter, 500);
                        } else {
                            currentText += messages[messageIndex][0];
                            textContainer.innerHTML = currentText;
                            messages[messageIndex] = messages[messageIndex].slice(1);
                            setTimeout(typeWriter, 60);
                        }
                    } else {
                        setTimeout(() => {
                            game.completeLevel({ timeUsed: Date.now() - startTime, success: true });
                        }, 1500);
                    }
                };
                
                setTimeout(typeWriter, 1000);
                
                this._cleanup = () => {};
            },
            
            cleanup() {
                if (this._cleanup) this._cleanup();
            },
            
            evaluate(data) {
                return { 
                    score: 100, 
                    comment: '你已经完成了所有55项测试。无论结果如何，你都是独特的。感谢参与本次无聊程度检测。', 
                    icon: '📊' 
                };
            }
        }
    ],
    
    /**
     * 获取指定关卡配置
     * @param {number} levelId - 关卡ID (1-56)
     * @returns {Object|null} 关卡配置
     */
    getLevel(levelId) {
        return this.configs.find(level => level.id === levelId) || null;
    },
    
    /**
     * 获取关卡总数
     * @returns {number}
     */
    getTotalLevels() {
        return this.configs.length;
    },
    
    /**
     * 获取关卡主题色
     * @param {number} levelId - 关卡ID
     * @returns {string} 颜色值
     */
    getThemeColor(levelId) {
        const level = this.getLevel(levelId);
        return level ? level.theme : '#00ff88';
    }
};

// 导出关卡模块
window.Levels = Levels;
