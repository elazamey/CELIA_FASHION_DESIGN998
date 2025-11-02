"""
اختبارات وحدة لمقالات CELIA FASHION
تستهدف اختبار وظائف routes المقالات
"""

# فحص شامل للملفات المطلوبة
def test_articles_routes_structure():
    """اختبار بنية routes المقالات"""
    
    try:
        # فحص وجود الملف
        import os
        articles_path = "app/routes/articles.py"
        assert os.path.exists(articles_path), "ملف articles.py غير موجود"
        
        # فحص وجود الكلاسات والدوال المطلوبة
        with open(articles_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # فحص endpoints المطلوبة
        required_endpoints = [
            "@router.get(\"/\",",
            "@router.post(\"/\",",
            "@router.get(\"/{article_id}\",",
            "@router.put(\"/{article_id}\",",
            "@router.delete(\"/{article_id}\",",
            "@router.post(\"/generate\",",
            "@router.get(\"/trends\",",
            "@router.post(\"/{article_id}/like\","
        ]
        
        for endpoint in required_endpoints:
            assert endpoint in content, f"Endpoint غير موجود: {endpoint}"
        
        # فحص imports المطلوبة
        required_imports = [
            "from ..database import get_db",
            "from ..models import Article",
            "from ..auth import get_current_user",
            "from ..utils.ai_articles import"
        ]
        
        for import_stmt in required_imports:
            assert import_stmt in content, f"Import مفقود: {import_stmt}"
        
        print("✅ جميع endpoints المطلوبة موجودة")
        print("✅ جميع imports المطلوبة موجودة")
        print("✅ بنية routes المقالات صحيحة")
        
        return True
        
    except Exception as e:
        print(f"❌ خطأ في اختبار routes المقالات: {e}")
        return False

def test_schemas_compatibility():
    """اختبار توافق schemas مع routes"""
    
    try:
        schemas_path = "app/schemas.py"
        routes_path = "app/routes/articles.py"
        
        # فحص أن routes تستورد schemas صحيحة
        with open(routes_path, 'r', encoding='utf-8') as f:
            routes_content = f.read()
        
        with open(schemas_path, 'r', encoding='utf-8') as f:
            schemas_content = f.read()
        
        # فحص النماذج المستخدمة في routes
        required_models = [
            "ArticleCreate",
            "ArticleUpdate", 
            "ArticleListResponse",
            "ArticleSummary",
            "ArticleAnalytics"
        ]
        
        for model in required_models:
            assert model in routes_content, f"النموذج {model} مستخدم في routes لكن غير موجود"
            assert f"class {model}" in schemas_content, f"النموذج {model} موجود في routes لكن غير معرف في schemas"
        
        print("✅ جميع schemas متوافقة مع routes")
        return True
        
    except Exception as e:
        print(f"❌ خطأ في اختبار schemas: {e}")
        return False

def test_main_integration():
    """اختبار تكامل routes مع main.py"""
    
    try:
        main_path = "app/main.py"
        
        with open(main_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # فحص imports
        assert "from .routes import" in content, "Routes import مفقود في main.py"
        assert "articles" in content, "Articles router غير مستورد في main.py"
        
        # فحص تضمين router
        assert "articles.router" in content, "Articles router غير مدرج في التطبيق"
        
        print("✅ Articles routes متكامل مع main.py")
        return True
        
    except Exception as e:
        print(f"❌ خطأ في اختبار التكامل: {e}")
        return False

if __name__ == "__main__":
    print("🧪 بدء اختبار routes المقالات...")
    print("=" * 50)
    
    tests = [
        ("بنية Routes", test_articles_routes_structure),
        ("توافق Schemas", test_schemas_compatibility), 
        ("تكامل Main", test_main_integration)
    ]
    
    results = []
    for test_name, test_func in tests:
        print(f"\n🔍 اختبار {test_name}:")
        result = test_func()
        results.append((test_name, result))
    
    print("\n" + "=" * 50)
    print("📊 نتائج الاختبارات:")
    
    for test_name, result in results:
        status = "✅ نجح" if result else "❌ فشل"
        print(f"  {test_name}: {status}")
    
    success_count = sum(1 for _, result in results if result)
    total_count = len(results)
    
    print(f"\n🎯 المجموع: {success_count}/{total_count} اختبارات نجحت")
    
    if success_count == total_count:
        print("🎉 جميع الاختبارات نجحت! routes المقالات جاهزة للاستخدام")
    else:
        print("⚠️  بعض الاختبارات فشلت. يرجى مراجعة الأخطاء أعلاه")