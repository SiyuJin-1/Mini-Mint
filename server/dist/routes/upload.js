"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fileParserService_1 = require("../services/fileParserService");
const aiClassificationService_1 = require("../services/aiClassificationService");
const transactionService_1 = require("../services/transactionService");
const router = express_1.default.Router();
// 配置multer用于文件上传
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path_1.default.extname(file.originalname));
    }
});
const upload = (0, multer_1.default)({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedTypes = ['.csv', '.xlsx', '.xls'];
        const ext = path_1.default.extname(file.originalname).toLowerCase();
        if (allowedTypes.includes(ext)) {
            cb(null, true);
        }
        else {
            cb(new Error('只支持CSV和Excel文件格式'));
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB限制
    }
});
// 确保uploads目录存在
const fs_1 = __importDefault(require("fs"));
if (!fs_1.default.existsSync('uploads')) {
    fs_1.default.mkdirSync('uploads');
}
// 上传并解析文件
router.post('/parse', upload.single('file'), async (req, res) => {
    let filePath = '';
    try {
        console.log('收到文件上传请求');
        console.log('请求文件:', req.file);
        if (!req.file) {
            console.log('没有收到文件');
            return res.status(400).json({
                success: false,
                message: '请选择要上传的文件'
            });
        }
        filePath = req.file.path;
        const fileExtension = path_1.default.extname(req.file.originalname).toLowerCase();
        const cardName = req.body.cardName;
        console.log('文件路径:', filePath);
        console.log('文件扩展名:', fileExtension);
        console.log('信用卡名称:', cardName);
        let parsedTransactions = [];
        // 根据文件类型解析
        if (fileExtension === '.csv') {
            parsedTransactions = await fileParserService_1.FileParserService.parseCSV(filePath, cardName);
        }
        else if (fileExtension === '.xlsx' || fileExtension === '.xls') {
            parsedTransactions = await fileParserService_1.FileParserService.parseExcel(filePath, cardName);
        }
        else {
            throw new Error('不支持的文件格式');
        }
        if (parsedTransactions.length === 0) {
            return res.status(400).json({
                success: false,
                message: '文件中没有找到有效的交易记录'
            });
        }
        res.json({
            success: true,
            data: {
                transactions: parsedTransactions,
                total: parsedTransactions.length
            },
            message: `成功解析 ${parsedTransactions.length} 条交易记录`
        });
    }
    catch (error) {
        console.error('文件解析失败:', error);
        res.status(500).json({
            success: false,
            message: '文件解析失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
    finally {
        // 清理临时文件
        if (filePath) {
            fileParserService_1.FileParserService.cleanupFile(filePath);
        }
    }
});
// AI分类交易
router.post('/classify', async (req, res) => {
    try {
        const { transactions } = req.body;
        if (!Array.isArray(transactions) || transactions.length === 0) {
            return res.status(400).json({
                success: false,
                message: '请提供要分类的交易数据'
            });
        }
        const classificationResults = await aiClassificationService_1.AIClassificationService.classifyTransactions(transactions);
        // 合并原始交易数据和分类结果
        const classifiedTransactions = transactions.map((transaction, index) => ({
            ...transaction,
            classification: classificationResults[index]
        }));
        res.json({
            success: true,
            data: {
                transactions: classifiedTransactions,
                total: classifiedTransactions.length
            },
            message: `成功分类 ${classifiedTransactions.length} 条交易记录`
        });
    }
    catch (error) {
        console.error('AI分类失败:', error);
        res.status(500).json({
            success: false,
            message: 'AI分类失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 批量导入交易
router.post('/import', async (req, res) => {
    try {
        const { transactions } = req.body;
        if (!Array.isArray(transactions) || transactions.length === 0) {
            return res.status(400).json({
                success: false,
                message: '请提供要导入的交易数据'
            });
        }
        // 准备交易数据
        const transactionDataList = [];
        const validationErrors = [];
        for (const transactionData of transactions) {
            // 验证必要字段
            if (!transactionData.description || !transactionData.amount || !transactionData.type || !transactionData.category || !transactionData.date) {
                validationErrors.push({
                    transaction: transactionData,
                    error: '缺少必要字段'
                });
                continue;
            }
            transactionDataList.push({
                description: transactionData.description,
                amount: parseFloat(transactionData.amount),
                type: transactionData.type,
                category: transactionData.category,
                date: transactionData.date,
                cardName: transactionData.cardName
            });
        }
        // 检查重复交易
        const { unique, duplicates } = transactionService_1.TransactionService.checkDuplicates(transactionDataList);
        console.log(`去重结果: 总交易 ${transactions.length} 条，唯一交易 ${unique.length} 条，重复交易 ${duplicates.length} 条`);
        // 导入唯一交易
        const importedTransactions = [];
        const importErrors = [];
        for (const transactionData of unique) {
            try {
                const newTransaction = transactionService_1.TransactionService.createTransaction(transactionData);
                importedTransactions.push(newTransaction);
            }
            catch (error) {
                importErrors.push({
                    transaction: transactionData,
                    error: error instanceof Error ? error.message : '导入失败'
                });
            }
        }
        res.json({
            success: true,
            data: {
                imported: importedTransactions,
                duplicates: duplicates,
                validationErrors: validationErrors,
                importErrors: importErrors,
                total: transactions.length,
                unique: unique.length,
                duplicateCount: duplicates.length,
                successCount: importedTransactions.length,
                errorCount: validationErrors.length + importErrors.length
            },
            message: `导入完成: 成功 ${importedTransactions.length} 条，重复 ${duplicates.length} 条，失败 ${validationErrors.length + importErrors.length} 条`
        });
    }
    catch (error) {
        console.error('批量导入失败:', error);
        res.status(500).json({
            success: false,
            message: '批量导入失败',
            error: error instanceof Error ? error.message : '未知错误'
        });
    }
});
// 获取支持的文件格式
router.get('/formats', (req, res) => {
    res.json({
        success: true,
        data: {
            supportedFormats: ['.csv', '.xlsx', '.xls'],
            maxFileSize: '10MB',
            sampleFormat: {
                csv: ['日期,描述,金额', '2024-01-01,工资,5000', '2024-01-02,超市购物,-200'],
                excel: 'Excel文件应包含日期、描述、金额列'
            }
        },
        message: '获取支持的文件格式'
    });
});
exports.default = router;
//# sourceMappingURL=upload.js.map