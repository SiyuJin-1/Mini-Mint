"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const transactionService_1 = require("../services/transactionService");
const router = express_1.default.Router();
// 获取所有交易
router.get('/', (req, res) => {
    try {
        const transactions = transactionService_1.TransactionService.getAllTransactions();
        res.json({
            success: true,
            data: transactions,
            message: '交易列表获取成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '获取交易列表失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 根据ID获取交易
router.get('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const transaction = transactionService_1.TransactionService.getTransactionById(id);
        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: '交易不存在'
            });
        }
        res.json({
            success: true,
            data: transaction,
            message: '交易详情获取成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '获取交易详情失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 创建新交易
router.post('/', (req, res) => {
    try {
        const transactionData = req.body;
        // 验证必填字段
        if (!transactionData.description || !transactionData.amount || !transactionData.type || !transactionData.category || !transactionData.date) {
            return res.status(400).json({
                success: false,
                message: '缺少必填字段'
            });
        }
        // 验证金额
        if (typeof transactionData.amount !== 'number' || transactionData.amount === 0) {
            return res.status(400).json({
                success: false,
                message: '金额必须是非零数字'
            });
        }
        // 验证类型
        if (!['income', 'expense'].includes(transactionData.type)) {
            return res.status(400).json({
                success: false,
                message: '类型必须是 income 或 expense'
            });
        }
        const newTransaction = transactionService_1.TransactionService.createTransaction(transactionData);
        res.status(201).json({
            success: true,
            data: newTransaction,
            message: '交易创建成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '创建交易失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 更新交易
router.put('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body, id };
        const updatedTransaction = transactionService_1.TransactionService.updateTransaction(id, updateData);
        if (!updatedTransaction) {
            return res.status(404).json({
                success: false,
                message: '交易不存在'
            });
        }
        res.json({
            success: true,
            data: updatedTransaction,
            message: '交易更新成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '更新交易失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 删除交易
router.delete('/:id', (req, res) => {
    try {
        const { id } = req.params;
        const deleted = transactionService_1.TransactionService.deleteTransaction(id);
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: '交易不存在'
            });
        }
        res.json({
            success: true,
            message: '交易删除成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '删除交易失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 获取财务统计
router.get('/stats/summary', (req, res) => {
    try {
        const stats = transactionService_1.TransactionService.getFinancialStats();
        res.json({
            success: true,
            data: stats,
            message: '财务统计获取成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '获取财务统计失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 根据类型获取交易
router.get('/type/:type', (req, res) => {
    try {
        const { type } = req.params;
        if (!['income', 'expense'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: '类型必须是 income 或 expense'
            });
        }
        const transactions = transactionService_1.TransactionService.getTransactionsByType(type);
        res.json({
            success: true,
            data: transactions,
            message: '按类型获取交易成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '按类型获取交易失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 获取分类统计
router.get('/stats/categories', (req, res) => {
    try {
        const stats = transactionService_1.TransactionService.getCategoryStats();
        res.json({
            success: true,
            data: stats,
            message: '分类统计获取成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '获取分类统计失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 获取信用卡统计
router.get('/stats/cards', (req, res) => {
    try {
        const stats = transactionService_1.TransactionService.getCardStats();
        res.json({
            success: true,
            data: stats,
            message: '信用卡统计获取成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '获取信用卡统计失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 获取月度趋势
router.get('/stats/trends', (req, res) => {
    try {
        const trends = transactionService_1.TransactionService.getMonthlyTrends();
        res.json({
            success: true,
            data: trends,
            message: '月度趋势获取成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '获取月度趋势失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 获取AI置信度分析
router.get('/stats/confidence', (req, res) => {
    try {
        const analysis = transactionService_1.TransactionService.getConfidenceAnalysis();
        res.json({
            success: true,
            data: analysis,
            message: 'AI置信度分析获取成功'
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: '获取AI置信度分析失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
exports.default = router;
//# sourceMappingURL=transactions.js.map