"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileParserService = void 0;
const fs = __importStar(require("fs"));
const csv_parser_1 = __importDefault(require("csv-parser"));
const XLSX = __importStar(require("xlsx"));
class FileParserService {
    // Parse CSV file
    static async parseCSV(filePath, cardName) {
        return new Promise((resolve, reject) => {
            const results = [];
            fs.createReadStream(filePath)
                .pipe((0, csv_parser_1.default)())
                .on('data', (data) => {
                // 尝试不同的列名映射
                const transaction = this.mapCSVRowToTransaction(data, cardName);
                if (transaction) {
                    results.push(transaction);
                }
            })
                .on('end', () => {
                resolve(results);
            })
                .on('error', (error) => {
                reject(error);
            });
        });
    }
    // 解析Excel文件
    static async parseExcel(filePath, cardName) {
        try {
            const workbook = XLSX.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const data = XLSX.utils.sheet_to_json(worksheet);
            const results = [];
            for (const row of data) {
                const transaction = this.mapExcelRowToTransaction(row, cardName);
                if (transaction) {
                    results.push(transaction);
                }
            }
            return results;
        }
        catch (error) {
            throw new Error(`Excel parsing failed: ${error}`);
        }
    }
    // Map CSV row to transaction object
    static mapCSVRowToTransaction(row, cardName) {
        // Debug: print raw row data
        console.log('Parsing row data:', JSON.stringify(row, null, 2));
        // Try different column name combinations
        const possibleMappings = [
            // User-specified format (highest priority)
            { date: 'date', description: 'name', amount: 'amount' },
            { date: 'Date', description: 'Name', amount: 'Amount' },
            { date: 'DATE', description: 'NAME', amount: 'AMOUNT' },
            // Standard bank format
            { date: '日期', description: '描述', amount: '金额' },
            { date: 'Date', description: 'Description', amount: 'Amount' },
            { date: '交易日期', description: '交易描述', amount: '交易金额' },
            { date: 'date', description: 'description', amount: 'amount' },
            { date: 'DATE', description: 'DESCRIPTION', amount: 'AMOUNT' },
            // Credit card format
            { date: '交易时间', description: '商户名称', amount: '交易金额' },
            { date: '消费日期', description: '消费商户', amount: '消费金额' },
            { date: '记账日期', description: '摘要', amount: '金额' },
            // More possible column names
            { date: '时间', description: '内容', amount: '费用' },
            { date: 'Time', description: 'Content', amount: 'Cost' },
            { date: '交易日期', description: '交易内容', amount: '交易金额' },
            { date: '日期', description: '内容', amount: '金额' },
            { date: 'date', description: 'content', amount: 'cost' },
        ];
        for (const mapping of possibleMappings) {
            console.log(`尝试映射: ${mapping.date}, ${mapping.description}, ${mapping.amount}`);
            console.log(`行数据: ${row[mapping.date]}, ${row[mapping.description]}, ${row[mapping.amount]}`);
            if (row[mapping.date] && row[mapping.description] && row[mapping.amount]) {
                const description = String(row[mapping.description]).trim();
                // 检查是否为信用卡还款条目（在解析金额之前检查）
                if (this.isPaymentEntry(description, 0)) {
                    console.log(`跳过还款条目: ${description}`);
                    return null;
                }
                const amount = this.parseAmount(row[mapping.amount], description, cardName);
                console.log(`解析金额: ${row[mapping.amount]} -> ${amount}`);
                if (amount !== null && amount !== 0) {
                    const result = {
                        description: description,
                        amount: amount,
                        date: this.parseDate(row[mapping.date]),
                        rawData: row
                    };
                    console.log('成功解析交易:', result);
                    return result;
                }
            }
        }
        console.log('未能解析该行数据');
        return null;
    }
    // 映射Excel行到交易对象
    static mapExcelRowToTransaction(row, cardName) {
        // 与CSV相同的映射逻辑
        return this.mapCSVRowToTransaction(row, cardName);
    }
    // 解析金额
    static parseAmount(amountStr, description, cardName) {
        if (typeof amountStr === 'number') {
            return this.normalizeAmount(amountStr, description, cardName);
        }
        if (typeof amountStr !== 'string') {
            return null;
        }
        // 移除货币符号、空格、逗号等
        const cleaned = amountStr.replace(/[¥$€£,\s]/g, '').trim();
        // 如果为空字符串，返回null
        if (cleaned === '') {
            return null;
        }
        // 尝试解析数字
        const parsed = parseFloat(cleaned);
        if (isNaN(parsed)) {
            console.log(`无法解析金额: "${amountStr}" -> "${cleaned}"`);
            return null;
        }
        const normalized = this.normalizeAmount(parsed, description, cardName);
        console.log(`成功解析金额: "${amountStr}" -> ${parsed} -> ${normalized} (${cardName}, ${description})`);
        return normalized;
    }
    // 智能金额标准化（支出为正数，退款为负数）
    static normalizeAmount(amount, description, cardName) {
        // 不同信用卡的原始符号规则
        const cardRules = {
            'boa_credit': { expensePositive: false }, // BOA信用卡：支出为负
            'boa_credit_siyu': { expensePositive: false }, // 思羽BOA信用卡：支出为负
            'chase_freedom': { expensePositive: false }, // Chase Freedom：支出为负
            'chase_sapphire': { expensePositive: false }, // Chase Sapphire：支出为负
            'uar': { expensePositive: false }, // UAR：支出为负
            'amex_platinum': { expensePositive: false }, // AMEX Platinum：支出为负
            'amex_hilton': { expensePositive: false }, // AMEX Hilton：支出为负
            'chase_checking': { expensePositive: true }, // Chase checking：支出为正
            'venmo': { expensePositive: true }, // Venmo：支出为正
            'us_bank_checking': { expensePositive: true }, // US bank checking：支出为正
        };
        const rule = cardRules[cardName || ''] || { expensePositive: false };
        const desc = description.toLowerCase();
        // 检测退款关键词
        const refundKeywords = [
            'refund', 'return', 'credit', 'adjustment', 'reversal', 'void',
            '退款', '返还', '调整', '撤销', '取消', 'credit adjustment',
            'return credit', 'refund credit', 'chargeback', 'dispute'
        ];
        const isRefund = refundKeywords.some(keyword => desc.includes(keyword));
        // 检测收入关键词
        const incomeKeywords = [
            'deposit', 'salary', 'payroll', 'bonus', 'dividend', 'interest',
            '收入', '工资', '奖金', '分红', '利息', '存款', '转账收入'
        ];
        const isIncome = incomeKeywords.some(keyword => desc.includes(keyword));
        // 根据交易类型和原始规则进行转换
        if (isRefund) {
            // 退款：统一为负数
            return -Math.abs(amount);
        }
        else if (isIncome) {
            // 收入：统一为正数
            return Math.abs(amount);
        }
        else {
            // 普通支出：根据原始规则转换
            if (rule.expensePositive) {
                // 原始规则：支出为正
                return Math.abs(amount);
            }
            else {
                // 原始规则：支出为负，转换为正数
                return Math.abs(amount);
            }
        }
    }
    // 检查是否为信用卡还款条目
    static isPaymentEntry(description, amount) {
        const paymentKeywords = [
            'payment thank you', 'thank you payment', 'payment received',
            'automatic payment', 'online payment', 'mobile payment',
            'web automtc', 'web automatic', 'auto payment',
            'paypal payment', 'venmo payment', 'zelle payment',
            '还款', '支付', '转账', '信用卡还款', '账单还款',
            'payment', 'thank you', 'paypal', 'venmo', 'zelle', 'transfer'
        ];
        const desc = description.toLowerCase();
        // 更精确的匹配逻辑
        const isPayment = paymentKeywords.some(keyword => {
            const keywordLower = keyword.toLowerCase();
            // 对于多词关键词，要求完整匹配
            if (keywordLower.includes(' ')) {
                return desc.includes(keywordLower);
            }
            // 对于单词关键词，要求是独立的词
            return new RegExp(`\\b${keywordLower}\\b`).test(desc);
        });
        // 额外的检查：如果描述包含"payment"但同时也包含其他业务关键词，可能不是还款
        if (desc.includes('payment') && !desc.includes('thank you')) {
            const businessKeywords = [
                'purchase', 'sale', 'order', 'subscription', 'fee', 'charge',
                '购买', '销售', '订单', '订阅', '费用', '收费'
            ];
            const hasBusinessContext = businessKeywords.some(keyword => desc.includes(keyword));
            if (hasBusinessContext) {
                return false; // 这可能是业务支付，不是信用卡还款
            }
        }
        return isPayment;
    }
    // 解析日期
    static parseDate(dateStr) {
        if (typeof dateStr === 'number') {
            // Excel日期序列号
            const date = new Date((dateStr - 25569) * 86400 * 1000);
            return date.toISOString().split('T')[0];
        }
        if (typeof dateStr !== 'string') {
            return new Date().toISOString().split('T')[0];
        }
        // 尝试不同的日期格式
        const dateFormats = [
            /^\d{4}-\d{2}-\d{2}$/, // YYYY-MM-DD
            /^\d{2}\/\d{2}\/\d{4}$/, // MM/DD/YYYY
            /^\d{4}\/\d{2}\/\d{2}$/, // YYYY/MM/DD
            /^\d{2}-\d{2}-\d{4}$/, // MM-DD-YYYY
        ];
        for (const format of dateFormats) {
            if (format.test(dateStr)) {
                const date = new Date(dateStr);
                if (!isNaN(date.getTime())) {
                    return date.toISOString().split('T')[0];
                }
            }
        }
        // 如果无法解析，返回当前日期
        return new Date().toISOString().split('T')[0];
    }
    // 清理临时文件
    static cleanupFile(filePath) {
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        catch (error) {
            console.error('清理文件失败:', error);
        }
    }
}
exports.FileParserService = FileParserService;
//# sourceMappingURL=fileParserService.js.map