import { Transaction, CreateTransactionRequest, UpdateTransactionRequest } from '../models/Transaction';
export declare class TransactionService {
    static getAllTransactions(): Transaction[];
    static getTransactionById(id: string): Transaction | null;
    static createTransaction(data: CreateTransactionRequest): Transaction;
    static updateTransaction(id: string, data: UpdateTransactionRequest): Transaction | null;
    static deleteTransaction(id: string): boolean;
    static getTransactionsByType(type: 'income' | 'expense'): Transaction[];
    static getTransactionsByCategory(category: string): Transaction[];
    static isDuplicateTransaction(transactionData: CreateTransactionRequest): boolean;
    static checkDuplicates(transactionsData: CreateTransactionRequest[]): {
        unique: CreateTransactionRequest[];
        duplicates: CreateTransactionRequest[];
    };
    static getFinancialStats(): {
        totalIncome: number;
        totalExpenses: number;
        totalRefunds: number;
        netExpenses: number;
        balance: number;
        savingsRate: number;
        transactionCount: number;
    };
    static getCategoryStats(): {
        category: string;
        income: number;
        expense: number;
        refund: number;
        netAmount: number;
        transactionCount: number;
    }[];
    static getCardStats(): {
        cardName: string;
        income: number;
        expense: number;
        refund: number;
        netAmount: number;
        transactionCount: number;
    }[];
    static getMonthlyTrends(): {
        month: string;
        income: number;
        expense: number;
        refund: number;
        netAmount: number;
        transactionCount: number;
    }[];
    static getConfidenceAnalysis(): {
        confidenceRanges: {
            range: string;
            count: number;
            percentage: number;
        }[];
        averageConfidence: number;
        totalTransactions: number;
        highConfidenceCount: number;
        lowConfidenceCount: number;
    };
}
//# sourceMappingURL=transactionService.d.ts.map