// Supabase Client Configuration - Celia Fashion
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://fgmrxrjncemhtftdmwyy.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZnbXJ4cmpuY2VtaHRmdGRtd3l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE4OTA3MzksImV4cCI6MjA3NzQ2NjczOX0.ZKYbOSTFoJ1phs0rrE4gP_cIaGEkQl5o0wlpj-2f-2E";

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});

// Edge Function URLs
export const EDGE_FUNCTIONS = {
  paymentProcess: `${supabaseUrl}/functions/v1/payment-process`,
  shippingCalculate: `${supabaseUrl}/functions/v1/shipping-calculate`,
  discountApply: `${supabaseUrl}/functions/v1/discount-apply`,
  imageUpload: `${supabaseUrl}/functions/v1/image-upload`,
};

// Helper functions for Edge Functions
export async function invokeEdgeFunction<T = any>(
  functionName: keyof typeof EDGE_FUNCTIONS,
  body: any
): Promise<{ data?: T; error?: any }> {
  try {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body,
    });

    if (error) throw error;

    // Handle wrapped responses
    return { data: data?.data || data };
  } catch (error: any) {
    console.error(`Edge function error (${functionName}):`, error);
    return { error };
  }
}
