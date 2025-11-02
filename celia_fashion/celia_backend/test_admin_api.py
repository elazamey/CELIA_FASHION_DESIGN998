#!/usr/bin/env python3
"""
اختبار نظام Admin APIs
يقوم بفحص جميع endpoints الجديدة للأدمن
"""

import requests
import json
from datetime import datetime

# إعداد الاختبار
BASE_URL = "http://localhost:8000/api"
ADMIN_EMAIL = "admin@celia-fashion.com"
ADMIN_PASSWORD = "AdminPassword123!"

def test_admin_api():
    """اختبار جميع admin APIs"""
    print("🧪 بدء اختبار Admin APIs...")
    
    # تسجيل الدخول
    print("\n1️⃣ اختبار تسجيل الدخول...")
    login_data = {
        "email": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD
    }
    
    try:
        response = requests.post(f"{BASE_URL}/users/login", json=login_data)
        if response.status_code == 200:
            token_data = response.json()
            access_token = token_data['access_token']
            headers = {"Authorization": f"Bearer {access_token}"}
            print("✅ تم تسجيل الدخول بنجاح")
        else:
            print(f"❌ فشل تسجيل الدخول: {response.status_code}")
            print(response.text)
            return
    except Exception as e:
        print(f"❌ خطأ في تسجيل الدخول: {e}")
        return
    
    # اختبار dashboard
    print("\n2️⃣ اختبار لوحة التحكم...")
    try:
        response = requests.get(f"{BASE_URL}/admin/dashboard", headers=headers)
        if response.status_code == 200:
            dashboard = response.json()
            print("✅ تم جلب لوحة التحكم بنجاح")
            print(f"   📊 إجمالي المستخدمين: {dashboard['stats']['total_users']}")
            print(f"   🛍️ إجمالي المنتجات: {dashboard['stats']['total_products']}")
            print(f"   📦 إجمالي الطلبات: {dashboard['stats']['total_orders']}")
            print(f"   💰 إجمالي الإيرادات: ${dashboard['stats']['total_revenue']}")
        else:
            print(f"❌ فشل في جلب لوحة التحكم: {response.status_code}")
    except Exception as e:
        print(f"❌ خطأ في لوحة التحكم: {e}")
    
    # اختبار إحصائيات
    print("\n3️⃣ اختبار الإحصائيات...")
    try:
        response = requests.get(f"{BASE_URL}/admin/stats", headers=headers)
        if response.status_code == 200:
            stats = response.json()
            print("✅ تم جلب الإحصائيات بنجاح")
            print(f"   📈 معدل النمو: {stats.get('user_growth_rate', 0):.1f}%")
            print(f"   🎯 معدل التحويل: {stats.get('conversion_rate', 0):.2f}%")
        else:
            print(f"❌ فشل في جلب الإحصائيات: {response.status_code}")
    except Exception as e:
        print(f"❌ خطأ في الإحصائيات: {e}")
    
    # اختبار إدارة المستخدمين
    print("\n4️⃣ اختبار إدارة المستخدمين...")
    try:
        response = requests.get(f"{BASE_URL}/admin/users?limit=5", headers=headers)
        if response.status_code == 200:
            users = response.json()
            print("✅ تم جلب قائمة المستخدمين بنجاح")
            print(f"   📋 عدد المستخدمين: {len(users)}")
            if users:
                print(f"   👤 أول مستخدم: {users[0]['full_name']} ({users[0]['email']})")
        else:
            print(f"❌ فشل في جلب المستخدمين: {response.status_code}")
    except Exception as e:
        print(f"❌ خطأ في إدارة المستخدمين: {e}")
    
    # اختبار إدارة المنتجات
    print("\n5️⃣ اختبار إدارة المنتجات...")
    try:
        response = requests.get(f"{BASE_URL}/admin/products?limit=5", headers=headers)
        if response.status_code == 200:
            products = response.json()
            print("✅ تم جلب قائمة المنتجات بنجاح")
            print(f"   📦 عدد المنتجات: {len(products)}")
            if products:
                print(f"   🛍️ أول منتج: {products[0]['name']} - ${products[0]['price']}")
        else:
            print(f"❌ فشل في جلب المنتجات: {response.status_code}")
    except Exception as e:
        print(f"❌ خطأ في إدارة المنتجات: {e}")
    
    # اختبار إدارة المقالات
    print("\n6️⃣ اختبار إدارة المقالات...")
    try:
        response = requests.get(f"{BASE_URL}/admin/articles?limit=5", headers=headers)
        if response.status_code == 200:
            articles = response.json()
            print("✅ تم جلب قائمة المقالات بنجاح")
            print(f"   📄 عدد المقالات: {len(articles)}")
            if articles:
                print(f"   📝 أول مقال: {articles[0]['title']}")
        else:
            print(f"❌ فشل في جلب المقالات: {response.status_code}")
    except Exception as e:
        print(f"❌ خطأ في إدارة المقالات: {e}")
    
    # اختبار إضافة منتج جديد
    print("\n7️⃣ اختبار إضافة منتج...")
    try:
        product_data = {
            "name": "منتج تجريبي للأدمن",
            "slug": "test-admin-product",
            "description": "هذا منتج تجريبي لاختبار API الأدمن",
            "short_description": "منتج تجريبي",
            "price": 99.99,
            "sku": "ADMIN-TEST-001",
            "quantity": 10,
            "min_stock_level": 5,
            "main_image": "https://example.com/test.jpg",
            "gallery_images": [],
            "category_ids": [],
            "is_active": True,
            "is_featured": False
        }
        
        response = requests.post(f"{BASE_URL}/admin/products", json=product_data, headers=headers)
        if response.status_code == 200:
            new_product = response.json()
            product_id = new_product['id']
            print("✅ تم إضافة منتج جديد بنجاح")
            print(f"   🆔 معرف المنتج: {product_id}")
            
            # اختبار تحديث المنتج
            print("\n8️⃣ اختبار تحديث المنتج...")
            update_data = {
                "name": "منتج تجريبي محدّث",
                "price": 89.99
            }
            
            response = requests.put(f"{BASE_URL}/admin/products/{product_id}", json=update_data, headers=headers)
            if response.status_code == 200:
                print("✅ تم تحديث المنتج بنجاح")
            else:
                print(f"❌ فشل في تحديث المنتج: {response.status_code}")
            
            # اختبار حذف المنتج
            print("\n9️⃣ اختبار حذف المنتج...")
            response = requests.delete(f"{BASE_URL}/admin/products/{product_id}", headers=headers)
            if response.status_code == 200:
                print("✅ تم حذف المنتج بنجاح")
            else:
                print(f"❌ فشل في حذف المنتج: {response.status_code}")
                
        else:
            print(f"❌ فشل في إضافة منتج: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ خطأ في إضافة منتج: {e}")
    
    # اختبار إضافة مقال جديد
    print("\n🔟 اختبار إضافة مقال...")
    try:
        article_data = {
            "title": "مقال تجريبي للأدمن",
            "content": "هذا محتوى المقال التجريبي لاختبار API الأدمن. المقال يحتوي على معلومات مفيدة ومثيرة للاهتمام.",
            "excerpt": "مقتطف من المقال التجريبي",
            "author_id": 1,
            "is_published": False,
            "is_featured": False
        }
        
        response = requests.post(f"{BASE_URL}/admin/articles", json=article_data, headers=headers)
        if response.status_code == 200:
            new_article = response.json()
            print("✅ تم إضافة مقال جديد بنجاح")
            print(f"   📝 معرف المقال: {new_article['article_id']}")
        else:
            print(f"❌ فشل في إضافة مقال: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ خطأ في إضافة مقال: {e}")
    
    print("\n🎉 تم الانتهاء من اختبار Admin APIs!")

def check_server_status():
    """فحص حالة الخادم"""
    print("🔍 فحص حالة الخادم...")
    try:
        response = requests.get("http://localhost:8000/api/health", timeout=5)
        if response.status_code == 200:
            health = response.json()
            print(f"✅ الخادم يعمل: {health['status']}")
            return True
        else:
            print(f"❌ الخادم لا يستجيب: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ لا يمكن الاتصال بالخادم: {e}")
        print("💡 تأكد من تشغيل الخادم: python run_backend.py")
        return False

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 CELIA FASHION - اختبار Admin APIs")
    print("=" * 60)
    
    # فحص الخادم أولاً
    if check_server_status():
        test_admin_api()
    else:
        print("\n❌ لا يمكن المتابعة بدون خادم نشط")
    
    print("\n" + "=" * 60)