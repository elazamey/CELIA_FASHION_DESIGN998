import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * دمج وتحويل class names للـ Tailwind CSS
 * @param inputs - class names للدمج
 * @returns string - class names مدمجة ومحوّلة
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * تنسيق التاريخ
 * @param date - التاريخ المراد تنسيقه
 * @param options - خيارات التنسيق
 * @returns string - التاريخ منسق
 */
export function formatDate(
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {}
): string {
  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options
  };

  return new Date(date).toLocaleDateString('ar-SA', defaultOptions);
}

/**
 * تنسيق الرقم بالعربية
 * @param num - الرقم المراد تنسيقه
 * @returns string - الرقم منسق
 */
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}م`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}ك`;
  }
  return num.toString();
}

/**
 * تقصير النص
 * @param text - النص المراد تقصيره
 * @param maxLength - الطول الأقصى
 * @returns string - النص مقصر
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

/**
 * توليد slug من النص
 * @param text - النص المراد تحويله
 * @returns string - slug
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * التحقق من صحة البريد الإلكتروني
 * @param email - البريد الإلكتروني
 * @returns boolean - هل البريد صحيح
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * تنسيق العملة
 * @param amount - المبلغ
 * @param currency - رمز العملة
 * @returns string - المبلغ منسق
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD'
): string {
  return new Intl.NumberFormat('ar-SA', {
    style: 'currency',
    currency: currency
  }).format(amount);
}

/**
 * تأخير زمني
 * @param ms - المدة بالميللي ثانية
 * @returns Promise<void>
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * إنشاء لون عشوائي
 * @returns string - لون عشوائي
 */
export function randomColor(): string {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-gray-500'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * حساب النسبة المئوية
 * @param value - القيمة
 * @param total - الإجمالي
 * @returns number - النسبة المئوية
 */
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * التحقق من القيمة الفارغة
 * @param value - القيمة المراد فحصها
 * @returns boolean - هل القيمة فارغة
 */
export function isEmpty(value: any): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * نسخ النص إلى الحافظة
 * @param text - النص المراد نسخه
 * @returns Promise<boolean> - هل نجحت العملية
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('فشل في نسخ النص:', err);
    return false;
  }
}

/**
 * تنسيق وقت القراءة
 * @param words - عدد الكلمات
 * @param wordsPerMinute - كلمات في الدقيقة
 * @returns string - وقت القراءة
 */
export function formatReadingTime(
  words: number,
  wordsPerMinute: number = 200
): string {
  const minutes = Math.ceil(words / wordsPerMinute);
  if (minutes === 1) return 'دقيقة واحدة';
  if (minutes < 60) return `${minutes} دقائق`;
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (hours === 1) {
    return remainingMinutes > 0 
      ? `ساعة واحدة و ${remainingMinutes} دقائق`
      : 'ساعة واحدة';
  }
  
  return remainingMinutes > 0 
    ? `${hours} ساعات و ${remainingMinutes} دقائق`
    : `${hours} ساعات`;
}

/**
 * استخراج الكلمات المفتاحية من النص
 * @param text - النص
 * @param maxKeywords - عدد الكلمات المفتاحية الأقصى
 * @returns string[] - قائمة الكلمات المفتاحية
 */
export function extractKeywords(
  text: string,
  maxKeywords: number = 10
): string[] {
  // إزالة علامات الترقيم وتحويل إلى مصفوفة
  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3);

  // حساب تكرار الكلمات
  const wordCount = words.reduce((acc, word) => {
    acc[word] = (acc[word] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // ترتيب حسب التكرار
  const sortedWords = Object.entries(wordCount)
    .sort(([, a], [, b]) => b - a)
    .map(([word]) => word);

  return sortedWords.slice(0, maxKeywords);
}

/**
 * فحص نوع الجهاز
 * @returns object - معلومات الجهاز
 */
export function getDeviceInfo() {
  const userAgent = navigator.userAgent;
  
  return {
    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent),
    isTablet: /iPad|Android(?=.*\bTablet\b)/i.test(userAgent),
    isDesktop: !/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent),
    isIOS: /iPad|iPhone|iPod/.test(userAgent),
    isAndroid: /Android/.test(userAgent),
    userAgent: userAgent
  };
}