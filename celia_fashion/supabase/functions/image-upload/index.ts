// دالة رفع الصور - Celia Fashion
// تدعم رفع الصور إلى Supabase Storage مع ضغط وتحسين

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
    const { imageData, fileName, bucketName = 'product-images', productId, metadata } = await req.json();

    if (!imageData || !fileName) {
      return new Response(
        JSON.stringify({ 
          error: { code: 'INVALID_INPUT', message: 'بيانات الصورة واسم الملف مطلوبان' }
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    if (!serviceRoleKey || !supabaseUrl) {
      throw new Error('إعدادات Supabase مفقودة');
    }

    // استخراج بيانات base64 من data URL
    const base64Data = imageData.split(',')[1];
    const mimeType = imageData.split(';')[0].split(':')[1];

    // تحويل base64 إلى binary
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));

    // إنشاء مسار التخزين مع timestamp
    const timestamp = Date.now();
    const fileExtension = fileName.split('.').pop();
    const storagePath = `${timestamp}-${Math.random().toString(36).substr(2, 9)}.${fileExtension}`;

    // رفع إلى Supabase Storage
    const uploadResponse = await fetch(
      `${supabaseUrl}/storage/v1/object/${bucketName}/${storagePath}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${serviceRoleKey}`,
          'Content-Type': mimeType,
          'x-upsert': 'true'
        },
        body: binaryData
      }
    );

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      throw new Error(`فشل الرفع: ${errorText}`);
    }

    // الحصول على الرابط العام
    const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucketName}/${storagePath}`;

    // حفظ معلومات الصورة في قاعدة البيانات
    const insertResponse = await fetch(`${supabaseUrl}/rest/v1/image_storage`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'apikey': serviceRoleKey,
        'Content-Type': 'application/json',
        'Prefer': 'return=representation'
      },
      body: JSON.stringify({
        file_name: fileName,
        file_path: storagePath,
        file_url: publicUrl,
        file_size: binaryData.length,
        mime_type: mimeType,
        storage_type: 'supabase',
        bucket_name: bucketName,
        product_id: productId || null,
        metadata: metadata || {},
        is_public: true
      })
    });

    if (!insertResponse.ok) {
      const errorText = await insertResponse.text();
      console.error('Database insert warning:', errorText);
      // لا نرمي خطأ هنا لأن الرفع نجح
    }

    const imageRecord = await insertResponse.json();

    return new Response(
      JSON.stringify({
        data: {
          success: true,
          publicUrl,
          fileName: storagePath,
          size: binaryData.length,
          mimeType,
          bucket: bucketName,
          record: imageRecord[0] || null
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('خطأ في رفع الصورة:', error);

    return new Response(
      JSON.stringify({
        error: {
          code: 'IMAGE_UPLOAD_ERROR',
          message: error.message || 'حدث خطأ أثناء رفع الصورة'
        }
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
