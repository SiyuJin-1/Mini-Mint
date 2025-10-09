export interface ParsedTransaction {
    description: string;
    amount: number;
    date: string;
    rawData: any;
}
export declare class FileParserService {
    static parseCSV(filePath: string, cardName?: string): Promise<ParsedTransaction[]>;
    static parseExcel(filePath: string, cardName?: string): Promise<ParsedTransaction[]>;
    private static mapCSVRowToTransaction;
    private static mapExcelRowToTransaction;
    private static parseAmount;
    private static normalizeAmount;
    private static isPaymentEntry;
    private static parseDate;
    static cleanupFile(filePath: string): void;
}
//# sourceMappingURL=fileParserService.d.ts.map