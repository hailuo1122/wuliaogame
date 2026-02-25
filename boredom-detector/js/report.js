/**
 * 报告生成模块 - 负责最终诊断报告的生成
 * @module report
 */

const Report = {
    // 无聊等级配置
    levels: [
        { min: 0, max: 30, title: '轻度无聊', color: '#82e0aa', icon: '🌱' },
        { min: 30, max: 50, title: '中度无聊', color: '#f7dc6f', icon: '🌿' },
        { min: 50, max: 70, title: '重度无聊', color: '#f8b500', icon: '🌳' },
        { min: 70, max: 85, title: '无聊患者', color: '#ff6b6b', icon: '🏥' },
        { min: 85, max: 100, title: '无聊界天花板', color: '#a855f7', icon: '👑' }
    ],
    
    // 诊断模板
    diagnosisTemplates: {
        high: [
            '恭喜你，经过我们完全不科学的检测，你的无聊程度已经达到了人类极限。你能够完成这40个极其无聊的测试，说明你的时间非常充裕，或者你的毅力非常惊人。建议：去找点有意义的事情做吧！',
            '数据显示，你的无聊指数爆表。能够坚持完成这个测试，说明你要么是极其无聊，要么是极其执着。无论如何，你都值得一个无聊界诺贝尔奖。',
            '这是一个历史性的时刻！你的无聊程度已经超越了99%的测试者。你完成这个测试的过程，将被载入无聊史册。'
        ],
        medium: [
            '根据我们的伪科学分析，你的无聊程度处于中等水平。你能够完成大部分测试，但在某些环节表现出了一定的不耐烦。建议：继续练习无聊忍受能力。',
            '你的无聊指数显示你是一个正常人——会感到无聊，但不会无聊到极致。这个测试对你来说可能有点挑战，但你还是完成了。',
            '中等无聊程度，说明你有自己的底线。有些测试你觉得太无聊就放弃了，这其实是好事——说明你还有救！'
        ],
        low: [
            '你的无聊程度较低，说明你是一个有追求的人，不会把时间浪费在无聊的事情上。等等...那你为什么要玩这个游戏？',
            '轻度无聊？你是不是中途退出了好几次测试？正常人是不会只得到这个分数的——除非你真的很有自制力。',
            '恭喜你，你的无聊程度在正常范围内。但是，你居然玩到了这里...是不是说明你其实比显示的更无聊？'
        ]
    },
    
    // 关卡简称映射
    levelNames: [
        '热身', '耐心', '手速', '平衡', '记忆', '反应',
        '忠诚', '服从', '哲学', '耐力', '隐藏', 'BOSS',
        '反人类', '打字员', '情绪', '道德', '验证码', '逆向',
        '办公室', '数数', '手残', '存在', '钢琴', '服从2', '危机',
        '鼠标', '老板', '字幕', '假死', '手机', 'AI', '弹幕',
        '外卖', '网速', '鬼畜', '电话', '群聊', '验证码2', '等待', '考古', '审判'
    ],
    
    /**
     * 生成完整报告
     * @param {Array} results - 各关卡结果数组
     * @returns {Object} 报告数据
     */
    generate(results) {
        const totalScore = this.calculateTotalScore(results);
        const level = this.getBoredomLevel(totalScore);
        const charts = this.generateChartData(results);
        const diagnosis = this.generateDiagnosis(totalScore, results);
        
        return {
            level: level.title,
            levelIcon: level.icon,
            levelColor: level.color,
            score: totalScore,
            maxScore: 4100,
            charts,
            diagnosis
        };
    },
    
    /**
     * 计算总分
     * @param {Array} results - 各关卡结果
     * @returns {number} 总分 (满分4100)
     */
    calculateTotalScore(results) {
        return results.reduce((sum, result) => {
            return sum + (result.score || 0);
        }, 0);
    },
    
    /**
     * 获取无聊等级
     * @param {number} score - 总分
     * @returns {Object} 等级信息
     */
    getBoredomLevel(score) {
        const percentage = (score / 4100) * 100;
        
        for (const level of this.levels) {
            if (percentage >= level.min && percentage < level.max) {
                return level;
            }
        }
        
        // 默认返回最高等级
        return this.levels[this.levels.length - 1];
    },
    
    /**
     * 生成图表数据
     * @param {Array} results - 各关卡结果
     * @returns {Array} 图表数据
     */
    generateChartData(results) {
        return results.map((result, index) => ({
            name: this.levelNames[index] || `关卡${index + 1}`,
            score: result.score || 0
        }));
    },
    
    /**
     * 生成诊断文字
     * @param {number} score - 总分
     * @param {Array} results - 各关卡结果
     * @returns {string} 诊断文字
     */
    generateDiagnosis(score, results) {
        const percentage = (score / 4100) * 100;
        let templates;
        
        if (percentage >= 70) {
            templates = this.diagnosisTemplates.high;
        } else if (percentage >= 40) {
            templates = this.diagnosisTemplates.medium;
        } else {
            templates = this.diagnosisTemplates.low;
        }
        
        // 随机选择一个模板
        const baseDiagnosis = templates[Math.floor(Math.random() * templates.length)];
        
        // 添加个性化分析
        const analysis = this.analyzeResults(results);
        
        return `${baseDiagnosis}\n\n${analysis}`;
    },
    
    /**
     * 分析各关卡表现，生成个性化评语
     * @param {Array} results - 各关卡结果
     * @returns {string} 分析结果
     */
    analyzeResults(results) {
        const analyses = [];
        
        // 找出最好和最差的表现
        const sortedResults = [...results].sort((a, b) => (b.score || 0) - (a.score || 0));
        const best = sortedResults[0];
        const worst = sortedResults[sortedResults.length - 1];
        
        if (best && best.score > 80) {
            analyses.push(`你在「${this.levelNames[best.levelId - 1]}」测试中表现出色（${best.score}分），这是你的强项。`);
        }
        
        if (worst && worst.score < 50) {
            analyses.push(`「${this.levelNames[worst.levelId - 1]}」是你的弱项（${worst.score}分），看来这方面需要加强。`);
        }
        
        // 检查是否有放弃的关卡
        const gaveUp = results.find(r => r.gaveUp);
        if (gaveUp) {
            analyses.push('你在某些关卡选择了放弃，这说明你还是有一定的理智判断能力的。');
        }
        
        // 添加总结
        const avgScore = results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length;
        if (avgScore >= 80) {
            analyses.push('整体来看，你是一个极其适合做无聊任务的人，不知道该恭喜你还是同情你。');
        } else if (avgScore >= 60) {
            analyses.push('总体表现稳定，你有一定的无聊忍受能力，但也不会太过分。');
        } else {
            analyses.push('看来你无法忍受过多的无聊，这对你的生活可能是一种保护。');
        }
        
        return analyses.join(' ');
    },
    
    /**
     * 生成分享文案
     * @param {Object} reportData - 报告数据
     * @returns {string} 分享文案
     */
    generateShareText(reportData) {
        const { level, score } = reportData;
        const url = window.location.href.split('?')[0];
        
        return `我的无聊指数是${score}分，获得「${level}」称号！🧪\n\n你敢来挑战这个无聊程度检测仪吗？\n${url}\n\n#无聊检测仪 #测测你有多无聊`;
    },
    
    /**
     * 复制分享文案到剪贴板
     * @param {Object} reportData - 报告数据
     * @returns {Promise<boolean>} 是否成功
     */
    async copyShareText(reportData) {
        const text = this.generateShareText(reportData);
        
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // 降级方案：使用 textarea
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            
            try {
                document.execCommand('copy');
                document.body.removeChild(textarea);
                return true;
            } catch (e) {
                document.body.removeChild(textarea);
                return false;
            }
        }
    }
};

// 导出报告模块
window.Report = Report;
