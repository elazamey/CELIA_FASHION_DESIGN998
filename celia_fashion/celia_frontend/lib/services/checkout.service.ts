// خدمة Checkout - Celia Fashion
// تدير عمليات الدفع والشحن

import { supabase, invokeEdgeFunction } from '../supabase-client';
import {
  CheckoutFormData,
  PaymentTransaction,
  ShippingCalculation,
  CouponApplication,
} from '../../types/checkout';

export class CheckoutService {
  /**
   * حساب تكلفة الشحن
   */
  static async calculateShipping(data: {
    country: string;
    state?: string;
    city?: string;
    weight?: number;
    orderAmount: number;
  }): Promise<{ data?: ShippingCalculation; error?: any }> {
    return invokeEdgeFunction<ShippingCalculation>('shippingCalculate', data);
  }

  /**
   * تطبيق كوبون الخصم
   */
  static async applyCoupon(data: {
    couponCode: string;
    orderAmount: number;
  }): Promise<{ data?: CouponApplication; error?: any }> {
    return invokeEdgeFunction<CouponApplication>('discountApply', data);
  }

  /**
   * معالجة الدفع
   */
  static async processPayment(data: {
    amount: number;
    currency?: string;
    paymentMethod: string;
    orderId: string;
    userId?: string;
    cardDetails?: any;
    metadata?: any;
  }): Promise<{ data?: PaymentTransaction; error?: any }> {
    const result = await invokeEdgeFunction<any>('paymentProcess', data);
    
    if (result.error) {
      return { error: result.error };
    }

    return { data: result.data?.payment };
  }

  /**
   * إنشاء طلب كامل مع الدفع
   */
  static async createOrder(
    checkoutData: CheckoutFormData,
    cartItems: any[],
    orderSummary: any
  ): Promise<{ data?: any; error?: any }> {
    try {
      // 1. إنشاء رقم الطلب
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

      // 2. معالجة الدفع
      const paymentResult = await this.processPayment({
        amount: orderSummary.total,
        currency: orderSummary.currency || 'SAR',
        paymentMethod: checkoutData.paymentMethod.type,
        orderId: orderNumber,
        cardDetails: checkoutData.paymentMethod.cardDetails,
        metadata: {
          customerNotes: checkoutData.customerNotes,
        },
      });

      if (paymentResult.error) {
        throw new Error(paymentResult.error.message || 'فشلت عملية الدفع');
      }

      // 3. إنشاء الشحنة
      const trackingNumber = `TRK-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
      
      const { error: shipmentError } = await supabase
        .from('shipments')
        .insert({
          tracking_number: trackingNumber,
          order_id: orderNumber,
          order_number: orderNumber,
          recipient_name: checkoutData.shippingAddress.recipientName,
          recipient_address: checkoutData.shippingAddress.address,
          recipient_city: checkoutData.shippingAddress.city,
          recipient_state: checkoutData.shippingAddress.state,
          recipient_postal_code: checkoutData.shippingAddress.postalCode,
          recipient_country: checkoutData.shippingAddress.country,
          recipient_phone: checkoutData.shippingAddress.recipientPhone,
          recipient_email: checkoutData.shippingAddress.recipientEmail,
          shipping_cost: orderSummary.shippingCost,
          currency: orderSummary.currency || 'SAR',
          status: 'created',
        })
        .maybeSingle();

      if (shipmentError) {
        console.error('Shipment creation warning:', shipmentError);
      }

      return {
        data: {
          success: true,
          orderNumber,
          trackingNumber,
          payment: paymentResult.data,
          message: 'تم إنشاء الطلب بنجاح',
        },
      };
    } catch (error: any) {
      console.error('Create order error:', error);
      return {
        error: {
          message: error.message || 'حدث خطأ أثناء إنشاء الطلب',
        },
      };
    }
  }

  /**
   * الحصول على قائمة الدول المدعومة
   */
  static async getSupportedCountries(): Promise<string[]> {
    const { data, error } = await supabase
      .from('shipping_zones')
      .select('countries')
      .eq('is_active', true);

    if (error || !data) {
      return ['Saudi Arabia', 'United Arab Emirates', 'Kuwait', 'Bahrain', 'Qatar', 'Oman'];
    }

    const countries = new Set<string>();
    data.forEach((zone: any) => {
      if (zone.countries && Array.isArray(zone.countries)) {
        zone.countries.forEach((country: string) => countries.add(country));
      }
    });

    return Array.from(countries).sort();
  }
}
