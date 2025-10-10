"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionService = void 0;
// Mock database - In a real project, this would connect to an actual database
let transactions = [
    {
        id: '1',
        description: 'Salary',
        amount: 8000,
        type: 'income',
        category: 'Salary',
        date: '2024-01-01',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z'
    },
    {
        id: '2',
        description: 'Grocery Shopping',
        amount: -200.50,
        type: 'expense',
        category: 'Food',
        date: '2024-01-02',
        createdAt: '2024-01-02T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z'
    },
    {
        id: '3',
        description: 'Rent',
        amount: -3000,
        type: 'expense',
        category: 'Housing',
        date: '2024-01-03',
        createdAt: '2024-01-03T00:00:00Z',
        updatedAt: '2024-01-03T00:00:00Z'
    }
];
let nextId = 4;
class TransactionService {
    // Get all transactions
    static getAllTransactions() {
        return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
    // Get transaction by ID
    static getTransactionById(id) {
        return transactions.find(t => t.id === id) || null;
    }
    // Create new transaction
    static createTransaction(data) {
        const now = new Date().toISOString();
        const newTransaction = {
            id: nextId.toString(),
            ...data,
            createdAt: now,
            updatedAt: now
        };
        transactions.push(newTransaction);
        nextId++;
        return newTransaction;
    }
    // Update transaction
    static updateTransaction(id, data) {
        const index = transactions.findIndex(t => t.id === id);
        if (index === -1)
            return null;
        const updatedTransaction = {
            ...transactions[index],
            ...data,
            id, // Ensure ID is not overwritten
            updatedAt: new Date().toISOString()
        };
        transactions[index] = updatedTransaction;
        return updatedTransaction;
    }
    // Delete transaction
    static deleteTransaction(id) {
        const index = transactions.findIndex(t => t.id === id);
        if (index === -1)
            return false;
        transactions.splice(index, 1);
        return true;
    }
    // 根据类型获取交易
    static getTransactionsByType(type) {
        return transactions.filter(t => t.type === type);
    }
    // 根据分类获取交易
    static getTransactionsByCategory(category) {
        return transactions.filter(t => t.category === category);
    }
    // 检查交易是否重复
    static isDuplicateTransaction(transactionData) {
        return transactions.some(existing => existing.description === transactionData.description &&
            existing.amount === transactionData.amount &&
            existing.date === transactionData.date &&
            existing.cardName === transactionData.cardName);
    }
    // 批量检查重复交易
    static checkDuplicates(transactionsData) {
        const unique = [];
        const duplicates = [];
        for (const transactionData of transactionsData) {
            if (this.isDuplicateTransaction(transactionData)) {
                duplicates.push(transactionData);
            }
            else {
                unique.push(transactionData);
            }
        }
        return { unique, duplicates };
    }
    // 获取财务统计
    static getFinancialStats() {
        // 收入：type为income且金额为正数
        const totalIncome = transactions
            .filter(t => t.type === 'income' && t.amount > 0)
            .reduce((sum, t) => sum + t.amount, 0);
        // 支出：type为expense且金额为正数（普通支出）
        const totalExpenses = transactions
            .filter(t => t.type === 'expense' && t.amount > 0)
            .reduce((sum, t) => sum + t.amount, 0);
        // 退款：type为expense且金额为负数（退款）
        const totalRefunds = Math.abs(transactions
            .filter(t => t.type === 'expense' && t.amount < 0)
            .reduce((sum, t) => sum + t.amount, 0));
        // 净支出 = 总支出 - 退款
        const netExpenses = totalExpenses - totalRefunds;
        // 净余额 = 收入 - 净支出
        const balance = totalIncome - netExpenses;
        const savingsRate = totalIncome > 0 ? (balance / totalIncome) * 100 : 0;
        return {
            totalIncome,
            totalExpenses,
            totalRefunds,
            netExpenses,
            balance,
            savingsRate: Math.round(savingsRate * 100) / 100,
            transactionCount: transactions.length
        };
    }
    // 获取分类统计
    static getCategoryStats() {
        const categoryMap = new Map();
        transactions.forEach(transaction => {
            const category = transaction.category;
            if (!categoryMap.has(category)) {
                categoryMap.set(category, { income: 0, expense: 0, refund: 0, count: 0 });
            }
            const stats = categoryMap.get(category);
            stats.count++;
            if (transaction.type === 'income') {
                stats.income += transaction.amount;
            }
            else if (transaction.type === 'expense') {
                if (transaction.amount > 0) {
                    stats.expense += transaction.amount; // 普通支出
                }
                else {
                    stats.refund += Math.abs(transaction.amount); // 退款
                }
            }
        });
        return Array.from(categoryMap.entries()).map(([category, stats]) => ({
            category,
            income: stats.income,
            expense: stats.expense,
            refund: stats.refund,
            netAmount: stats.income - stats.expense + stats.refund,
            transactionCount: stats.count
        })).sort((a, b) => (b.expense - b.refund) - (a.expense - a.refund));
    }
    // 获取信用卡统计
    static getCardStats() {
        const cardMap = new Map();
        transactions.forEach(transaction => {
            const cardName = transaction.cardName || '未分类';
            if (!cardMap.has(cardName)) {
                cardMap.set(cardName, { income: 0, expense: 0, refund: 0, count: 0 });
            }
            const stats = cardMap.get(cardName);
            stats.count++;
            if (transaction.type === 'income') {
                stats.income += transaction.amount;
            }
            else if (transaction.type === 'expense') {
                if (transaction.amount > 0) {
                    stats.expense += transaction.amount; // 普通支出
                }
                else {
                    stats.refund += Math.abs(transaction.amount); // 退款
                }
            }
        });
        return Array.from(cardMap.entries()).map(([cardName, stats]) => ({
            cardName,
            income: stats.income,
            expense: stats.expense,
            refund: stats.refund,
            netAmount: stats.income - stats.expense + stats.refund,
            transactionCount: stats.count
        })).sort((a, b) => (b.expense - b.refund) - (a.expense - a.refund));
    }
    // 获取月度趋势
    static getMonthlyTrends() {
        const monthlyMap = new Map();
        transactions.forEach(transaction => {
            const date = new Date(transaction.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthlyMap.has(monthKey)) {
                monthlyMap.set(monthKey, { income: 0, expense: 0, refund: 0, count: 0 });
            }
            const stats = monthlyMap.get(monthKey);
            stats.count++;
            if (transaction.type === 'income') {
                stats.income += transaction.amount;
            }
            else if (transaction.type === 'expense') {
                if (transaction.amount > 0) {
                    stats.expense += transaction.amount; // 普通支出
                }
                else {
                    stats.refund += Math.abs(transaction.amount); // 退款
                }
            }
        });
        return Array.from(monthlyMap.entries()).map(([month, stats]) => ({
            month,
            income: stats.income,
            expense: stats.expense,
            refund: stats.refund,
            netAmount: stats.income - stats.expense + stats.refund,
            transactionCount: stats.count
        })).sort((a, b) => a.month.localeCompare(b.month));
    }
    // 获取AI置信度分析
    static getConfidenceAnalysis() {
        // 模拟置信度数据（实际应该从AI分类结果中获取）
        const confidenceRanges = [
            { range: '90-100%', count: 0, percentage: 0 },
            { range: '80-89%', count: 0, percentage: 0 },
            { range: '70-79%', count: 0, percentage: 0 },
            { range: '60-69%', count: 0, percentage: 0 },
            { range: '50-59%', count: 0, percentage: 0 },
            { range: '0-49%', count: 0, percentage: 0 }
        ];
        // 这里应该从实际的AI分类结果中获取置信度
        // 目前使用模拟数据
        const totalTransactions = transactions.length;
        if (totalTransactions > 0) {
            // 模拟置信度分布
            confidenceRanges[1].count = Math.floor(totalTransactions * 0.4); // 80-89%
            confidenceRanges[2].count = Math.floor(totalTransactions * 0.3); // 70-79%
            confidenceRanges[3].count = Math.floor(totalTransactions * 0.2); // 60-69%
            confidenceRanges[4].count = Math.floor(totalTransactions * 0.1); // 50-59%
            confidenceRanges.forEach(range => {
                range.percentage = totalTransactions > 0 ? (range.count / totalTransactions) * 100 : 0;
            });
        }
        return {
            confidenceRanges,
            averageConfidence: 75, // 模拟平均置信度
            totalTransactions,
            highConfidenceCount: confidenceRanges[0].count + confidenceRanges[1].count,
            lowConfidenceCount: confidenceRanges[4].count + confidenceRanges[5].count
        };
    }
}
exports.TransactionService = TransactionService;
//# sourceMappingURL=transactionService.js.map