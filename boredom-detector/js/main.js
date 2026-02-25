/**
 * 主控制器 - 游戏初始化、关卡流程控制
 * @module main
 */

const Game = {
    // 游戏状态
    state: {
        currentLevel: 0,      // 当前关卡索引 (0-40)
        results: [],          // 各关卡结果
        isPlaying: false,     // 是否正在游戏中
        levelStartTime: 0     // 关卡开始时间
    },
    
    // 调试模式
    debugMode: false,
    debugInputBuffer: '',
    debugCode: 'debug',
    
    /**
     * 初始化游戏
     */
    init() {
        console.log('无聊程度检测仪初始化中...');
        
        // 初始化 UI
        UI.init();
        
        // 绑定开始按钮
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => this.startGame());
        }
        
        // 绑定下一关按钮
        const nextLevelBtn = document.getElementById('next-level-btn');
        if (nextLevelBtn) {
            nextLevelBtn.addEventListener('click', () => this.nextLevel());
        }
        
        // 绑定重新开始按钮
        const restartBtn = document.getElementById('restart-btn');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => this.restartGame());
        }
        
        // 绑定分享按钮
        const shareBtn = document.getElementById('share-btn');
        if (shareBtn) {
            shareBtn.addEventListener('click', () => this.shareResult());
        }
        
        // 初始化调试模式监听
        this.initDebugMode();
        
        // 显示开始页面
        UI.showScreen('start');
        
        console.log('游戏初始化完成！');
    },
    
    /**
     * 初始化调试模式
     */
    initDebugMode() {
        document.addEventListener('keydown', (e) => {
            // 记录按键
            this.debugInputBuffer += e.key.toLowerCase();
            
            // 只保留最后8个字符
            if (this.debugInputBuffer.length > 8) {
                this.debugInputBuffer = this.debugInputBuffer.slice(-8);
            }
            
            // 检查是否输入了调试代码
            if (this.debugInputBuffer === this.debugCode && !this.debugMode) {
                this.enableDebugMode();
            }
        });
    },
    
    /**
     * 开启调试模式
     */
    enableDebugMode() {
        this.debugMode = true;
        console.log('🔧 调试模式已开启！');
        
        // 显示提示
        const toast = document.createElement('div');
        toast.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: rgba(0,255,136,0.95); color: #000; padding: 20px 40px; border-radius: 10px; font-size: 18px; font-weight: bold; z-index: 10001; animation: fadeIn 0.3s ease;';
        toast.textContent = '🔧 调试模式已开启！';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2000);
        
        // 显示调试面板
        this.showDebugPanel();
    },
    
    /**
     * 显示调试面板（关卡选择）
     */
    showDebugPanel() {
        // 移除已存在的调试面板
        const existingPanel = document.getElementById('debug-panel');
        if (existingPanel) {
            existingPanel.remove();
        }
        
        // 创建调试面板
        const panel = document.createElement('div');
        panel.id = 'debug-panel';
        panel.innerHTML = `
            <div style="position: fixed; top: 10px; right: 10px; background: rgba(0,0,0,0.95); border: 2px solid #00ff88; border-radius: 10px; padding: 15px; z-index: 10000; max-width: 360px; max-height: 85vh; overflow-y: auto;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <span style="color: #00ff88; font-weight: bold; font-size: 14px;">🔧 调试模式</span>
                    <button id="close-debug" style="background: #ff4444; border: none; color: white; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; font-size: 14px;">✕</button>
                </div>
                <div style="color: #888; font-size: 11px; margin-bottom: 10px;">点击关卡直接跳转 | 共56关</div>
                <div id="level-buttons" style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px;">
                    ${Array.from({length: 56}, (_, i) => `
                        <button class="debug-level-btn" data-level="${i + 1}" style="padding: 6px; background: #222; border: 1px solid #444; border-radius: 4px; color: #fff; cursor: pointer; font-size: 11px; transition: all 0.2s;">
                            ${i + 1}
                        </button>
                    `).join('')}
                </div>
                <div style="margin-top: 10px; display: flex; gap: 5px;">
                    <button id="debug-report" style="flex: 1; padding: 8px; background: #4a90d9; border: none; border-radius: 5px; color: white; cursor: pointer; font-size: 12px;">📊 查看报告</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
        
        // 绑定关闭按钮
        document.getElementById('close-debug').addEventListener('click', () => {
            panel.remove();
        });
        
        // 绑定关卡按钮
        panel.querySelectorAll('.debug-level-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const levelId = parseInt(btn.dataset.level);
                this.jumpToLevel(levelId);
                
                // 高亮当前关卡
                panel.querySelectorAll('.debug-level-btn').forEach(b => {
                    b.style.background = '#333';
                    b.style.borderColor = '#555';
                });
                btn.style.background = '#00ff88';
                btn.style.borderColor = '#00ff88';
            });
        });
        
        // 绑定查看报告按钮
        document.getElementById('debug-report').addEventListener('click', () => {
            this.showReport();
        });
    },
    
    /**
     * 跳转到指定关卡
     * @param {number} levelId - 关卡ID
     */
    jumpToLevel(levelId) {
        console.log(`跳转到关卡 ${levelId}`);
        
        // 重置游戏状态
        this.state = {
            currentLevel: 0,
            results: [],
            isPlaying: true,
            levelStartTime: Date.now()
        };
        
        // 显示游戏界面
        UI.showScreen('game');
        
        // 开始指定关卡
        this.startLevel(levelId);
    },
    
    /**
     * 开始游戏
     */
    startGame() {
        console.log('开始游戏！');
        
        // 重置状态
        this.state = {
            currentLevel: 0,
            results: [],
            isPlaying: true,
            levelStartTime: Date.now()
        };
        
        // 显示游戏界面
        UI.showScreen('game');
        
        // 开始第一关
        this.startLevel(1);
    },
    
    /**
     * 开始指定关卡
     * @param {number} levelId - 关卡ID (1-41)
     */
    startLevel(levelId) {
        const level = Levels.getLevel(levelId);
        
        if (!level) {
            console.error(`关卡 ${levelId} 不存在！`);
            return;
        }
        
        console.log(`开始关卡 ${levelId}: ${level.title}`);
        
        // 更新进度
        this.state.currentLevel = levelId;
        this.state.levelStartTime = Date.now();
        
        // 更新 UI 进度
        UI.updateLevelProgress(levelId, Levels.getTotalLevels());
        
        // 设置关卡主题色
        document.documentElement.style.setProperty('--current-level-theme', level.theme);
        
        // 初始化关卡
        level.setup(this);
    },
    
    /**
     * 完成当前关卡
     * @param {Object} data - 关卡数据
     */
    completeLevel(data) {
        const levelId = this.state.currentLevel;
        const level = Levels.getLevel(levelId);
        
        console.log(`关卡 ${levelId} 完成！`, data);
        
        // 清理关卡
        if (level.cleanup) {
            level.cleanup();
        }
        
        // 评估表现
        const evaluation = level.evaluate(data);
        
        // 保存结果
        this.state.results.push({
            levelId,
            score: evaluation.score,
            comment: evaluation.comment,
            icon: evaluation.icon,
            data
        });
        
        // 显示过场
        this.showTransition(levelId, evaluation);
    },
    
    /**
     * 显示过场动画
     * @param {number} levelId - 关卡ID
     * @param {Object} evaluation - 评估结果
     */
    showTransition(levelId, evaluation) {
        const isLast = levelId >= Levels.getTotalLevels();
        const level = Levels.getLevel(levelId);
        
        // 生成评语
        const comments = this.getTransitionComments(levelId, evaluation.score);
        const randomComment = comments[Math.floor(Math.random() * comments.length)];
        
        UI.showTransition({
            icon: evaluation.icon,
            title: `${level.title} 完成！`,
            comment: randomComment,
            stats: `得分：${evaluation.score}/100`,
            isLast
        });
    },
    
    /**
     * 获取过场评语
     * @param {number} levelId - 关卡ID
     * @param {number} score - 得分
     * @returns {Array<string>} 评语数组
     */
    getTransitionComments(levelId, score) {
        // 基于得分的通用评语
        let baseComments = [];
        
        if (score >= 90) {
            baseComments = [
                '太厉害了！你确定你不是在作弊？',
                '完美表现！无聊界的标杆！',
                '出色！你在这方面简直是天才！'
            ];
        } else if (score >= 70) {
            baseComments = [
                '不错嘛！继续保持！',
                '表现良好，你有点东西。',
                '还可以，再努力一点就完美了。'
            ];
        } else if (score >= 50) {
            baseComments = [
                '一般般，还需努力。',
                '勉强及格，你确定你在认真玩吗？',
                '表现平平，你的无聊程度还有待提高。'
            ];
        } else {
            baseComments = [
                '这是什么操作？你是在搞笑吗？',
                '看来你不太擅长这个...',
                '失败乃成功之母，继续加油吧！'
            ];
        }
        
        // 添加关卡特定评语
        const levelComments = {
            1: ['你的手指还好吗？', '100次点击，这就是你的人生成就？'],
            2: ['耐心是美德，但你可能太有耐心了...', '进度条游戏，真是无聊中的无聊。'],
            3: ['抓到了！还是放弃了？', '手速测试，你确定不是老年手？'],
            4: ['你的平衡感...还好吗？', '抖得厉害啊，是不是咖啡喝多了？'],
            5: ['记忆力测试，脑子还好用吗？', '记住数字，简单的无聊任务。'],
            6: ['反应速度，是不是昨晚没睡好？', '点击判断，你选对了吗？'],
            7: ['盯着看的艺术，你学会了。', '被吓到了吧？哈哈！'],
            8: ['服从性测试，你是听话的好孩子。', '窗口操作，你真的做了吗？'],
            9: ['哲学思考，你想明白了吗？', '人生的终极问题：为什么还在玩？'],
            10: ['等了60秒，你的人生又浪费了1分钟。', '诱惑你都没点？意志力太强了！'],
            11: ['找到了！你的眼睛真好。', '隐藏按钮，你是怎么发现的？'],
            12: ['500次点击！你真的做到了！', 'BOSS关，你坚持到了最后！'],
            13: ['鼠标反转了！大脑适应了吗？', '反人类操作，你居然能完成！'],
            14: ['绕口令完成！屏幕抖动没把你搞晕吧？', '打字员测试，职业选手？'],
            15: ['20个弹窗！你有足够的耐心。', '弹窗地狱，你保持冷静了吗？'],
            16: ['你居然点完了！小猫咪好委屈...', '道德测试，你的良心痛吗？'],
            17: ['验证码地狱！你通过了人类极限测试。', '那些图片真的很模糊对吧？'],
            18: ['逆向心理，你忍住了吗？', '不要按空格...你按了吗？'],
            19: ['办公室模拟，老板很满意！', '鼠标不能停！假装在开会。'],
            20: ['数数挑战，你的专注力如何？', '7在哪里？你找到了吗？'],
            21: ['迷宫完成！手很稳！', '极窄迷宫，碰到墙壁就重来。'],
            22: ['存在主义思考，人生的意义...', '你已经浪费了这么多时间。'],
            23: ['小星星弹完了！音乐天赋不错！', '键盘钢琴，按错就重来。'],
            24: ['终极服从！你是最听话的！', '15个指令，你执行对了几个？'],
            25: ['存在主义危机通过了！', '你真的思考了人生的意义吗？'],
            26: ['鼠标叛变！黑客无法阻止你！', '在混乱中完成任务！'],
            27: ['老板来了！你成功隐藏了所有可疑窗口！', '办公室生存技能满分！'],
            28: ['字幕组招募完成！无论选哪个都对！', '这个视频...你真的听懂了吗？'],
            29: ['假死测试通过！电脑"复活"了！', '蓝屏里的小按钮找到了吗？'],
            30: ['手机上瘾测试通过！忍住了！', '30秒不看手机，你做到了！'],
            31: ['AI鉴定完成！真相大白！', '你的无聊指数和薯条配对很完美！'],
            32: ['弹幕轰炸！找到了那条特殊的弹幕！', '在弹幕海洋中找到了目标！'],
            33: ['外卖焦虑！终于送到了！', '经历了多少意外？'],
            34: ['网速测试完成！慢得让人抓狂！', '0.1Mbps的体验...终身难忘。'],
            35: ['鬼畜字幕！红色的字找到了！', '在混乱中找到了目标！'],
            36: ['电话恐惧症克服！找到人工服务了！', '按了多少次键才找到人类？'],
            37: ['群聊轰炸！找到了@你的消息！', '消息刷得再快也逃不过你的眼睛！'],
            38: ['验证码地狱2.0！你通过了！', '10道变态验证码，你证明了你是人类（大概）'],
            39: ['老板已读不回...终于回复了！', '等了多久？心累了吗？'],
            40: ['互联网考古完成！找到2009年的按钮！', '那些假按钮点错了吗？'],
            41: ['最终审判...感谢你的参与。', '你已经完成了所有40项测试。']
        };
        
        // 合并评语
        const specificComments = levelComments[levelId] || [];
        return [...baseComments, ...specificComments];
    },
    
    /**
     * 进入下一关
     */
    nextLevel() {
        const nextLevelId = this.state.currentLevel + 1;
        
        if (nextLevelId > Levels.getTotalLevels()) {
            // 游戏结束，显示报告
            this.showReport();
        } else {
            // 显示游戏界面
            UI.showScreen('game');
            // 开始下一关
            this.startLevel(nextLevelId);
        }
    },
    
    /**
     * 显示最终报告
     */
    showReport() {
        console.log('显示最终报告！');
        
        const reportData = Report.generate(this.state.results);
        
        // 保存报告数据供分享使用
        this.state.reportData = reportData;
        
        // 显示报告界面
        UI.showReport(reportData);
    },
    
    /**
     * 分享结果
     */
    async shareResult() {
        if (!this.state.reportData) {
            console.error('没有报告数据！');
            return;
        }
        
        const success = await Report.copyShareText(this.state.reportData);
        
        if (success) {
            UI.showShareStatus('✓ 分享文案已复制到剪贴板！');
        } else {
            UI.showShareStatus('✗ 复制失败，请手动复制');
        }
    },
    
    /**
     * 重新开始游戏
     */
    restartGame() {
        console.log('重新开始游戏！');
        this.startGame();
    }
};

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    Game.init();
});

// 导出 Game 模块（用于关卡中调用）
window.Game = Game;
