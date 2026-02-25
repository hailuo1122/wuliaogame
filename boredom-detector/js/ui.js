/**
 * UI 模块 - 负责界面更新、动画和过场效果
 * @module ui
 */

const UI = {
    // 当前显示的屏幕
    currentScreen: 'start',
    
    // DOM 元素缓存
    elements: {},
    
    /**
     * 初始化 UI，缓存 DOM 元素
     */
    init() {
        this.elements = {
            // 屏幕
            startScreen: document.getElementById('start-screen'),
            gameScreen: document.getElementById('game-screen'),
            transitionScreen: document.getElementById('transition-screen'),
            reportScreen: document.getElementById('report-screen'),
            
            // 游戏界面元素
            levelNumber: document.getElementById('level-number'),
            progressBar: document.getElementById('progress-bar'),
            levelContent: document.getElementById('level-content'),
            
            // 过场界面元素
            transitionIcon: document.getElementById('transition-icon'),
            transitionTitle: document.getElementById('transition-title'),
            transitionComment: document.getElementById('transition-comment'),
            transitionStats: document.getElementById('transition-stats'),
            nextLevelBtn: document.getElementById('next-level-btn'),
            
            // 报告界面元素
            reportDate: document.getElementById('report-date'),
            levelTitleText: document.getElementById('level-title-text'),
            boredomScore: document.querySelector('.score-num'),
            chartsContainer: document.getElementById('charts-container'),
            diagnosisText: document.getElementById('diagnosis-text'),
            shareBtn: document.getElementById('share-btn'),
            shareStatus: document.getElementById('share-status'),
            restartBtn: document.getElementById('restart-btn')
        };
        
        console.log('UI 模块初始化完成');
    },
    
    /**
     * 切换到指定屏幕
     * @param {string} screenName - 屏幕名称: 'start', 'game', 'transition', 'report'
     */
    showScreen(screenName) {
        // 隐藏所有屏幕
        const screens = ['startScreen', 'gameScreen', 'transitionScreen', 'reportScreen'];
        screens.forEach(name => {
            if (this.elements[name]) {
                this.elements[name].classList.remove('active');
            }
        });
        
        // 显示目标屏幕
        const screenMap = {
            'start': 'startScreen',
            'game': 'gameScreen',
            'transition': 'transitionScreen',
            'report': 'reportScreen'
        };
        
        if (this.elements[screenMap[screenName]]) {
            this.elements[screenMap[screenName]].classList.add('active');
            this.currentScreen = screenName;
        }
    },
    
    /**
     * 更新关卡进度显示
     * @param {number} current - 当前关卡数
     * @param {number} total - 总关卡数
     */
    updateLevelProgress(current, total) {
        if (this.elements.levelNumber) {
            this.elements.levelNumber.textContent = `${current}/${total}`;
        }
        if (this.elements.progressBar) {
            const percent = ((current - 1) / total) * 100;
            this.elements.progressBar.style.width = `${percent}%`;
        }
    },
    
    /**
     * 设置关卡内容区域的 HTML
     * @param {string} html - HTML 内容
     */
    setLevelContent(html) {
        if (this.elements.levelContent) {
            this.elements.levelContent.innerHTML = html;
        }
    },
    
    /**
     * 显示过场动画
     * @param {Object} data - 过场数据
     * @param {string} data.icon - 图标 emoji
     * @param {string} data.title - 标题
     * @param {string} data.comment - 评语
     * @param {string} data.stats - 统计信息
     * @param {boolean} data.isLast - 是否最后一关
     */
    showTransition(data) {
        const { icon, title, comment, stats, isLast } = data;
        
        if (this.elements.transitionIcon) {
            this.elements.transitionIcon.textContent = icon;
        }
        if (this.elements.transitionTitle) {
            this.elements.transitionTitle.textContent = title;
        }
        if (this.elements.transitionComment) {
            this.elements.transitionComment.textContent = comment;
        }
        if (this.elements.transitionStats) {
            this.elements.transitionStats.textContent = stats;
        }
        if (this.elements.nextLevelBtn) {
            this.elements.nextLevelBtn.querySelector('span').textContent = 
                isLast ? '查看最终报告' : '继续下一关';
        }
        
        this.showScreen('transition');
    },
    
    /**
     * 显示最终报告
     * @param {Object} reportData - 报告数据
     */
    showReport(reportData) {
        const { level, score, maxScore, charts, diagnosis } = reportData;
        
        // 设置日期
        if (this.elements.reportDate) {
            const now = new Date();
            this.elements.reportDate.textContent = 
                `检测日期：${now.toLocaleDateString('zh-CN')} ${now.toLocaleTimeString('zh-CN')}`;
        }
        
        // 设置等级和分数
        if (this.elements.levelTitleText) {
            this.elements.levelTitleText.textContent = level;
        }
        if (this.elements.boredomScore) {
            this.animateNumber(this.elements.boredomScore, 0, score, 1500);
        }
        
        // 生成图表
        this.generateCharts(charts);
        
        // 设置诊断文字
        if (this.elements.diagnosisText) {
            this.elements.diagnosisText.textContent = diagnosis;
        }
        
        this.showScreen('report');
    },
    
    /**
     * 数字动画效果
     * @param {HTMLElement} element - 目标元素
     * @param {number} start - 起始值
     * @param {number} end - 结束值
     * @param {number} duration - 持续时间(ms)
     */
    animateNumber(element, start, end, duration) {
        const startTime = performance.now();
        const diff = end - start;
        
        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // 缓动函数
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(start + diff * easeOut);
            
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        };
        
        requestAnimationFrame(update);
    },
    
    /**
     * 生成表现图表
     * @param {Array} charts - 图表数据数组
     */
    generateCharts(charts) {
        if (!this.elements.chartsContainer) return;
        
        const colors = [
            '#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3', 
            '#dda0dd', '#98d8c8', '#f7dc6f', '#bb8fce',
            '#85c1e9', '#f1948a', '#82e0aa', '#f8b500'
        ];
        
        this.elements.chartsContainer.innerHTML = charts.map((chart, index) => `
            <div class="chart-item">
                <div class="chart-bar-container">
                    <div class="chart-bar" style="height: 0; background: linear-gradient(180deg, ${colors[index]} 0%, ${colors[index]}99 100%);"></div>
                </div>
                <div class="chart-label">${chart.name}</div>
                <div class="chart-score">${chart.score}/100</div>
            </div>
        `).join('');
        
        // 延迟触发动画
        setTimeout(() => {
            const bars = this.elements.chartsContainer.querySelectorAll('.chart-bar');
            bars.forEach((bar, index) => {
                const height = (charts[index].score / 100) * 100;
                bar.style.height = `${Math.max(height, 10)}px`;
            });
        }, 100);
    },
    
    /**
     * 显示分享状态
     * @param {string} message - 状态消息
     */
    showShareStatus(message) {
        if (this.elements.shareStatus) {
            this.elements.shareStatus.textContent = message;
            this.elements.shareStatus.classList.add('show');
            setTimeout(() => {
                this.elements.shareStatus.classList.remove('show');
            }, 3000);
        }
    },
    
    /**
     * 添加 CSS 类
     * @param {HTMLElement} element - 目标元素
     * @param {string} className - 类名
     */
    addClass(element, className) {
        if (element) element.classList.add(className);
    },
    
    /**
     * 移除 CSS 类
     * @param {HTMLElement} element - 目标元素
     * @param {string} className - 类名
     */
    removeClass(element, className) {
        if (element) element.classList.remove(className);
    },
    
    /**
     * 创建弹窗确认框
     * @param {Object} options - 配置选项
     * @returns {Promise<boolean>} 用户选择
     */
    showConfirm(options) {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'confirm-modal';
            modal.innerHTML = `
                <div class="confirm-content">
                    <h3>${options.title || '确认'}</h3>
                    <p>${options.message || '确定要继续吗？'}</p>
                    <div class="confirm-btns">
                        <button class="secondary-btn cancel-btn">${options.cancelText || '放弃'}</button>
                        <button class="main-btn confirm-btn">${options.confirmText || '继续'}</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            modal.querySelector('.cancel-btn').addEventListener('click', () => {
                modal.remove();
                resolve(false);
            });
            
            modal.querySelector('.confirm-btn').addEventListener('click', () => {
                modal.remove();
                resolve(true);
            });
        });
    },
    
    /**
     * 抖动效果
     * @param {HTMLElement} element - 目标元素
     */
    shake(element) {
        if (!element) return;
        element.classList.add('glitch');
        setTimeout(() => element.classList.remove('glitch'), 200);
    },
    
    /**
     * 绿色闪烁效果
     * @param {HTMLElement} element - 目标元素
     */
    flashGreen(element) {
        if (!element) return;
        element.classList.add('flash-green');
        setTimeout(() => element.classList.remove('flash-green'), 200);
    },
    
    /**
     * 红色闪烁效果
     * @param {HTMLElement} element - 目标元素
     */
    flashRed(element) {
        if (!element) return;
        element.classList.add('flash-red');
        setTimeout(() => element.classList.remove('flash-red'), 200);
    }
};

// 导出 UI 模块
window.UI = UI;
