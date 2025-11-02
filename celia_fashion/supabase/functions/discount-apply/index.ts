// دالة تطبيق كوبونات الخصم - Celia Fashion
// تتحقق من صلاحية الكوبون وتحسب قيمة الخصم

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
    const { couponCode, orderAmount } = await req.json();

    if (!couponCode || !orderAmount) {
      return new Response(
        JSON.stringify({ 
          error: { code: 'INVALID_INPUT', message: 'كود الكوبون ومبلغ الطلب مطلوبان' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('إعدادات Supabase مفقودة');
    }

    // البحث عن الكوبون
    const couponResponse = await fetch(
      `${supabaseUrl}/rest/v1/discount_coupons?code=eq.${encodeURIComponent(couponCode)}&select=*`,
      {
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
        }
      }
    );

    if (!couponResponse.ok) {
      throw new Error('فشل البحث عن الكوبون');
    }

    const coupons = await couponResponse.json();

    if (coupons.length === 0) {
      return new Response(
        JSON.stringify({
          error: { code: 'COUPON_NOT_FOUND', message: 'كود الكوبون غير صحيح' }
        }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const coupon = coupons[0];
    const now = new Date();

    // التحقق من صلاحية الكوبون
    if (!coupon.is_active) {
      return new Response(
        JSON.stringify({
          error: { code: 'COUPON_INACTIVE', message: 'هذا الكوبون غير نشط' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (coupon.valid_from && new Date(coupon.valid_from) > now) {
      return new Response(
        JSON.stringify({
          error: { code: 'COUPON_NOT_YET_VALID', message: 'هذا الكوبون لم يبدأ بعد' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (coupon.valid_until && new Date(coupon.valid_until) < now) {
      return new Response(
        JSON.stringify({
          error: { code: 'COUPON_EXPIRED', message: 'انتهت صلاحية هذا الكوبون' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (coupon.usage_limit && coupon.times_used >= coupon.usage_limit) {
      return new Response(
        JSON.stringify({
          error: { code: 'COUPON_USAGE_LIMIT', message: 'تم استخدام هذا الكوبون الحد الأقصى من المرات' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (coupon.min_order_amount && orderAmount < parseFloat(coupon.min_order_amount)) {
      return new Response(
        JSON.stringify({
          error: { 
            code: 'MIN_ORDER_NOT_MET', 
            message: `الحد الأدنى للطلب هو ${coupon.min_order_amount} SAR` 
          }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // حساب قيمة الخصم
    let discountAmount = 0;
    const discountValue = parseFloat(coupon.discount_value);

    if (coupon.discount_type === 'percentage') {
      discountAmount = (orderAmount * discountValue) / 100;
    } else if (coupon.discount_type === 'fixed') {
      discountAmount = discountValue;
    }

    // تطبيق الحد الأقصى للخصم إذا كان موجوداً
    if (coupon.max_discount_amount && discountAmount > parseFloat(coupon.max_discount_amount)) {
      discountAmount = parseFloat(coupon.max_discount_amount);
    }

    // التأكد من عدم تجاوز قيمة الطلب
    if (discountAmount > orderAmount) {
      discountAmount = orderAmount;
    }

    const finalAmount = orderAmount - discountAmount;

    return new Response(
      JSON.stringify({
        data: {
          valid: true,
          coupon: {
            code: coupon.code,
            discountType: coupon.discount_type,
            discountValue: discountValue
          },
          orderAmount: parseFloat(orderAmount),
          discountAmount: parseFloat(discountAmount.toFixed(2)),
          finalAmount: parseFloat(finalAmount.toFixed(2)),
          currency: 'SAR'
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('خطأ في تطبيق الكوبون:', error);

    return new Response(
      JSON.stringify({
        error: {
          code: 'COUPON_APPLICATION_ERROR',
          message: error.message || 'حدث خطأ أثناء تطبيق الكوبون'
        }
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
