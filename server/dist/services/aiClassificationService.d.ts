import { ParsedTransaction } from './fileParserService';
export interface ClassificationResult {
    category: string;
    type: 'income' | 'expense';
    confidence: number;
    reasoning: string;
}
export declare class AIClassificationService {
    private static openai;
    private static initializeOpenAI;
    static classifyTransaction(transaction: ParsedTransaction): Promise<ClassificationResult>;
    static classifyTransactions(transactions: ParsedTransaction[]): Promise<ClassificationResult[]>;
    private static buildClassificationPrompt;
    private static parseAIResponse;
    private static fallbackClassification;
}
//# sourceMappingURL=aiClassificationService.d.ts.map