export type OrderItemStatus = 'matched' | 'pending';

export interface OrderItem {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: OrderItemStatus;
  /** True only for synthetic demo data used in non-default lifecycle scenarios */
  isDemoEstimate?: boolean;
}

export interface OrderPayer {
  name: string;
  inn: string;
  kpp: string;
  address: string;
  email: string;
  isFictional: boolean;
  note: string;
}

export interface OrderInvoice {
  number: string;
  filename: string;
  url: string;
  isTraining: boolean;
  note: string;
}

export interface OrderData {
  number: string;
  paymentStatus: 'unpaid' | 'paid';
  processedCount: number;
  totalCount: number;
  currency: string;
  totalKopecks: number;
  payer: OrderPayer;
  invoice: OrderInvoice;
  items: OrderItem[];
}

export type OrderStageId =
  | 'received'
  | 'matching'
  | 'awaiting_approval'
  | 'awaiting_payment'
  | 'paid_shipping';

export type PaymentStateId = 'not_issued' | 'unpaid' | 'paid';

export interface OrderStageConfig {
  id: OrderStageId;
  shortLabel: string;
  title: string;
  description: string;
  buyerActionRequired: boolean;
  buyerActionTitle: string;
  buyerActionText: string;
  paymentState: PaymentStateId;
  paymentLabel: string;
  paymentHint: string;
  invoiceAvailable: boolean;
  invoiceHint: string;
  isOriginalData: boolean;
  scenarioNote?: string;
}
