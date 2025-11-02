// دالة حساب تكلفة الشحن - Celia Fashion
// تحسب تكلفة الشحن بناءً على الموقع والوزن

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
      country,
      state,
      city,
      weight = 1,
      orderAmount
    } = await req.json();

    if (!country) {
      return new Response(
        JSON.stringify({ 
          error: { code: 'INVALID_INPUT', message: 'الدولة مطلوبة' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('إعدادات Supabase مفقودة');
    }

    // البحث عن منطقة الشحن المناسبة
    const zonesResponse = await fetch(
      `${supabaseUrl}/rest/v1/shipping_zones?is_active=eq.true&select=*`,
      {
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'apikey': serviceRoleKey,
        }
      }
    );

    if (!zonesResponse.ok) {
      throw new Error('فشل جلب مناطق الشحن');
    }

    const zones = await zonesResponse.json();
    
    // إيجاد المنطقة المطابقة
    let matchedZone = null;
    for (const zone of zones) {
      const countries = zone.countries || [];
      if (countries.includes(country)) {
        // التحقق من الولاية والمدينة إذا كانت محددة
        if (zone.states && state && !zone.states.includes(state)) continue;
        if (zone.cities && city && !zone.cities.includes(city)) continue;
        
        matchedZone = zone;
        break;
      }
    }

    // إذا لم يتم إيجاد منطقة، استخدم القيم الافتراضية
    if (!matchedZone) {
      matchedZone = {
        id: 'default',
        name: 'منطقة افتراضية',
        base_price: 30,
        price_per_kg: 5,
        free_shipping_threshold: 500,
        estimated_days_min: 3,
        estimated_days_max: 7
      };
    }

    // حساب تكلفة الشحن
    const basePrice = parseFloat(matchedZone.base_price || 0);
    const pricePerKg = parseFloat(matchedZone.price_per_kg || 0);
    const freeShippingThreshold = parseFloat(matchedZone.free_shipping_threshold || 0);
    
    let shippingCost = basePrice + (pricePerKg * weight);

    // الشحن المجاني إذا تجاوز الطلب الحد المطلوب
    if (freeShippingThreshold > 0 && orderAmount >= freeShippingThreshold) {
      shippingCost = 0;
    }

    return new Response(
      JSON.stringify({
        data: {
          shippingCost: parseFloat(shippingCost.toFixed(2)),
          currency: 'SAR',
          zone: {
            id: matchedZone.id,
            name: matchedZone.name,
            basePrice,
            pricePerKg,
            freeShippingThreshold,
            estimatedDaysMin: matchedZone.estimated_days_min,
            estimatedDaysMax: matchedZone.estimated_days_max
          },
          isFreeShipping: shippingCost === 0,
          calculation: {
            basePrice,
            weightCharge: pricePerKg * weight,
            totalWeight: weight
          }
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('خطأ في حساب الشحن:', error);

    return new Response(
      JSON.stringify({
        error: {
          code: 'SHIPPING_CALCULATION_ERROR',
          message: error.message || 'حدث خطأ أثناء حساب تكلفة الشحن'
        }
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
