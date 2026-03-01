export enum WithdrawalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface Withdrawal {
  id: string;
  amount: number;
  currency: string;
  destination: string;
  createdAt: string;
  updatedAt: string;
  status: WithdrawalStatus;
}
