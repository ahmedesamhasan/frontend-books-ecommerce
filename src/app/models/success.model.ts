
export interface PaymentVerificationResult {
  success: boolean;
  orderId?: string;
  amount?: number;
  message?: string;
  [key: string]: any;
}
