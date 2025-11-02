"""
أمثلة استخدام أدوات الذكاء الاصطناعي لتوليد المقالات
Examples for AI Article Generation Utilities

هذا الملف يحتوي على أمثلة عملية لكيفية استخدام 
وظائف توليد المقالات وتحسين المحتوى
"""

from datetime import datetime
from typing import List, Dict

# استيراد الوظائف من الوحدة
from app.utils.ai_articles import (
    generate_article_content,
    extract_keywords_from_product,
    get_fashion_trends,
    optimize_content_for_seo,
    save_article_to_file,
    batch_generate_articles
)

def example_generate_fashion_article():
    """مثال: توليد مقال عن الموضة"""
    print("=== مثال: توليد مقال عن الموضة ===")
    
    # إعداد البيانات
    keywords = ["أزياء شتوية", "ملابس دافئة", "ستايل كاجوال", "موضة 2025"]
    
    try:
        # توليد المقال
        article = generate_article_content(
            keywords=keywords,
            title="أحدث صيحات الأزياء الشتوية لعام 2025",
            article_type="fashion",
            target_length=800,
            tone="professional"
        )
        
        print(f"العنوان: {article['title']}")
        print(f"عدد الكلمات: {article['word_count']}")
        print(f"نقاط SEO: {article['seo_score']}/100")
        print(f"الكلمات المفتاحية: {', '.join(article['keywords'])}")
        print(f"مقاطع من المحتوى:")
        print(article['content'][:300] + "...")
        
        # حفظ المقال
        save_path = save_article_to_file(article)
        print(f"تم حفظ المقال في: {save_path}")
        
        return article
        
    except Exception as e:
        print(f"خطأ في توليد المقال: {e}")
        return None

def example_extract_product_keywords():
    """مثال: استخراج الكلمات المفتاحية من منتج"""
    print("\n=== مثال: استخراج الكلمات المفتاحية من منتج ===")
    
    # بيانات المنتج
    product_data = {
        "name": "فستان كاجوال قطني",
        "category": "فساتين",
        "brand": "إيلي صعب",
        "description": "فستان قطني مريح ومناسب للاستخدام اليومي، تصميم عصري وأنيق",
        "colors": ["أزرق", "أحمر", "أسود", "أبيض"],
        "sizes": ["S", "M", "L", "XL"],
        "price": 299.99,
        "material": "قطن 100%"
    }
    
    try:
        keywords = extract_keywords_from_product(product_data)
        
        print(f"اسم المنتج: {product_data['name']}")
        print(f"الكلمات المفتاحية المستخرجة ({len(keywords)}):")
        for i, keyword in enumerate(keywords, 1):
            print(f"  {i}. {keyword}")
        
        return keywords
        
    except Exception as e:
        print(f"خطأ في استخراج الكلمات المفتاحية: {e}")
        return []

def example_get_fashion_trends():
    """مثال: الحصول على ترندات الموضة"""
    print("\n=== مثال: الحصول على ترندات الموضة ===")
    
    try:
        trends = get_fashion_trends(
            season="winter",
            category="clothing", 
            region="arab"
        )
        
        print(f"الموسم: {trends['season']}")
        print(f"الفئة: {trends['category']}")
        print(f"المنطقة: {trends['region']}")
        print(f"مستوى الثقة: {trends.get('confidence_score', 0)}")
        print("الترندات:")
        
        # عرض معلومات الترندات
        if 'trends' in trends:
            if isinstance(trends['trends'], dict):
                for key, value in trends['trends'].items():
                    print(f"  {key}: {value}")
            else:
                print(f"  {trends['trends']}")
        
        return trends
        
    except Exception as e:
        print(f"خطأ في الحصول على الترندات: {e}")
        return {}

def example_optimize_seo():
    """مثال: تحسين المحتوى لمحركات البحث"""
    print("\n=== مثال: تحسين المحتوى لمحركات البحث ===")
    
    # محتوى تجريبي
    sample_content = """
    # أزياء الصيف 2025

    مرحباً بكم في دليلنا الشامل لأحدث صيحات أزياء الصيف لعام 2025. 
    في هذا المقال سنستعرض معكم أفضل الاتجاهات في عالم الأزياء 
    التي ستسيطر على مشاهد الموضة هذا الصيف.

    ## الألوان الترند

    الألوان الأساسية لصيف 2025 تشمل:
    • الأزرق الفاتح والأزرق السماوي
    • الوردي الناعم واللاڤندر  
    • الأخضر الزمردي
    • الأصفر الزاهي

    ## القطع الأساسية

    تشمل التشكيلات الأساسية لصيف 2025:
    - الفساتين المطبوعة بالأزهار
    - القمصان الخفيفة والقطنية
    - البناطيل الواسعة والكاجوال
    - التنانير القصيرة والعصرية

    نصائح للتنسيق:
    اختر الألوان المتناسقة وادمج القطع بأناقة
    """
    
    target_keywords = ["أزياء صيف 2025", "موضة صيف", "أزياء كاجوال", "ألوان ترند"]
    
    try:
        seo_result = optimize_content_for_seo(
            content=sample_content,
            target_keywords=target_keywords,
            content_type="article",
            target_audience="fashion_enthusiasts"
        )
        
        print(f"نقاط SEO: {seo_result['seo_score']}/100")
        print(f"عدد الكلمات: {seo_result['word_count']}")
        print(f"نقاط سهولة القراءة: {seo_result['readability_score']}")
        
        print("\nكثافة الكلمات المفتاحية:")
        for keyword, density in seo_result['keyword_density'].items():
            print(f"  {keyword}: {density}%")
        
        print("\nاقتراحات التحسين:")
        for suggestion in seo_result['suggestions']:
            print(f"  • {suggestion}")
        
        print("\nالعناصر المحسنة:")
        for key, value in seo_result['optimized_elements'].items():
            print(f"  {key}: {value}")
        
        return seo_result
        
    except Exception as e:
        print(f"خطأ في تحسين SEO: {e}")
        return {}

def example_batch_generate():
    """مثال: توليد مقالات متعددة"""
    print("\n=== مثال: توليد مقالات متعددة ===")
    
    # إعدادات المقالات
    articles_config = [
        {
            "keywords": ["أحذية رياضية", "أديداس", "نايكي"],
            "title": "أفضل الأحذية الرياضية لعام 2025",
            "article_type": "review",
            "target_length": 600,
            "tone": "informative"
        },
        {
            "keywords": ["حقائب يد", "إكسسوارات", "أناقة"],
            "article_type": "fashion",
            "target_length": 500,
            "tone": "professional"
        },
        {
            "keywords": ["ملابس أطفال", "مودات صغار", "أزياء أطفال"],
            "article_type": "lifestyle",
            "target_length": 400,
            "tone": "casual"
        }
    ]
    
    try:
        results = batch_generate_articles(articles_config)
        
        print(f"تم توليد {len(results)} مقالات:")
        
        for i, article in enumerate(results, 1):
            if 'error' in article:
                print(f"  {i}. خطأ: {article['error']}")
            else:
                print(f"  {i}. {article['title']} (SEO: {article['seo_score']}/100)")
        
        return results
        
    except Exception as e:
        print(f"خطأ في التوليد الجماعي: {e}")
        return []

def example_complete_workflow():
    """مثال: سير عمل كامل من المنتج إلى المقال"""
    print("\n=== مثال: سير عمل كامل ===")
    
    # 1. بيانات المنتج
    product = {
        "name": "تيشيرت قطني أزرق",
        "category": "تيشيرتات",
        "brand": " Zara",
        "description": "تيشيرت قطني عالي الجودة، مناسب للاستخدام اليومي",
        "colors": ["أزرق", "أبيض", "أسود", "رمادي"]
    }
    
    try:
        # 2. استخراج الكلمات المفتاحية
        print("1. استخراج الكلمات المفتاحية...")
        keywords = extract_keywords_from_product(product)
        print(f"   تم استخراج {len(keywords)} كلمة مفتاحية")
        
        # 3. الحصول على الترندات
        print("2. الحصول على الترندات...")
        trends = get_fashion_trends(season="current", category="clothing")
        print(f"   تم الحصول على ترندات الموسم الحالي")
        
        # 4. توليد المقال
        print("3. توليد المقال...")
        article = generate_article_content(
            keywords=keywords[:5],  # أول 5 كلمات فقط
            title=f"دليل شامل عن {product['name']}",
            article_type="product_review",
            target_length=500
        )
        
        # 5. تحسين SEO
        print("4. تحسين محركات البحث...")
        seo_optimized = optimize_content_for_seo(
            content=article['content'],
            target_keywords=keywords[:3]
        )
        
        # 6. حفظ النتيجة
        print("5. حفظ النتائج...")
        final_article = {
            **article,
            'seo_optimization': seo_optimized,
            'source_product': product,
            'trends_used': trends,
            'keywords_extracted': keywords
        }
        
        save_path = save_article_to_file(final_article, f"complete_workflow_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json")
        
        print(f"\n✅ تم إكمال سير العمل بنجاح!")
        print(f"📄 العنوان: {article['title']}")
        print(f"🏆 نقاط SEO: {seo_optimized['seo_score']}/100")
        print(f"💾 الملف: {save_path}")
        
        return final_article
        
    except Exception as e:
        print(f"❌ خطأ في سير العمل: {e}")
        return None

# تشغيل الأمثلة
if __name__ == "__main__":
    print("🚀 أمثلة استخدام أدوات الذكاء الاصطناعي لتوليد المقالات")
    print("=" * 60)
    
    # تشغيل الأمثلة المختلفة
    example_generate_fashion_article()
    example_extract_product_keywords()
    example_get_fashion_trends()
    example_optimize_seo()
    example_batch_generate()
    example_complete_workflow()
    
    print("\n" + "=" * 60)
    print("✨ انتهت جميع الأمثلة!")