export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  cardName?: string; // 信用卡名称
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionRequest {
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  cardName?: string; // 信用卡名称
}

export interface UpdateTransactionRequest extends Partial<CreateTransactionRequest> {
  id: string;
}
