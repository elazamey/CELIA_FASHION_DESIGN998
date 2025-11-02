#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
اختبار سريع لنظام Analytics
"""

import requests
import json
from datetime import datetime

def test_analytics_api():
    """اختبار نقطة analytics الأساسية"""
    
    base_url = "http://localhost:8000"
    
    print("🔍 اختبار نظام Analytics...")
    
    # اختبار نقطة health
    try:
        response = requests.get(f"{base_url}/api/health")
        if response.status_code == 200:
            print("✅ نقطة health تعمل بشكل صحيح")
        else:
            print(f"❌ مشكلة في health: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ خطأ في الاتصال بـ backend: {e}")
        return False
    
    # اختبار نقطة analytics الأساسية
    try:
        # بدون dates - للـ last 30 days
        response = requests.get(f"{base_url}/api/analytics/dashboard/stats")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ نقطة dashboard/stats تعمل بشكل صحيح")
            print(f"📊 الإحصائيات الرئيسية:")
            print(f"  - إجمالي المستخدمين: {data.get('total_users', 0)}")
            print(f"  - إجمالي المنتجات: {data.get('total_products', 0)}")
            print(f"  - إجمالي الطلبات: {data.get('total_orders', 0)}")
            print(f"  - إجمالي الإيرادات: {data.get('total_revenue', 0)}")
            return True
        else:
            print(f"❌ مشكلة في analytics endpoint: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ خطأ في اختبار analytics: {e}")
        return False

def test_analytics_with_dates():
    """اختبار analytics مع تواريخ محددة"""
    
    base_url = "http://localhost:8000"
    
    try:
        # مع dates
        start_date = "2024-01-01"
        end_date = "2024-12-31"
        
        response = requests.get(
            f"{base_url}/api/analytics/dashboard/stats",
            params={
                "start_date": start_date,
                "end_date": end_date
            }
        )
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Analytics مع تواريخ محددة يعمل بشكل صحيح")
            return True
        else:
            print(f"❌ مشكلة مع dates: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ خطأ في اختبار analytics مع dates: {e}")
        return False

if __name__ == "__main__":
    print("🚀 بدء اختبار نظام Analytics...")
    
    # تشغيل الاختبارات
    success1 = test_analytics_api()
    success2 = test_analytics_with_dates()
    
    if success1 and success2:
        print("\n✅ جميع اختبارات Analytics نجحت!")
    else:
        print("\n❌ بعض الاختبارات فشلت")
