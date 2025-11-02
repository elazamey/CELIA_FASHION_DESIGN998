// أنواع بيانات Checkout وPayment - Celia Fashion

export interface ShippingAddress {
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentMethod {
  type: 'cash_on_delivery' | 'credit_card' | 'debit_card' | 'paypal' | 'apple_pay' | 'google_pay';
  cardDetails?: {
    cardNumber?: string;
    cardHolder?: string;
    expiryMonth?: string;
    expiryYear?: string;
    cvv?: string;
    brand?: string;
    lastFour?: string;
  };
}

export interface CheckoutFormData {
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  saveAddress?: boolean;
  customerNotes?: string;
}

export interface OrderSummary {
  subtotal: number;
  shippingCost: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  currency: string;
}

export interface PaymentTransaction {
  id: string;
  transactionId: string;
  orderId: string;
  userId?: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  cardLastFour?: string;
  cardBrand?: string;
  gatewayName?: string;
  gatewayTransactionId?: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingZone {
  id: string;
  name: string;
  countries: string[];
  states?: string[];
  cities?: string[];
  basePrice: number;
  pricePerKg: number;
  freeShippingThreshold?: number;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  isActive: boolean;
}

export interface ShippingCalculation {
  shippingCost: number;
  currency: string;
  zone: {
    id: string;
    name: string;
    basePrice: number;
    pricePerKg: number;
    freeShippingThreshold?: number;
    estimatedDaysMin: number;
    estimatedDaysMax: number;
  };
  isFreeShipping: boolean;
  calculation: {
    basePrice: number;
    weightCharge: number;
    totalWeight: number;
  };
}

export interface DiscountCoupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  timesUsed: number;
  validFrom?: string;
  validUntil?: string;
  isActive: boolean;
}

export interface CouponApplication {
  valid: boolean;
  coupon: {
    code: string;
    discountType: string;
    discountValue: number;
  };
  orderAmount: number;
  discountAmount: number;
  finalAmount: number;
  currency: string;
}

export interface CheckoutState {
  step: 1 | 2 | 3;
  formData: Partial<CheckoutFormData>;
  orderSummary: OrderSummary;
  appliedCoupon?: CouponApplication;
  shippingCalculation?: ShippingCalculation;
  isProcessing: boolean;
  error?: string;
}

export interface CheckoutStepProps {
  formData: Partial<CheckoutFormData>;
  orderSummary: OrderSummary;
  onNext: (data: Partial<CheckoutFormData>) => void;
  onBack?: () => void;
  appliedCoupon?: CouponApplication;
  shippingCalculation?: ShippingCalculation;
}

export interface ImageUploadResponse {
  success: boolean;
  publicUrl: string;
  fileName: string;
  size: number;
  mimeType: string;
  bucket: string;
  record?: any;
}

export interface ImageStorageRecord {
  id: string;
  fileName: string;
  filePath: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  storageType: 'supabase' | 'minio';
  bucketName: string;
  uploadedBy?: string;
  productId?: string;
  metadata?: any;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}
