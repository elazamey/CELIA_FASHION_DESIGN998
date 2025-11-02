"""
AI utilities for generating articles and content
وظائف الذكاء الاصطناعي لتوليد المقالات والمحتوى

This module provides functions for:
- توليد محتوى المقالات من الكلمات المفتاحية
- استخراج الكلمات المفتاحية من المنتجات  
- الحصول على الترندات في الموضة
- تحسين المحتوى لمحركات البحث
"""

import openai
import logging
from typing import List, Dict, Optional, Any
from datetime import datetime
import re
import json
from pathlib import Path

# إعداد نظام السجلات
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# إعداد OpenAI API
class OpenAIClient:
    def __init__(self):
        """تهيئة عميل OpenAI API"""
        try:
            # محاولة الحصول على المفتاح من متغيرات البيئة
            api_key = openai.api_key
            if not api_key:
                # في حالة عدم وجود المفتاح، سيتم رفع خطأ عند الاستخدام
                logger.warning("OpenAI API key not found in environment variables")
            
        except Exception as e:
            logger.error(f"Error initializing OpenAI client: {e}")
            raise

    def generate_response(self, prompt: str, max_tokens: int = 1000, temperature: float = 0.7) -> str:
        """توليد استجابة من OpenAI API"""
        try:
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "أنت خبير في كتابة المقالات والموضة والأزياء. اكتب باللغة العربية بشكل احترافي وواضح."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=max_tokens,
                temperature=temperature,
                top_p=1,
                frequency_penalty=0,
                presence_penalty=0
            )
            
            return response.choices[0].message.content.strip()
            
        except Exception as e:
            logger.error(f"Error generating OpenAI response: {e}")
            raise

# إنشاء عميل OpenAI
openai_client = OpenAIClient()

def generate_article_content(
    keywords: List[str], 
    title: Optional[str] = None, 
    article_type: str = "fashion",
    target_length: int = 800,
    tone: str = "professional"
) -> Dict[str, Any]:
    """
    توليد محتوى مقال من الكلمات المفتاحية
    
    Args:
        keywords: قائمة الكلمات المفتاحية
        title: عنوان المقال (اختياري)
        article_type: نوع المقال (fashion, lifestyle, review)
        target_length: الطول المستهدف للمقال بالكلمات
        tone: نبرة الكتابة (professional, casual, informative)
        
    Returns:
        Dict يحتوي على عنوان، محتوى، كلمات مفتاحية، ونصائح SEO
    """
    try:
        # بناء النص التوجيهي للمقال
        prompt = f"""
        اكتب مقال احترافي باللغة العربية عن الأزياء والموضة
        
        نوع المقال: {article_type}
        الطول المستهدف: {target_length} كلمة
        النبرة: {tone}
        الكلمات المفتاحية الأساسية: {', '.join(keywords)}
        
        متطلبات المقال:
        1. عنوان جذاب ومتعلق بالكلمات المفتاحية
        2. مقدمة شاملة تجذب القارئ
        3. محتوى مفصل ومنظم بأقسام واضحة
        4. استخدام الكلمات المفتاحية بشكل طبيعي
        5. نصائح عملية ومفيدة
        6. خاتمة قوية تحفز على التفاعل
        
        اكتب المقال الآن:
        """
        
        if title:
            prompt += f"\nاستخدم هذا العنوان أو طور عليه: {title}"
        
        # توليد المحتوى
        article_content = openai_client.generate_response(
            prompt=prompt, 
            max_tokens=target_length * 2,  # زيادة الطول لضمان الاكتمال
            temperature=0.7
        )
        
        # استخراج العنوان من المحتوى أو استخدام العنوان المقدم
        if not title:
            # محاولة استخراج العنوان من أول سطر
            lines = article_content.split('\n')
            title = lines[0].strip('#').strip()
        
        # تحسين الكلمات المفتاحية
        enhanced_keywords = generate_article_keywords(article_content, keywords)
        
        # تحليل SEO
        seo_analysis = analyze_seo_content(article_content, enhanced_keywords)
        
        # تجميع النتيجة
        result = {
            "title": title,
            "content": article_content,
            "keywords": enhanced_keywords,
            "article_type": article_type,
            "word_count": len(article_content.split()),
            "seo_score": seo_analysis["seo_score"],
            "seo_suggestions": seo_analysis["suggestions"],
            "readability_score": analyze_readability(article_content),
            "generated_at": datetime.now().isoformat()
        }
        
        logger.info(f"Successfully generated article: {title}")
        return result
        
    except Exception as e:
        logger.error(f"Error generating article content: {e}")
        raise

def extract_keywords_from_product(product_data: Dict[str, Any]) -> List[str]:
    """
    استخراج الكلمات المفتاحية من بيانات المنتج
    
    Args:
        product_data: بيانات المنتج (name, description, category, brand, etc.)
        
    Returns:
        قائمة بالكلمات المفتاحية المستخرجة
    """
    try:
        # بناء وصف شامل للمنتج
        description_parts = []
        
        # إضافة اسم المنتج
        if product_data.get("name"):
            description_parts.append(f"منتج: {product_data['name']}")
        
        # إضافة الفئة
        if product_data.get("category"):
            description_parts.append(f"فئة: {product_data['category']}")
        
        # إضافة العلامة التجارية
        if product_data.get("brand"):
            description_parts.append(f"علامة تجارية: {product_data['brand']}")
        
        # إضافة الوصف
        if product_data.get("description"):
            description_parts.append(f"وصف: {product_data['description']}")
        
        # إضافة الألوان
        if product_data.get("colors"):
            description_parts.append(f"ألوان متاحة: {', '.join(product_data['colors'])}")
        
        # إضافة الأحجام
        if product_data.get("sizes"):
            description_parts.append(f"أحجام متاحة: {', '.join(product_data['sizes'])}")
        
        # بناء النص التوجيهي
        combined_description = "\n".join(description_parts)
        
        prompt = f"""
        استخرج الكلمات المفتاحية الأكثر أهمية من هذا المنتج للأزياء:
        
        {combined_description}
        
        يرجى استخراج:
        1. الكلمات المفتاحية الأساسية (5-10 كلمات)
        2. مرادفات وكلمات ذات صلة
        3. كلمات وصفية للمظهر والجودة
        4. مصطلحات الموضة والأناقة
        5. كلمات بحث شائعة في مجال الأزياء
        
        أرجع النتائج في صيغة قائمة مفصولة بفواصل
        """
        
        # توليد الكلمات المفتاحية
        keywords_response = openai_client.generate_response(
            prompt=prompt,
            max_tokens=500,
            temperature=0.3
        )
        
        # تنظيف ومعالجة النتائج
        keywords = [
            keyword.strip() 
            for keyword in keywords_response.split(',')
            if keyword.strip() and len(keyword.strip()) > 2
        ]
        
        # إزالة التكرارات والحفاظ على الترتيب
        unique_keywords = []
        for keyword in keywords:
            if keyword not in unique_keywords:
                unique_keywords.append(keyword)
        
        logger.info(f"Extracted {len(unique_keywords)} keywords from product: {product_data.get('name', 'Unknown')}")
        return unique_keywords[:15]  # الحد الأقصى 15 كلمة مفتاحية
        
    except Exception as e:
        logger.error(f"Error extracting keywords from product: {e}")
        # إرجاع كلمات افتراضية في حالة الخطأ
        return ["أزياء", "موضة", "أناقة", "ملابس", "ستايل"]

def get_fashion_trends(
    season: str = "current", 
    category: str = "general",
    region: str = "arab"
) -> List[Dict[str, Any]]:
    """
    الحصول على الترندات الحديثة في الموضة
    
    Args:
        season: الموسم (spring, summer, fall, winter, current)
        category: فئة الموضة (clothing, accessories, shoes, etc.)
        region: المنطقة الجغرافية (arab, global, european)
        
    Returns:
        قائمة بالترندات مع التفاصيل
    """
    try:
        prompt = f"""
        ابحث عن أحدث ترندات الموضة والأناقة للموسم الحالي ({season}) في فئة ({category})
        
        المنطقة الجغرافية: {region}
        التاريخ الحالي: {datetime.now().strftime('%Y-%m-%d')}
        
        يرجى تقديم معلومات عن:
        1. الألوان الترند
        2. القطع والأزياء الجديدة
        3. الأنماط والتصاميم
        4. الإكسسوارات العصرية
        5. نصائح التنسيق والدمج
        6. العلامات التجارية الرائجة
        
        أرجع النتائج في شكل JSON منظم:
        """
        
        # توليد معلومات الترندات
        trends_response = openai_client.generate_response(
            prompt=prompt,
            max_tokens=1500,
            temperature=0.8
        )
        
        # محاولة تحليل JSON إذا أمكن
        try:
            # البحث عن JSON في الاستجابة
            json_match = re.search(r'\{.*\}', trends_response, re.DOTALL)
            if json_match:
                trends_data = json.loads(json_match.group())
            else:
                # في حالة عدم وجود JSON، تنظيم النص
                trends_data = parse_trends_text(trends_response)
        except:
            # في حالة فشل تحليل JSON، استخدام النص كما هو
            trends_data = {
                "trends_text": trends_response,
                "parsed_at": datetime.now().isoformat()
            }
        
        # إضافة معلومات إضافية
        result = {
            "trends": trends_data,
            "season": season,
            "category": category,
            "region": region,
            "fetched_at": datetime.now().isoformat(),
            "confidence_score": 0.85  # مستوى الثقة في البيانات
        }
        
        logger.info(f"Successfully fetched fashion trends for {category} in {season}")
        return result
        
    except Exception as e:
        logger.error(f"Error fetching fashion trends: {e}")
        # إرجاع ترندات افتراضية في حالة الخطأ
        return {
            "trends": "ترندات الموضة الكلاسيكية والأنيقة",
            "season": season,
            "category": category,
            "region": region,
            "error": str(e)
        }

def optimize_content_for_seo(
    content: str,
    target_keywords: List[str],
    content_type: str = "article",
    target_audience: str = "fashion_enthusiasts"
) -> Dict[str, Any]:
    """
    تحسين المحتوى لمحركات البحث
    
    Args:
        content: المحتوى المراد تحسينه
        target_keywords: الكلمات المفتاحية المستهدفة
        content_type: نوع المحتوى (article, product_description, blog_post)
        target_audience: الجمهور المستهدف
        
    Returns:
        تحليل SEO وتحسينات مقترحة
    """
    try:
        prompt = f"""
        قم بتحليل وتحسين هذا المحتوى لمحركات البحث:
        
        نوع المحتوى: {content_type}
        الجمهور المستهدف: {target_audience}
        الكلمات المفتاحية المستهدفة: {', '.join(target_keywords)}
        
        المحتوى:
        {content}
        
        يرجى تحليل:
        1. كثافة الكلمات المفتاحية
        2. جودة العنوان والوصف
        3. بنية المحتوى والعناوين الفرعية
        4. الروابط الداخلية والخارجية المقترحة
        5. معدل القراءة وسهولة الفهم
        6. العناصر التقنية (meta descriptions, etc.)
        
        أرجع تحليل مفصل مع اقتراحات للتحسين
        """
        
        # توليد تحليل SEO
        seo_analysis = openai_client.generate_response(
            prompt=prompt,
            max_tokens=1200,
            temperature=0.3
        )
        
        # حساب النقاط الأساسية
        word_count = len(content.split())
        keyword_density = calculate_keyword_density(content, target_keywords)
        readability_score = analyze_readability(content)
        
        # تقييم SEO العام
        seo_score = calculate_seo_score(
            content, target_keywords, word_count, readability_score
        )
        
        # اقتراحات للتحسين
        suggestions = generate_seo_suggestions(
            content, target_keywords, seo_score
        )
        
        result = {
            "original_content": content,
            "seo_score": seo_score,
            "word_count": word_count,
            "keyword_density": keyword_density,
            "readability_score": readability_score,
            "detailed_analysis": seo_analysis,
            "suggestions": suggestions,
            "optimized_elements": {
                "meta_title": f"أفضل {target_keywords[0] if target_keywords else 'موضة'} - دليل شامل",
                "meta_description": f"اكتشف أحدث صيحات {target_keywords[0] if target_keywords else 'الموضة'} مع نصائح专家ية",
                "h1_title": generate_optimized_title(target_keywords, content_type)
            },
            "optimized_at": datetime.now().isoformat()
        }
        
        logger.info(f"SEO optimization completed with score: {seo_score}/100")
        return result
        
    except Exception as e:
        logger.error(f"Error optimizing content for SEO: {e}")
        raise

def generate_article_keywords(content: str, base_keywords: List[str]) -> List[str]:
    """توليد كلمات مفتاحية إضافية للمقال"""
    try:
        prompt = f"""
        بناءً على هذا المحتوى، أضف كلمات مفتاحية إضافية مهمة:
        
        المحتوى:
        {content[:500]}...
        
        الكلمات المفتاحية الأساسية:
        {', '.join(base_keywords)}
        
        أضف 5-10 كلمات مفتاحية ذات صلة وشائعة في البحث
        """
        
        additional_keywords = openai_client.generate_response(
            prompt=prompt,
            max_tokens=200,
            temperature=0.5
        )
        
        # دمج مع الكلمات الأساسية
        all_keywords = base_keywords.copy()
        for keyword in additional_keywords.split(','):
            keyword = keyword.strip()
            if keyword and keyword not in all_keywords:
                all_keywords.append(keyword)
        
        return all_keywords[:15]  # حد أقصى 15 كلمة
        
    except Exception as e:
        logger.error(f"Error generating additional keywords: {e}")
        return base_keywords

def analyze_seo_content(content: str, keywords: List[str]) -> Dict[str, Any]:
    """تحليل SEO للمحتوى"""
    try:
        word_count = len(content.split())
        
        # تحليل كثافة الكلمات المفتاحية
        keyword_density = {}
        for keyword in keywords:
            count = content.lower().count(keyword.lower())
            density = (count / word_count) * 100 if word_count > 0 else 0
            keyword_density[keyword] = {
                "count": count,
                "density": round(density, 2)
            }
        
        # حساب نقاط SEO
        seo_score = 0
        suggestions = []
        
        # فحص الطول
        if 300 <= word_count <= 2000:
            seo_score += 20
        else:
            suggestions.append("يُفضل أن يكون طول المقال بين 300-2000 كلمة")
        
        # فحص كثافة الكلمات المفتاحية
        avg_density = sum(item["density"] for item in keyword_density.values()) / len(keyword_density)
        if 1 <= avg_density <= 3:
            seo_score += 25
        else:
            suggestions.append("تحسين كثافة الكلمات المفتاحية لتكون بين 1-3%")
        
        # فحص العناوين
        if content.count('#') >= 2:
            seo_score += 15
        else:
            suggestions.append("إضافة المزيد من العناوين الفرعية لتحسين البنية")
        
        # فحص القوائم
        if '•' in content or '-' in content:
            seo_score += 10
        else:
            suggestions.append("استخدام القوائم والنقاط لتحسين التنظيم")
        
        # فحص الروابط
        if 'http' in content or 'www' in content:
            seo_score += 15
        else:
            suggestions.append("إضافة روابط داخلية وخارجية ذات صلة")
        
        # فحص الوسائط
        if 'image' in content.lower() or 'صورة' in content:
            seo_score += 15
        else:
            suggestions.append("إضافة الصور مع alt text مناسب")
        
        return {
            "seo_score": seo_score,
            "suggestions": suggestions,
            "keyword_density": keyword_density,
            "word_count": word_count
        }
        
    except Exception as e:
        logger.error(f"Error analyzing SEO content: {e}")
        return {"seo_score": 0, "suggestions": ["خطأ في التحليل"], "keyword_density": {}}

def analyze_readability(content: str) -> float:
    """تحليل سهولة قراءة المحتوى"""
    try:
        # حساب الجمل والكلمات
        sentences = re.split(r'[.!?]+', content)
        words = content.split()
        
        sentence_count = len([s for s in sentences if s.strip()])
        word_count = len(words)
        
        # حساب متوسط طول الجملة
        avg_sentence_length = word_count / sentence_count if sentence_count > 0 else 0
        
        # حساب متوسط طول الكلمة
        avg_word_length = sum(len(word) for word in words) / word_count if word_count > 0 else 0
        
        # حساب نقاط القراءة (كلما قل الرقم كان أسهل)
        readability_score = (
            (avg_sentence_length * 0.5) + 
            (avg_word_length * 0.5)
        )
        
        # تحويل إلى مقياس 100 (أعلى = أسهل)
        # هذا تبسيط، في التطبيق الحقيقي يمكن استخدام خوارزميات معقدة
        normalized_score = max(0, min(100, 100 - readability_score * 5))
        
        return round(normalized_score, 2)
        
    except Exception as e:
        logger.error(f"Error analyzing readability: {e}")
        return 50.0  # نقاط متوسطة افتراضية

def calculate_keyword_density(content: str, keywords: List[str]) -> Dict[str, float]:
    """حساب كثافة الكلمات المفتاحية"""
    try:
        word_count = len(content.split())
        densities = {}
        
        for keyword in keywords:
            count = content.lower().count(keyword.lower())
            density = (count / word_count) * 100 if word_count > 0 else 0
            densities[keyword] = round(density, 2)
        
        return densities
        
    except Exception as e:
        logger.error(f"Error calculating keyword density: {e}")
        return {}

def calculate_seo_score(content: str, keywords: List[str], word_count: int, readability: float) -> int:
    """حساب نقاط SEO الإجمالية"""
    score = 0
    
    # نقاط الطول
    if 300 <= word_count <= 2000:
        score += 20
    elif 200 <= word_count < 300:
        score += 15
    elif word_count < 200:
        score += 5
    
    # نقاط الكلمات المفتاحية
    keyword_density = calculate_keyword_density(content, keywords)
    avg_density = sum(keyword_density.values()) / len(keyword_density) if keyword_density else 0
    
    if 1 <= avg_density <= 3:
        score += 25
    elif 0.5 <= avg_density < 1 or 3 < avg_density <= 5:
        score += 15
    else:
        score += 5
    
    # نقاط سهولة القراءة
    if readability >= 70:
        score += 20
    elif readability >= 50:
        score += 15
    elif readability >= 30:
        score += 10
    
    # نقاط البنية
    if content.count('#') >= 3:
        score += 15
    elif content.count('#') >= 1:
        score += 10
    
    if '•' in content or '-' in content or '*' in content:
        score += 10
    
    # نقاط المحتوى الغني
    if len(content) > 1000:
        score += 10
    
    return min(100, score)

def generate_seo_suggestions(content: str, keywords: List[str], current_score: int) -> List[str]:
    """توليد اقتراحات لتحسين SEO"""
    suggestions = []
    
    if current_score < 50:
        suggestions.extend([
            "تحسين طول المقال ليصل إلى 300 كلمة على الأقل",
            "استخدام الكلمات المفتاحية بشكل أكثر تكراراً",
            "إضافة عناوين فرعية أكثر",
            "تحسين سهولة القراءة"
        ])
    elif current_score < 75:
        suggestions.extend([
            "إضافة روابط داخلية وخارجية",
            "تحسين كثافة الكلمات المفتاحية",
            "إضافة صور مع alt text"
        ])
    
    # اقتراحات محددة بناءً على المحتوى
    if 'http' not in content:
        suggestions.append("إضافة روابط خارجية موثوقة")
    
    if content.count('#') < 2:
        suggestions.append("استخدام المزيد من العناوين الفرعية")
    
    if len(content.split()) < 300:
        suggestions.append("توسيع المحتوى ليصبح أكثر تفصيلاً")
    
    return suggestions

def generate_optimized_title(keywords: List[str], content_type: str) -> str:
    """توليد عنوان محسن لـ SEO"""
    try:
        primary_keyword = keywords[0] if keywords else "موضة"
        
        title_templates = {
            "article": f"دليل شامل عن {primary_keyword}: أحدث الصيحات والنصائح",
            "product_description": f"{primary_keyword}: أفضل الخيارات والأنواع",
            "blog_post": f"كل ما تريد معرفته عن {primary_keyword}",
            "fashion": f"أحدث صيحات {primary_keyword} في 2025"
        }
        
        return title_templates.get(content_type, f"مقال عن {primary_keyword}")
        
    except Exception as e:
        logger.error(f"Error generating optimized title: {e}")
        return "مقال عن الموضة والأناقة"

def parse_trends_text(trends_text: str) -> Dict[str, Any]:
    """تحليل نص الترندات وتحويله إلى هيكل منظم"""
    try:
        # هذا تبسيط، في التطبيق الحقيقي يمكن استخدام NLP لتحليل أفضل
        return {
            "summary": trends_text[:200] + "..." if len(trends_text) > 200 else trends_text,
            "details": trends_text,
            "parsed_method": "text_analysis"
        }
    except Exception as e:
        logger.error(f"Error parsing trends text: {e}")
        return {"raw_text": trends_text, "error": str(e)}

# وظائف مساعدة إضافية

def save_article_to_file(article_data: Dict[str, Any], filename: Optional[str] = None) -> str:
    """حفظ المقال في ملف"""
    try:
        if not filename:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            title = article_data.get("title", "article").replace(" ", "_")
            filename = f"article_{title}_{timestamp}.json"
        
        file_path = Path(f"articles/{filename}")
        file_path.parent.mkdir(exist_ok=True)
        
        with open(file_path, 'w', encoding='utf-8') as f:
            json.dump(article_data, f, ensure_ascii=False, indent=2)
        
        logger.info(f"Article saved to: {file_path}")
        return str(file_path)
        
    except Exception as e:
        logger.error(f"Error saving article: {e}")
        raise

def batch_generate_articles(
    articles_config: List[Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """توليد مقالات متعددة في دفعة واحدة"""
    results = []
    
    for config in articles_config:
        try:
            article = generate_article_content(**config)
            results.append(article)
            
            # تأخير قصير لتجنب تجاوز حدود API
            import time
            time.sleep(1)
            
        except Exception as e:
            logger.error(f"Error generating article {config}: {e}")
            results.append({
                "error": str(e),
                "config": config,
                "generated_at": datetime.now().isoformat()
            })
    
    return results

# مثال على الاستخدام
if __name__ == "__main__":
    # مثال لتوليد مقال
    sample_keywords = ["أزياء شتوية", "ملابس كاجوال", "موضة 2025"]
    
    try:
        article = generate_article_content(
            keywords=sample_keywords,
            article_type="fashion",
            target_length=600
        )
        print("Generated Article:")
        print(f"Title: {article['title']}")
        print(f"SEO Score: {article['seo_score']}/100")
        print(f"Keywords: {article['keywords']}")
        
    except Exception as e:
        print(f"Error: {e}")