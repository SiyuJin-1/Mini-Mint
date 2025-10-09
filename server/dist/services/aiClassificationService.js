"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIClassificationService = void 0;
const openai_1 = __importDefault(require("openai"));
class AIClassificationService {
    // 初始化OpenAI客户端
    static initializeOpenAI() {
        if (!this.openai) {
            const apiKey = process.env.OPENAI_API_KEY;
            if (!apiKey) {
                console.warn('OpenAI API key not found. AI classification will be disabled.');
                return;
            }
            this.openai = new openai_1.default({ apiKey });
        }
    }
    // 分类单个交易
    static async classifyTransaction(transaction) {
        this.initializeOpenAI();
        if (!this.openai) {
            return this.fallbackClassification(transaction);
        }
        try {
            const prompt = this.buildClassificationPrompt(transaction);
            const response = await this.openai.chat.completions.create({
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: '你是一个专业的财务分类助手。请根据交易描述和金额，准确分类交易类型和类别。'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 200
            });
            const result = this.parseAIResponse(response.choices[0].message.content || '');
            return result;
        }
        catch (error) {
            console.error('AI分类失败:', error);
            return this.fallbackClassification(transaction);
        }
    }
    // 批量分类交易
    static async classifyTransactions(transactions) {
        const results = [];
        // 限制并发请求数量
        const batchSize = 5;
        for (let i = 0; i < transactions.length; i += batchSize) {
            const batch = transactions.slice(i, i + batchSize);
            const batchPromises = batch.map(transaction => this.classifyTransaction(transaction));
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
            // 添加延迟避免API限制
            if (i + batchSize < transactions.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        return results;
    }
    // 构建分类提示词
    static buildClassificationPrompt(transaction) {
        return `
请分析以下交易信息并分类：

交易描述: ${transaction.description}
交易金额: ${transaction.amount}
交易日期: ${transaction.date}

请按以下格式返回结果：
类型: income 或 expense
类别: 具体的分类名称（如：餐饮、交通、购物、工资、投资等）
置信度: 0-100之间的数字
理由: 简短的分类理由

重要说明：
- 金额逻辑：支出为正数，退款为负数，收入为正数
- 如果描述包含"退款"、"返还"、"调整"等关键词，且金额为负数，类型为expense（退款）
- 如果描述包含"工资"、"收入"、"奖金"、"存款"等关键词，类型为income
- 如果描述包含"消费"、"购买"、"支付"等关键词，且金额为正数，类型为expense（支出）
- 类别要具体且符合中国用户的消费习惯
- 置信度表示分类的确定性程度
`;
    }
    // 解析AI响应
    static parseAIResponse(response) {
        try {
            const lines = response.split('\n').map(line => line.trim()).filter(line => line);
            let type = 'expense';
            let category = '其他';
            let confidence = 80;
            let reasoning = 'AI分析';
            for (const line of lines) {
                if (line.startsWith('类型:')) {
                    const typeStr = line.replace('类型:', '').trim().toLowerCase();
                    if (typeStr.includes('income') || typeStr.includes('收入')) {
                        type = 'income';
                    }
                }
                else if (line.startsWith('类别:')) {
                    category = line.replace('类别:', '').trim();
                }
                else if (line.startsWith('置信度:')) {
                    const confStr = line.replace('置信度:', '').trim();
                    const conf = parseInt(confStr);
                    if (!isNaN(conf) && conf >= 0 && conf <= 100) {
                        confidence = conf;
                    }
                }
                else if (line.startsWith('理由:')) {
                    reasoning = line.replace('理由:', '').trim();
                }
            }
            return {
                type,
                category,
                confidence,
                reasoning
            };
        }
        catch (error) {
            console.error('解析AI响应失败:', error);
            return this.fallbackClassification({ description: '', amount: 0, date: '', rawData: {} });
        }
    }
    // 备用分类逻辑（当AI不可用时）
    static fallbackClassification(transaction) {
        const description = transaction.description.toLowerCase();
        const amount = transaction.amount;
        // 基于关键词的分类
        const incomeKeywords = ['工资', 'salary', '奖金', 'bonus', '收入', 'income', '存款', 'deposit', '利息', 'interest'];
        const refundKeywords = ['退款', 'refund', '返还', 'return', '调整', 'adjustment', '撤销', 'reversal'];
        const expenseKeywords = ['消费', '购买', '支付', 'payment', '购物', 'shopping', '餐饮', 'food'];
        let type = 'expense';
        let category = '其他';
        let confidence = 60;
        // 判断收入还是支出（基于新的金额逻辑）
        if (incomeKeywords.some(keyword => description.includes(keyword))) {
            type = 'income';
            if (description.includes('工资') || description.includes('salary')) {
                category = '工资';
            }
            else if (description.includes('奖金') || description.includes('bonus')) {
                category = '奖金';
            }
            else if (description.includes('利息') || description.includes('interest')) {
                category = '利息';
            }
            else {
                category = '其他收入';
            }
            confidence = 85;
        }
        else if (refundKeywords.some(keyword => description.includes(keyword))) {
            type = 'expense';
            category = '退款';
            confidence = 90;
        }
        else {
            // 普通支出
            type = 'expense';
            // 基于描述分类支出
            if (description.includes('餐饮') || description.includes('餐厅') || description.includes('food') || description.includes('restaurant')) {
                category = '餐饮';
            }
            else if (description.includes('交通') || description.includes('地铁') || description.includes('公交') || description.includes('gas') || description.includes('uber')) {
                category = '交通';
            }
            else if (description.includes('购物') || description.includes('商场') || description.includes('超市') || description.includes('amazon') || description.includes('target')) {
                category = '购物';
            }
            else if (description.includes('房租') || description.includes('住房') || description.includes('rent') || description.includes('mortgage')) {
                category = '住房';
            }
            else if (description.includes('医疗') || description.includes('医院') || description.includes('medical') || description.includes('pharmacy')) {
                category = '医疗';
            }
            else if (description.includes('娱乐') || description.includes('电影') || description.includes('游戏') || description.includes('entertainment')) {
                category = '娱乐';
            }
            else if (description.includes('保险') || description.includes('insurance')) {
                category = '保险';
            }
            else if (description.includes('教育') || description.includes('education') || description.includes('school')) {
                category = '教育';
            }
            else {
                category = '其他';
            }
            confidence = 70;
        }
        return {
            type,
            category,
            confidence,
            reasoning: '基于关键词的自动分类'
        };
    }
}
exports.AIClassificationService = AIClassificationService;
AIClassificationService.openai = null;
//# sourceMappingURL=aiClassificationService.js.map