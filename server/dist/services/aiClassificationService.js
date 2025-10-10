"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIClassificationService = void 0;
const openai_1 = __importDefault(require("openai"));
class AIClassificationService {
    // Initialize OpenAI client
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
    // Classify single transaction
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
                        content: 'You are a professional financial classification assistant. Please accurately classify transaction types and categories based on transaction descriptions and amounts.'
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
            console.error('AI classification failed:', error);
            return this.fallbackClassification(transaction);
        }
    }
    // Batch classify transactions
    static async classifyTransactions(transactions) {
        const results = [];
        // Limit concurrent request count
        const batchSize = 5;
        for (let i = 0; i < transactions.length; i += batchSize) {
            const batch = transactions.slice(i, i + batchSize);
            const batchPromises = batch.map(transaction => this.classifyTransaction(transaction));
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
            // Add delay to avoid API limits
            if (i + batchSize < transactions.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }
        return results;
    }
    // Build classification prompt
    static buildClassificationPrompt(transaction) {
        return `
Please analyze the following transaction information and classify it:

Transaction Description: ${transaction.description}
Transaction Amount: ${transaction.amount}
Transaction Date: ${transaction.date}

Please return results in the following format:
Type: income or expense
Category: Specific category name (e.g., Food, Transportation, Shopping, Salary, Investment, etc.)
Confidence: Number between 0-100
Reasoning: Brief classification reason

Important Notes:
- Amount logic: Expenses are positive, refunds are negative, income is positive
- If description contains keywords like "refund", "return", "adjustment" and amount is negative, type is expense (refund)
- If description contains keywords like "salary", "income", "bonus", "deposit", type is income
- If description contains keywords like "purchase", "payment", "shopping" and amount is positive, type is expense (expenditure)
- Categories should be specific and match common user spending habits
- Confidence indicates the certainty level of classification
`;
    }
    // Parse AI response
    static parseAIResponse(response) {
        try {
            const lines = response.split('\n').map(line => line.trim()).filter(line => line);
            let type = 'expense';
            let category = 'Other';
            let confidence = 80;
            let reasoning = 'AI Analysis';
            for (const line of lines) {
                if (line.startsWith('Type:')) {
                    const typeStr = line.replace('Type:', '').trim().toLowerCase();
                    if (typeStr.includes('income')) {
                        type = 'income';
                    }
                }
                else if (line.startsWith('Category:')) {
                    category = line.replace('Category:', '').trim();
                }
                else if (line.startsWith('Confidence:')) {
                    const confStr = line.replace('Confidence:', '').trim();
                    const conf = parseInt(confStr);
                    if (!isNaN(conf) && conf >= 0 && conf <= 100) {
                        confidence = conf;
                    }
                }
                else if (line.startsWith('Reasoning:')) {
                    reasoning = line.replace('Reasoning:', '').trim();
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
            console.error('Failed to parse AI response:', error);
            return this.fallbackClassification({ description: '', amount: 0, date: '', rawData: {} });
        }
    }
    // Fallback classification logic (when AI is unavailable)
    static fallbackClassification(transaction) {
        const description = transaction.description.toLowerCase();
        const amount = transaction.amount;
        // Classification based on keywords
        const incomeKeywords = ['salary', 'bonus', 'income', 'deposit', 'interest'];
        const refundKeywords = ['refund', 'return', 'adjustment', 'reversal'];
        const expenseKeywords = ['purchase', 'payment', 'shopping', 'food', 'restaurant'];
        let type = 'expense';
        let category = 'Other';
        let confidence = 60;
        // Determine income or expense (based on new amount logic)
        if (incomeKeywords.some(keyword => description.includes(keyword))) {
            type = 'income';
            if (description.includes('salary')) {
                category = 'Salary';
            }
            else if (description.includes('bonus')) {
                category = 'Bonus';
            }
            else if (description.includes('interest')) {
                category = 'Interest';
            }
            else {
                category = 'Other Income';
            }
            confidence = 85;
        }
        else if (refundKeywords.some(keyword => description.includes(keyword))) {
            type = 'expense';
            category = 'Refund';
            confidence = 90;
        }
        else {
            // Regular expenses
            type = 'expense';
            // Classify expenses based on description
            if (description.includes('food') || description.includes('restaurant')) {
                category = 'Food';
            }
            else if (description.includes('gas') || description.includes('uber') || description.includes('transportation')) {
                category = 'Transportation';
            }
            else if (description.includes('amazon') || description.includes('target') || description.includes('shopping')) {
                category = 'Shopping';
            }
            else if (description.includes('rent') || description.includes('mortgage') || description.includes('housing')) {
                category = 'Housing';
            }
            else if (description.includes('medical') || description.includes('pharmacy') || description.includes('health')) {
                category = 'Healthcare';
            }
            else if (description.includes('entertainment') || description.includes('movie') || description.includes('game')) {
                category = 'Entertainment';
            }
            else if (description.includes('insurance')) {
                category = 'Insurance';
            }
            else if (description.includes('education') || description.includes('school')) {
                category = 'Education';
            }
            else {
                category = 'Other';
            }
            confidence = 70;
        }
        return {
            type,
            category,
            confidence,
            reasoning: 'Automatic classification based on keywords'
        };
    }
}
exports.AIClassificationService = AIClassificationService;
AIClassificationService.openai = null;
//# sourceMappingURL=aiClassificationService.js.map