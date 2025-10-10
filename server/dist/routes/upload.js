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
// Configure multer for file upload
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
            cb(new Error('Only CSV and Excel file formats are supported'));
        }
    },
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    }
});
// Ensure uploads directory exists
const fs_1 = __importDefault(require("fs"));
if (!fs_1.default.existsSync('uploads')) {
    fs_1.default.mkdirSync('uploads');
}
// Upload and parse file
router.post('/parse', upload.single('file'), async (req, res) => {
    let filePath = '';
    try {
        console.log('Received file upload request');
        console.log('Request file:', req.file);
        if (!req.file) {
            console.log('No file received');
            return res.status(400).json({
                success: false,
                message: 'Please select a file to upload'
            });
        }
        filePath = req.file.path;
        const fileExtension = path_1.default.extname(req.file.originalname).toLowerCase();
        const cardName = req.body.cardName;
        console.log('File path:', filePath);
        console.log('File extension:', fileExtension);
        console.log('Credit card name:', cardName);
        let parsedTransactions = [];
        // Parse based on file type
        if (fileExtension === '.csv') {
            parsedTransactions = await fileParserService_1.FileParserService.parseCSV(filePath, cardName);
        }
        else if (fileExtension === '.xlsx' || fileExtension === '.xls') {
            parsedTransactions = await fileParserService_1.FileParserService.parseExcel(filePath, cardName);
        }
        else {
            throw new Error('Unsupported file format');
        }
        if (parsedTransactions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid transaction records found in the file'
            });
        }
        res.json({
            success: true,
            data: {
                transactions: parsedTransactions,
                total: parsedTransactions.length
            },
            message: `Successfully parsed ${parsedTransactions.length} transaction records`
        });
    }
    catch (error) {
        console.error('File parsing failed:', error);
        res.status(500).json({
            success: false,
            message: 'File parsing failed',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
    finally {
        // Clean up temporary files
        if (filePath) {
            fileParserService_1.FileParserService.cleanupFile(filePath);
        }
    }
});
// AI classify transactions
router.post('/classify', async (req, res) => {
    try {
        const { transactions } = req.body;
        if (!Array.isArray(transactions) || transactions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide transaction data to classify'
            });
        }
        const classificationResults = await aiClassificationService_1.AIClassificationService.classifyTransactions(transactions);
        // Merge original transaction data with classification results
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
            message: `Successfully classified ${classifiedTransactions.length} transaction records`
        });
    }
    catch (error) {
        console.error('AI classification failed:', error);
        res.status(500).json({
            success: false,
            message: 'AI classification failed',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Batch import transactions
router.post('/import', async (req, res) => {
    try {
        const { transactions } = req.body;
        if (!Array.isArray(transactions) || transactions.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide transaction data to import'
            });
        }
        // Prepare transaction data
        const transactionDataList = [];
        const validationErrors = [];
        for (const transactionData of transactions) {
            // Validate required fields
            if (!transactionData.description || !transactionData.amount || !transactionData.type || !transactionData.category || !transactionData.date) {
                validationErrors.push({
                    transaction: transactionData,
                    error: 'Missing required fields'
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
        // Check for duplicate transactions
        const { unique, duplicates } = transactionService_1.TransactionService.checkDuplicates(transactionDataList);
        console.log(`Deduplication result: Total transactions ${transactions.length}, Unique transactions ${unique.length}, Duplicate transactions ${duplicates.length}`);
        // Import unique transactions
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
                    error: error instanceof Error ? error.message : 'Import failed'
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
            message: `Import completed: Success ${importedTransactions.length}, Duplicates ${duplicates.length}, Failed ${validationErrors.length + importErrors.length}`
        });
    }
    catch (error) {
        console.error('Batch import failed:', error);
        res.status(500).json({
            success: false,
            message: 'Batch import failed',
            error: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Get supported file formats
router.get('/formats', (req, res) => {
    res.json({
        success: true,
        data: {
            supportedFormats: ['.csv', '.xlsx', '.xls'],
            maxFileSize: '10MB',
            sampleFormat: {
                csv: ['Date,Description,Amount', '2024-01-01,Salary,5000', '2024-01-02,Grocery Shopping,-200'],
                excel: 'Excel file should contain Date, Description, Amount columns'
            }
        },
        message: 'Get supported file formats'
    });
});
exports.default = router;
//# sourceMappingURL=upload.js.map