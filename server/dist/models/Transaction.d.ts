export interface Transaction {
    id: string;
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
    cardName?: string;
    createdAt: string;
    updatedAt: string;
}
export interface CreateTransactionRequest {
    description: string;
    amount: number;
    type: 'income' | 'expense';
    category: string;
    date: string;
    cardName?: string;
}
export interface UpdateTransactionRequest extends Partial<CreateTransactionRequest> {
    id: string;
}
//# sourceMappingURL=Transaction.d.ts.map