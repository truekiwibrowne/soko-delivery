export type PaymentMethod = 'cash' | 'mpesa' | 'mtn_momo' | 'airtel_money' | 'orange_money';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'delivering'
  | 'delivered'
  | 'cancelled';

export interface TenantConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description?: string;
  logoUrl: string;
  bannerUrl: string;
  primaryColor: string;
  secondaryColor: string;
  currency: string;
  currencySymbol: string;
  phone: string;
  whatsappNumber: string;
  address: string;
  active: boolean;
  ownerId: string;
  createdAt: Date;
}

export interface DayHours {
  open: string;
  close: string;
  closed: boolean;
}

export interface TenantSettings {
  openingHours: Record<string, DayHours>;
  deliveryFee: number;
  minimumOrder: number;
  estimatedDeliveryTime: number;
  paymentMethods: PaymentMethod[];
  deliveryRadius: number;
  autoConfirm: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  sortOrder: number;
  active: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl: string;
  available: boolean;
  preparationTime: number;
  sortOrder: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  address: string;
  notes: string;
}

export interface Order {
  id: string;
  tenantId: string;
  orderNumber: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  customer: CustomerInfo;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VendorAccount {
  uid: string;
  tenantId: string;
  tenantName: string;
  role: 'owner' | 'staff';
  name: string;
  email: string;
}

export const AFRICAN_CURRENCIES = [
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling' },
  { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling' },
  { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling' },
  { code: 'RWF', symbol: 'RF',  name: 'Rwandan Franc' },
  { code: 'ETB', symbol: 'Br',  name: 'Ethiopian Birr' },
  { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi' },
  { code: 'NGN', symbol: '₦',   name: 'Nigerian Naira' },
  { code: 'ZAR', symbol: 'R',   name: 'South African Rand' },
  { code: 'XOF', symbol: 'CFA', name: 'West African CFA Franc' },
  { code: 'MWK', symbol: 'MK',  name: 'Malawian Kwacha' },
  { code: 'ZMW', symbol: 'ZK',  name: 'Zambian Kwacha' },
  { code: 'USD', symbol: '$',   name: 'US Dollar' },
] as const;

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash:         '💵 Cash on Delivery',
  mpesa:        '📱 M-Pesa',
  mtn_momo:     '📱 MTN Mobile Money',
  airtel_money: '📱 Airtel Money',
  orange_money: '📱 Orange Money',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending:    'Pending',
  confirmed:  'Confirmed',
  preparing:  'Preparing',
  ready:      'Ready',
  delivering: 'Out for Delivery',
  delivered:  'Delivered',
  cancelled:  'Cancelled',
};

export const ORDER_STATUS_NEXT: Partial<Record<OrderStatus, OrderStatus>> = {
  pending:    'confirmed',
  confirmed:  'preparing',
  preparing:  'ready',
  ready:      'delivering',
  delivering: 'delivered',
};
