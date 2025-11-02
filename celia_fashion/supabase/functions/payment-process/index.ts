// دالة معالجة الدفع - Celia Fashion
// تتعامل مع جميع طرق الدفع المدعومة

Deno.serve(async (req) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const {
      amount,
      currency = 'SAR',
      paymentMethod,
      orderId,
      userId,
      cardDetails,
      metadata
    } = await req.json();

    // التحقق من البيانات المطلوبة
    if (!amount || !paymentMethod || !orderId) {
      return new Response(
        JSON.stringify({ 
          error: { code: 'INVALID_INPUT', message: 'المبلغ وطريقة الدفع ومعرف الطلب مطلوبة' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('إعدادات Supabase مفقودة');
    }

    // إنشاء معرف المعاملة
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    // حالة الدفع بناءً على الطريقة
    let status = 'pending';
    let gatewayName = null;
    let gatewayTransactionId = null;
    let gatewayResponse = null;

    // معالجة الدفع حسب الطريقة
    switch (paymentMethod) {
      case 'cash_on_delivery':
        status = 'pending';
        gatewayName = 'cod';
        gatewayResponse = { message: 'سيتم الدفع عند الاستلام' };
        break;

      case 'credit_card':
      case 'debit_card':
        // هنا يمكن تكامل مع بوابة دفع حقيقية (Stripe, PayPal, etc.)
        status = 'processing';
        gatewayName = 'stripe'; // مثال
        gatewayTransactionId = `STRIPE-${Date.now()}`;
        gatewayResponse = {
          message: 'جاري معالجة الدفع بالبطاقة',
          cardBrand: cardDetails?.brand || 'unknown',
          lastFour: cardDetails?.lastFour || '****'
        };
        break;

      case 'paypal':
        status = 'processing';
        gatewayName = 'paypal';
        gatewayTransactionId = `PAYPAL-${Date.now()}`;
        gatewayResponse = { message: 'جاري معالجة الدفع عبر PayPal' };
        break;

      case 'apple_pay':
      case 'google_pay':
        status = 'processing';
        gatewayName = paymentMethod === 'apple_pay' ? 'apple' : 'google';
        gatewayTransactionId = `${gatewayName.toUpperCase()}-${Date.now()}`;
        gatewayResponse = { message: `جاري معالجة الدفع عبر ${paymentMethod}` };
        break;

      default:
        return new Response(
          JSON.stringify({ 
            error: { code: 'INVALID_PAYMENT_METHOD', message: 'طريقة دفع غير مدعومة' }
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }

    // حفظ المعاملة في قاعدة البيانات
    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/payment_transactions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'apikey': serviceRoleKey,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        transaction_id: transactionId,
        order_id: orderId,
        user_id: userId || null,
        amount: parseFloat(amount),
        currency,
        payment_method: paymentMethod,
        status,
        card_last_four: cardDetails?.lastFour || null,
        card_brand: cardDetails?.brand || null,
        gateway_name: gatewayName,
        gateway_transaction_id: gatewayTransactionId,
        gateway_response: gatewayResponse,
        metadata: metadata || {}
      })
    });

    if (!insertResponse.ok) {
      const errorText = await insertResponse.text();
      throw new Error(`فشل حفظ المعاملة في قاعدة البيانات: ${errorText}`);
    }

    const paymentData = await insertResponse.json();

    return new Response(
      JSON.stringify({
        data: {
          success: true,
          transactionId,
          status,
          message: `تم إنشاء معاملة الدفع بنجاح`,
          payment: paymentData[0]
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('خطأ في معالجة الدفع:', error);

    return new Response(
      JSON.stringify({
        error: {
          code: 'PAYMENT_PROCESSING_ERROR',
          message: error.message || 'حدث خطأ أثناء معالجة الدفع'
        }
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
