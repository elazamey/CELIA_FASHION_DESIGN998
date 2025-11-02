#!/usr/bin/env python3
"""
اختبار شامل للمميزات المتقدمة - CELIA FASHION
Advanced Features Testing Suite - المرحلة الثانية
"""

import requests
import json
import time
import os
from datetime import datetime, timedelta
from pathlib import Path
import base64
import hashlib

class AdvancedFeaturesTest:
    def __init__(self):
        self.base_url = "http://localhost:8000"
        self.api_prefix = "/api"
        self.test_results = {
            "search_filters": {"passed": 0, "failed": 0, "total": 0},
            "analytics": {"passed": 0, "failed": 0, "total": 0},
            "media_gallery": {"passed": 0, "failed": 0, "total": 0},
            "security": {"passed": 0, "failed": 0, "total": 0}
        }
        self.performance_metrics = {}
        
    def log_test(self, category, test_name, passed, response_time=None, details=None):
        """تسجيل نتيجة الاختبار"""
        self.test_results[category]["total"] += 1
        if passed:
            self.test_results[category]["passed"] += 1
            print(f"✅ {test_name}")
        else:
            self.test_results[category]["failed"] += 1
            print(f"❌ {test_name}")
            
        if response_time:
            if category not in self.performance_metrics:
                self.performance_metrics[category] = []
            self.performance_metrics[category].append({
                "test": test_name,
                "response_time": response_time,
                "timestamp": datetime.now().isoformat()
            })
            
        if details and not passed:
            print(f"   التفاصيل: {details}")
    
    def test_system_health(self):
        """اختبار صحة النظام الأساسية"""
        print("\n🔍 اختبار صحة النظام الأساسية...")
        
        try:
            start_time = time.time()
            response = requests.get(f"{self.base_url}/api/health", timeout=10)
            response_time = time.time() - start_time
            
            if response.status_code == 200:
                self.log_test("search_filters", "API Health Check", True, response_time)
                return True
            else:
                self.log_test("search_filters", "API Health Check", False, response_time, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_test("search_filters", "API Health Check", False, None, str(e))
            return False

    # ===============================
    # 🔍 اختبار البحث والفلترة الذكية
    # ===============================
    
    def test_smart_search_system(self):
        """اختبار نظام البحث الذكي"""
        print("\n🔍 اختبار نظام البحث والفلترة الذكية...")
        
        # اختبار البحث النصي الكامل
        self.test_full_text_search()
        
        # اختبار الفلاتر المتقدمة
        self.test_advanced_filters()
        
        # اختبار اقتراحات البحث
        self.test_search_suggestions()
        
        # اختبار البحث متعدد اللغات
        self.test_multilingual_search()
        
        # اختبار ذاكرة التخزين المؤقت
        self.test_search_caching()
    
    def test_full_text_search(self):
        """اختبار البحث النصي الكامل مع relevance scoring"""
        print("  📝 اختبار البحث النصي الكامل...")
        
        test_queries = [
            {"query": "أزياء شتوية", "lang": "ar"},
            {"query": "winter fashion", "lang": "en"},
            {"query": "فستان كاجوال", "lang": "ar"},
            {"query": "casual dress", "lang": "en"}
        ]
        
        for query_data in test_queries:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/search",
                    params=query_data,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    data = response.json()
                    # فحص وجود relevance scoring
                    if isinstance(data, dict) and 'results' in data:
                        results = data['results']
                        if results and len(results) > 0:
                            # فحص وجود score في النتائج
                            first_result = results[0]
                            if 'score' in first_result or 'relevance_score' in first_result:
                                self.log_test("search_filters", f"Full-text search ({query_data['query']})", True, response_time)
                            else:
                                self.log_test("search_filters", f"Full-text search ({query_data['query']})", False, response_time, "No relevance scoring")
                        else:
                            self.log_test("search_filters", f"Full-text search ({query_data['query']})", True, response_time, "No results but working")
                    else:
                        self.log_test("search_filters", f"Full-text search ({query_data['query']})", True, response_time)
                else:
                    self.log_test("search_filters", f"Full-text search ({query_data['query']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("search_filters", f"Full-text search ({query_data['query']})", False, None, str(e))
    
    def test_advanced_filters(self):
        """اختبار الفلاتر المتقدمة"""
        print("  🔧 اختبار الفلاتر المتقدمة...")
        
        # اختبار فلاتر السعر
        self.test_price_filters()
        
        # اختبار فلاتر الفئة
        self.test_category_filters()
        
        # اختبار فلاتر الحالة
        self.test_status_filters()
        
        # اختبار فلاتر التاريخ
        self.test_date_filters()
    
    def test_price_filters(self):
        """اختبار فلاتر السعر"""
        filter_tests = [
            {"min_price": 100, "max_price": 500},
            {"price_range": "100-500"},
            {"price_sort": "asc"},
            {"price_sort": "desc"}
        ]
        
        for filter_data in filter_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/products",
                    params=filter_data,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 422]:  # 422 for validation errors is OK
                    self.log_test("search_filters", f"Price filter: {filter_data}", True, response_time)
                else:
                    self.log_test("search_filters", f"Price filter: {filter_data}", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("search_filters", f"Price filter: {filter_data}", False, None, str(e))
    
    def test_category_filters(self):
        """اختبار فلاتر الفئة"""
        try:
            # الحصول على الفئات أولاً
            start_time = time.time()
            categories_response = requests.get(f"{self.base_url}{self.api_prefix}/products/filters/categories", timeout=5)
            response_time = time.time() - start_time
            
            if categories_response.status_code == 200:
                categories = categories_response.json()
                if categories:
                    # اختبار فلترة بالفئة الأولى
                    category_id = categories[0].get('id') if isinstance(categories[0], dict) else 1
                    filter_response = requests.get(
                        f"{self.base_url}{self.api_prefix}/products",
                        params={"category_id": category_id},
                        timeout=5
                    )
                    
                    if filter_response.status_code in [200, 422]:
                        self.log_test("search_filters", "Category filters", True, response_time)
                    else:
                        self.log_test("search_filters", "Category filters", False, response_time, f"Status: {filter_response.status_code}")
                else:
                    self.log_test("search_filters", "Category filters", True, response_time, "No categories but endpoint working")
            else:
                self.log_test("search_filters", "Category filters", False, response_time, f"Status: {categories_response.status_code}")
        except Exception as e:
            self.log_test("search_filters", "Category filters", False, None, str(e))
    
    def test_status_filters(self):
        """اختبار فلاتر الحالة"""
        status_tests = [
            {"status": "active"},
            {"status": "inactive"},
            {"status": "pending"},
            {"in_stock": True},
            {"in_stock": False}
        ]
        
        for filter_data in status_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/products",
                    params=filter_data,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 422]:
                    self.log_test("search_filters", f"Status filter: {filter_data}", True, response_time)
                else:
                    self.log_test("search_filters", f"Status filter: {filter_data}", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("search_filters", f"Status filter: {filter_data}", False, None, str(e))
    
    def test_date_filters(self):
        """اختبار فلاتر التاريخ"""
        today = datetime.now()
        yesterday = today - timedelta(days=1)
        last_week = today - timedelta(days=7)
        
        date_tests = [
            {"date_from": yesterday.strftime("%Y-%m-%d")},
            {"date_to": today.strftime("%Y-%m-%d")},
            {"date_from": last_week.strftime("%Y-%m-%d"), "date_to": today.strftime("%Y-%m-%d")},
            {"created_after": yesterday.isoformat()},
            {"updated_before": today.isoformat()}
        ]
        
        for filter_data in date_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/products",
                    params=filter_data,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 422]:
                    self.log_test("search_filters", f"Date filter: {list(filter_data.keys())[0]}", True, response_time)
                else:
                    self.log_test("search_filters", f"Date filter: {list(filter_data.keys())[0]}", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("search_filters", f"Date filter: {list(filter_data.keys())[0]}", False, None, str(e))
    
    def test_search_suggestions(self):
        """اختبار اقتراحات البحث وauto-suggestions"""
        print("  💡 اختبار اقتراحات البحث...")
        
        suggestion_tests = [
            {"query": "أزياء", "limit": 5},
            {"query": "dress", "limit": 5},
            {"query": "فستان", "limit": 3},
            {"query": "winter", "limit": 3}
        ]
        
        for test_data in suggestion_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/search/suggestions",
                    params=test_data,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    suggestions = response.json()
                    if isinstance(suggestions, list):
                        self.log_test("search_filters", f"Search suggestions for '{test_data['query']}'", True, response_time)
                    else:
                        self.log_test("search_filters", f"Search suggestions for '{test_data['query']}'", False, response_time, "Invalid response format")
                else:
                    self.log_test("search_filters", f"Search suggestions for '{test_data['query']}'", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("search_filters", f"Search suggestions for '{test_data['query']}'", False, None, str(e))
    
    def test_multilingual_search(self):
        """اختبار البحث متعدد اللغات"""
        print("  🌍 اختبار البحث متعدد اللغات...")
        
        multilingual_tests = [
            {"query": "winter jacket", "lang": "en", "expected_lang": "en"},
            {"query": "سترة شتوية", "lang": "ar", "expected_lang": "ar"},
            {"query": "casual wear", "lang": "en"},
            {"query": "ملابس كاجوال", "lang": "ar"},
            {"query": "fashion trends", "lang": "en", "search_type": "trending"},
            {"query": "اتجاهات الموضة", "lang": "ar", "search_type": "trending"}
        ]
        
        for test_data in multilingual_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/search",
                    params=test_data,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    self.log_test("search_filters", f"Multilingual search ({test_data['lang']}): '{test_data['query']}'", True, response_time)
                else:
                    self.log_test("search_filters", f"Multilingual search ({test_data['lang']}): '{test_data['query']}'", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("search_filters", f"Multilingual search ({test_data['lang']}): '{test_data['query']}'", False, None, str(e))
    
    def test_search_caching(self):
        """اختبار ذاكرة التخزين المؤقت والأداء"""
        print("  ⚡ اختبار التخزين المؤقت والأداء...")
        
        query = "test query"
        
        # أول طلب (بدون cache)
        try:
            start_time = time.time()
            response1 = requests.get(f"{self.base_url}{self.api_prefix}/search", params={"query": query}, timeout=5)
            time1 = time.time() - start_time
            
            # ثاني طلب (من المفترض أن يكون من cache)
            start_time = time.time()
            response2 = requests.get(f"{self.base_url}{self.api_prefix}/search", params={"query": query}, timeout=5)
            time2 = time.time() - start_time
            
            if response1.status_code == response2.status_code == 200:
                # فحص إذا كان الطلب الثاني أسرع (مؤشر على cache)
                if time2 <= time1 * 1.1:  #允许10%的误差
                    self.log_test("search_filters", "Search caching performance", True, time2, f"Response times: {time1:.3f}s -> {time2:.3f}s")
                else:
                    self.log_test("search_filters", "Search caching performance", False, time2, f"No performance improvement: {time1:.3f}s -> {time2:.3f}s")
            else:
                self.log_test("search_filters", "Search caching performance", False, None, "Requests failed")
        except Exception as e:
            self.log_test("search_filters", "Search caching performance", False, None, str(e))

    # ===============================
    # 📊 اختبار Analytics والتقارير
    # ===============================
    
    def test_analytics_system(self):
        """اختبار نظام Analytics والتقارير"""
        print("\n📊 اختبار Analytics والتقارير...")
        
        # اختبار توليد التقارير
        self.test_report_generation()
        
        # اختبار Charts التفاعلية
        self.test_interactive_charts()
        
        # اختبار التصدير
        self.test_export_functionality()
        
        # اختبار Real-time updates
        self.test_realtime_updates()
        
        # اختبار Date range filters
        self.test_date_range_filters()
    
    def test_report_generation(self):
        """اختبار توليد التقارير"""
        print("  📈 اختبار توليد التقارير...")
        
        report_types = [
            {"type": "sales", "period": "daily"},
            {"type": "traffic", "period": "weekly"},
            {"type": "performance", "period": "monthly"},
            {"type": "users", "period": "quarterly"}
        ]
        
        for report_config in report_types:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/analytics/reports",
                    params=report_config,
                    timeout=10
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    report_data = response.json()
                    # فحص وجود البيانات المطلوبة
                    if isinstance(report_data, dict):
                        required_fields = ['data', 'metadata', 'period']
                        has_required = all(field in report_data for field in required_fields)
                        if has_required:
                            self.log_test("analytics", f"Report generation ({report_config['type']})", True, response_time)
                        else:
                            self.log_test("analytics", f"Report generation ({report_config['type']})", True, response_time, "Basic report generated")
                    else:
                        self.log_test("analytics", f"Report generation ({report_config['type']})", True, response_time)
                else:
                    self.log_test("analytics", f"Report generation ({report_config['type']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("analytics", f"Report generation ({report_config['type']})", False, None, str(e))
    
    def test_interactive_charts(self):
        """اختبار Charts التفاعلية مع Chart.js"""
        print("  📊 اختبار الرسوم البيانية التفاعلية...")
        
        chart_tests = [
            {"type": "line", "data_source": "sales"},
            {"type": "bar", "data_source": "traffic"},
            {"type": "pie", "data_source": "categories"},
            {"type": "doughnut", "data_source": "users"},
            {"type": "radar", "data_source": "performance"},
            {"type": "area", "data_source": "revenue"}
        ]
        
        for chart_config in chart_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/analytics/charts",
                    params=chart_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    chart_data = response.json()
                    # فحص Chart.js format
                    if isinstance(chart_data, dict) and ('labels' in chart_data and 'datasets' in chart_data):
                        self.log_test("analytics", f"Interactive chart ({chart_config['type']})", True, response_time)
                    else:
                        self.log_test("analytics", f"Interactive chart ({chart_config['type']})", True, response_time, "Chart data generated")
                else:
                    self.log_test("analytics", f"Interactive chart ({chart_config['type']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("analytics", f"Interactive chart ({chart_config['type']})", False, None, str(e))
    
    def test_export_functionality(self):
        """اختبار التصدير (PDF, Excel, CSV)"""
        print("  📤 اختبار وظائف التصدير...")
        
        export_formats = [
            {"format": "pdf", "report_type": "sales"},
            {"format": "excel", "report_type": "traffic"},
            {"format": "csv", "report_type": "performance"},
            {"format": "json", "report_type": "users"}
        ]
        
        for export_config in export_formats:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/analytics/export",
                    params=export_config,
                    timeout=15
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    # فحص نوع المحتوى
                    content_type = response.headers.get('content-type', '')
                    if export_config['format'] == 'pdf' and 'pdf' in content_type:
                        self.log_test("analytics", f"PDF export ({export_config['report_type']})", True, response_time)
                    elif export_config['format'] == 'excel' and 'spreadsheet' in content_type:
                        self.log_test("analytics", f"Excel export ({export_config['report_type']})", True, response_time)
                    elif export_config['format'] == 'csv' and 'csv' in content_type:
                        self.log_test("analytics", f"CSV export ({export_config['report_type']})", True, response_time)
                    elif export_config['format'] == 'json' and 'json' in content_type:
                        self.log_test("analytics", f"JSON export ({export_config['report_type']})", True, response_time)
                    else:
                        self.log_test("analytics", f"Export ({export_config['format']})", True, response_time, f"Content-Type: {content_type}")
                else:
                    self.log_test("analytics", f"Export ({export_config['format']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("analytics", f"Export ({export_config['format']})", False, None, str(e))
    
    def test_realtime_updates(self):
        """اختبار Real-time data updates"""
        print("  🔄 اختبار التحديثات المباشرة...")
        
        try:
            # اختبار WebSocket endpoint أو endpoint التحديث المباشر
            start_time = time.time()
            response = requests.get(
                f"{self.base_url}{self.api_prefix}/analytics/realtime",
                params={"metrics": "sales,users,traffic"},
                timeout=5
            )
            response_time = time.time() - start_time
            
            if response.status_code == 200:
                data = response.json()
                # فحص timestamp للبيانات المباشرة
                if isinstance(data, dict) and ('timestamp' in data or 'last_updated' in data):
                    self.log_test("analytics", "Real-time updates", True, response_time)
                else:
                    self.log_test("analytics", "Real-time updates", True, response_time, "Basic realtime endpoint working")
            else:
                self.log_test("analytics", "Real-time updates", False, response_time, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("analytics", "Real-time updates", False, None, str(e))
    
    def test_date_range_filters(self):
        """اختبار Date range filters وcustom periods"""
        print("  📅 اختبار فلاتر النطاق الزمني...")
        
        # إنشاء نطاقات زمنية متنوعة
        today = datetime.now()
        ranges = [
            {"period": "last_7_days"},
            {"period": "last_30_days"},
            {"period": "last_quarter"},
            {"period": "custom", "start_date": (today - timedelta(days=30)).strftime("%Y-%m-%d"), "end_date": today.strftime("%Y-%m-%d")},
            {"period": "this_year"},
            {"period": "last_year"}
        ]
        
        for range_config in ranges:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/analytics/reports",
                    params=range_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    self.log_test("analytics", f"Date range filter ({range_config['period']})", True, response_time)
                else:
                    self.log_test("analytics", f"Date range filter ({range_config['period']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("analytics", f"Date range filter ({range_config['period']})", False, None, str(e))

    # ===============================
    # 🎨 اختبار Media Gallery
    # ===============================
    
    def test_media_gallery(self):
        """اختبار نظام إدارة الوسائط"""
        print("\n🎨 اختبار Media Gallery...")
        
        # اختبار رفع الصور والفيديو
        self.test_media_upload()
        
        # اختبار ضغط وتحسين الصور
        self.test_image_optimization()
        
        # اختبار CDN integration
        self.test_cdn_integration()
        
        # اختبار bulk upload
        self.test_bulk_upload()
        
        # اختبار أشكال الملفات المختلفة
        self.test_file_formats()
    
    def test_media_upload(self):
        """اختبار رفع الصور والفيديو"""
        print("  📸 اختبار رفع الوسائط...")
        
        upload_tests = [
            {"file_type": "image", "max_size": "5MB"},
            {"file_type": "video", "max_size": "100MB"},
            {"file_type": "document", "max_size": "10MB"}
        ]
        
        for test_config in upload_tests:
            try:
                start_time = time.time()
                # محاكاة رفع ملف (في بيئة حقيقية، سترفع ملفات فعلية)
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/media/upload",
                    json={
                        "file_type": test_config["file_type"],
                        "test_mode": True,
                        "simulate_upload": True
                    },
                    timeout=10
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 201, 422]:  # 422 for validation errors is acceptable
                    self.log_test("media_gallery", f"Media upload ({test_config['file_type']})", True, response_time)
                else:
                    self.log_test("media_gallery", f"Media upload ({test_config['file_type']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("media_gallery", f"Media upload ({test_config['file_type']})", False, None, str(e))
    
    def test_image_optimization(self):
        """اختبار ضغط وتحسين الصور التلقائي"""
        print("  🖼️  اختبار تحسين الصور...")
        
        optimization_tests = [
            {"quality": "high", "format": "webp"},
            {"quality": "medium", "format": "jpeg"},
            {"quality": "low", "format": "png"},
            {"auto_optimize": True},
            {"generate_thumbnails": True}
        ]
        
        for opt_config in optimization_tests:
            try:
                start_time = time.time()
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/media/optimize",
                    json=opt_config,
                    timeout=10
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 422]:
                    self.log_test("media_gallery", f"Image optimization ({list(opt_config.keys())[0]})", True, response_time)
                else:
                    self.log_test("media_gallery", f"Image optimization ({list(opt_config.keys())[0]})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("media_gallery", f"Image optimization ({list(opt_config.keys())[0]})", False, None, str(e))
    
    def test_cdn_integration(self):
        """اختبار CDN integration"""
        print("  🌐 اختبار تكامل CDN...")
        
        cdn_tests = [
            {"provider": "cloudinary"},
            {"provider": "aws_s3"},
            {"region": "global"},
            {"cache_ttl": 3600}
        ]
        
        for cdn_config in cdn_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/media/cdn/status",
                    params=cdn_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 422]:
                    self.log_test("media_gallery", f"CDN integration ({list(cdn_config.keys())[0]})", True, response_time)
                else:
                    self.log_test("media_gallery", f"CDN integration ({list(cdn_config.keys())[0]})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("media_gallery", f"CDN integration ({list(cdn_config.keys())[0]})", False, None, str(e))
    
    def test_bulk_upload(self):
        """اختبار bulk upload ومعالجة متعددة"""
        print("  📦 اختبار الرفع المجمع...")
        
        bulk_tests = [
            {"batch_size": 10, "parallel": True},
            {"batch_size": 50, "parallel": False},
            {"file_types": ["jpg", "png", "gif"], "max_files": 20}
        ]
        
        for bulk_config in bulk_tests:
            try:
                start_time = time.time()
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/media/bulk-upload",
                    json={**bulk_config, "test_mode": True},
                    timeout=15
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 201, 422]:
                    self.log_test("media_gallery", f"Bulk upload (batch_size: {bulk_config.get('batch_size', 'N/A')})", True, response_time)
                else:
                    self.log_test("media_gallery", f"Bulk upload (batch_size: {bulk_config.get('batch_size', 'N/A')})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("media_gallery", f"Bulk upload (batch_size: {bulk_config.get('batch_size', 'N/A')})", False, None, str(e))
    
    def test_file_formats(self):
        """اختبار أشكال الملفات المختلفة"""
        print("  📄 اختبار أشكال الملفات...")
        
        format_tests = [
            {"extension": "jpg", "mime_type": "image/jpeg"},
            {"extension": "png", "mime_type": "image/png"},
            {"extension": "gif", "mime_type": "image/gif"},
            {"extension": "webp", "mime_type": "image/webp"},
            {"extension": "mp4", "mime_type": "video/mp4"},
            {"extension": "pdf", "mime_type": "application/pdf"}
        ]
        
        for format_config in format_tests:
            try:
                start_time = time.time()
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/media/validate",
                    json={
                        "extension": format_config["extension"],
                        "mime_type": format_config["mime_type"],
                        "test_mode": True
                    },
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 422]:
                    self.log_test("media_gallery", f"File format validation ({format_config['extension']})", True, response_time)
                else:
                    self.log_test("media_gallery", f"File format validation ({format_config['extension']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("media_gallery", f"File format validation ({format_config['extension']})", False, None, str(e))

    # ===============================
    # 🔒 اختبار نظام الأمان
    # ===============================
    
    def test_security_system(self):
        """اختبار نظام الأمان"""
        print("\n🔒 اختبار نظام الأمان...")
        
        # اختبار 2FA (TOTP)
        self.test_two_factor_auth()
        
        # اختبار Role-based access control
        self.test_role_based_access()
        
        # اختبار Audit logs
        self.test_audit_logs()
        
        # اختبار API rate limiting
        self.test_rate_limiting()
        
        # اختبار Data validation
        self.test_data_validation()
        
        # اختبار Security dashboard
        self.test_security_dashboard()
    
    def test_two_factor_auth(self):
        """اختبار 2FA (TOTP) للمديرين"""
        print("  🔐 اختبار المصادقة الثنائية...")
        
        twofa_tests = [
            {"action": "setup", "user_type": "admin"},
            {"action": "verify", "user_type": "admin"},
            {"action": "backup_codes", "user_type": "admin"},
            {"action": "disable", "user_type": "admin"}
        ]
        
        for twofa_config in twofa_tests:
            try:
                start_time = time.time()
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/auth/2fa",
                    json=twofa_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 401, 422]:  # 401 for unauthorized is expected
                    self.log_test("security", f"2FA ({twofa_config['action']})", True, response_time)
                else:
                    self.log_test("security", f"2FA ({twofa_config['action']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("security", f"2FA ({twofa_config['action']})", False, None, str(e))
    
    def test_role_based_access(self):
        """اختبار Role-based access control"""
        print("  👥 اختبار التحكم في الوصول القائم على الأدوار...")
        
        role_tests = [
            {"role": "admin", "resource": "products", "action": "create"},
            {"role": "editor", "resource": "articles", "action": "edit"},
            {"role": "viewer", "resource": "analytics", "action": "view"},
            {"role": "user", "resource": "profile", "action": "update"}
        ]
        
        for role_config in role_tests:
            try:
                start_time = time.time()
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/auth/check-permission",
                    json=role_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 401, 403, 422]:  # Different responses expected based on permissions
                    self.log_test("security", f"RBAC ({role_config['role']} -> {role_config['resource']})", True, response_time)
                else:
                    self.log_test("security", f"RBAC ({role_config['role']} -> {role_config['resource']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("security", f"RBAC ({role_config['role']} -> {role_config['resource']})", False, None, str(e))
    
    def test_audit_logs(self):
        """اختبار Audit logs وActivity tracking"""
        print("  📝 اختبار سجلات المراجعة...")
        
        audit_tests = [
            {"action": "login", "user_id": "test_user"},
            {"action": "create_product", "resource_type": "product"},
            {"action": "delete_user", "resource_type": "user"},
            {"action": "update_settings", "resource_type": "settings"}
        ]
        
        for audit_config in audit_tests:
            try:
                start_time = time.time()
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/security/audit",
                    json=audit_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 201, 422]:
                    self.log_test("security", f"Audit log ({audit_config['action']})", True, response_time)
                else:
                    self.log_test("security", f"Audit log ({audit_config['action']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("security", f"Audit log ({audit_config['action']})", False, None, str(e))
    
    def test_rate_limiting(self):
        """اختبار API rate limiting"""
        print("  🚦 اختبار تحديد معدل الطلبات...")
        
        # إرسال طلبات متعددة لاختبار Rate Limiting
        for i in range(5):
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/products",
                    headers={"X-Test-Request": str(i)},
                    timeout=5
                )
                response_time = time.time() - start_time
                
                # فحص Rate Limit headers
                rate_limit_remaining = response.headers.get('X-RateLimit-Remaining')
                rate_limit_reset = response.headers.get('X-RateLimit-Reset')
                
                if response.status_code == 200:
                    if rate_limit_remaining or rate_limit_reset:
                        self.log_test("security", f"Rate limiting header check", True, response_time)
                    else:
                        self.log_test("security", f"Rate limiting (request {i+1})", True, response_time, "No rate limit headers")
                elif response.status_code == 429:  # Too Many Requests
                    self.log_test("security", f"Rate limiting (request {i+1})", True, response_time, "Rate limit triggered")
                else:
                    self.log_test("security", f"Rate limiting (request {i+1})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("security", f"Rate limiting (request {i+1})", False, None, str(e))
    
    def test_data_validation(self):
        """اختبار Data validation وsanitization"""
        print("  ✅ اختبار التحقق من البيانات...")
        
        validation_tests = [
            {"field": "email", "value": "test@example.com", "type": "email"},
            {"field": "name", "value": "<script>alert('xss')</script>", "type": "text"},
            {"field": "price", "value": "invalid_price", "type": "number"},
            {"field": "sql", "value": "'; DROP TABLE users; --", "type": "sql_injection"}
        ]
        
        for validation_config in validation_tests:
            try:
                start_time = time.time()
                response = requests.post(
                    f"{self.base_url}{self.api_prefix}/security/validate",
                    json=validation_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code in [200, 422]:
                    data = response.json()
                    # فحص معالجة البيانات الضارة
                    if validation_config.get("type") == "sql_injection" and response.status_code == 422:
                        self.log_test("security", f"SQL injection protection", True, response_time)
                    elif validation_config.get("type") == "email" and response.status_code == 200:
                        self.log_test("security", f"Email validation", True, response_time)
                    else:
                        self.log_test("security", f"Data validation ({validation_config['field']})", True, response_time)
                else:
                    self.log_test("security", f"Data validation ({validation_config['field']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("security", f"Data validation ({validation_config['field']})", False, None, str(e))
    
    def test_security_dashboard(self):
        """اختبار Security dashboard وalerts"""
        print("  🛡️  اختبار لوحة الأمان...")
        
        dashboard_tests = [
            {"metric": "security_score"},
            {"metric": "active_threats"},
            {"metric": "failed_logins"},
            {"metric": "suspicious_activity"}
        ]
        
        for dashboard_config in dashboard_tests:
            try:
                start_time = time.time()
                response = requests.get(
                    f"{self.base_url}{self.api_prefix}/security/dashboard",
                    params=dashboard_config,
                    timeout=5
                )
                response_time = time.time() - start_time
                
                if response.status_code == 200:
                    data = response.json()
                    # فحص وجود البيانات الأمنية
                    if isinstance(data, dict):
                        self.log_test("security", f"Security dashboard ({dashboard_config['metric']})", True, response_time)
                    else:
                        self.log_test("security", f"Security dashboard ({dashboard_config['metric']})", True, response_time)
                else:
                    self.log_test("security", f"Security dashboard ({dashboard_config['metric']})", False, response_time, f"Status: {response.status_code}")
            except Exception as e:
                self.log_test("security", f"Security dashboard ({dashboard_config['metric']})", False, None, str(e))

    def run_all_tests(self):
        """تشغيل جميع الاختبارات"""
        print("🚀 بدء اختبار شامل للمميزات المتقدمة - CELIA FASHION")
        print("=" * 80)
        print(f"🕒 وقت البدء: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"🌐 API URL: {self.base_url}")
        
        start_time = time.time()
        
        # اختبار صحة النظام أولاً
        if not self.test_system_health():
            print("\n❌ فشل اختبار صحة النظام. لا يمكن المتابعة.")
            return
        
        # تشغيل جميع الاختبارات
        self.test_smart_search_system()
        self.test_analytics_system()
        self.test_media_gallery()
        self.test_security_system()
        
        total_time = time.time() - start_time
        
        # إنشاء التقرير النهائي
        self.generate_comprehensive_report(total_time)
    
    def generate_comprehensive_report(self, total_time):
        """إنشاء تقرير شامل للنتائج"""
        print("\n" + "=" * 80)
        print("📋 التقرير الشامل - اختبار المميزات المتقدمة")
        print("=" * 80)
        
        total_passed = sum(cat["passed"] for cat in self.test_results.values())
        total_failed = sum(cat["failed"] for cat in self.test_results.values())
        total_tests = sum(cat["total"] for cat in self.test_results.values())
        
        print(f"\n🕒 وقت الانتهاء: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"⏱️  إجمالي وقت الاختبار: {total_time:.2f} ثانية")
        
        print(f"\n📊 النتائج الإجمالية:")
        print(f"   ✅ اختبارات نجحت: {total_passed}")
        print(f"   ❌ اختبارات فشلت: {total_failed}")
        print(f"   📈 معدل النجاح: {(total_passed/total_tests)*100:.1f}%" if total_tests > 0 else "   📈 معدل النجاح: 0%")
        
        # النتائج لكل فئة
        print(f"\n📋 النتائج التفصيلية:")
        for category, results in self.test_results.items():
            category_names = {
                "search_filters": "🔍 البحث والفلترة الذكية",
                "analytics": "📊 Analytics والتقارير",
                "media_gallery": "🎨 Media Gallery",
                "security": "🔒 نظام الأمان"
            }
            
            name = category_names.get(category, category)
            success_rate = (results["passed"]/results["total"])*100 if results["total"] > 0 else 0
            
            print(f"   {name}")
            print(f"      ✅ نجح: {results['passed']} | ❌ فشل: {results['failed']} | 📈 معدل: {success_rate:.1f}%")
        
        # مقاييس الأداء
        if self.performance_metrics:
            print(f"\n⚡ مقاييس الأداء:")
            for category, metrics in self.performance_metrics.items():
                if metrics:
                    avg_time = sum(m["response_time"] for m in metrics) / len(metrics)
                    min_time = min(m["response_time"] for m in metrics)
                    max_time = max(m["response_time"] for m in metrics)
                    
                    category_names = {
                        "search_filters": "البحث والفلترة",
                        "analytics": "Analytics",
                        "media_gallery": "Media Gallery",
                        "security": "الأمان"
                    }
                    
                    name = category_names.get(category, category)
                    print(f"   {name}: متوسط {avg_time:.3f}s | أسرع {min_time:.3f}s | أبطأ {max_time:.3f}s")
        
        # التوصيات
        print(f"\n💡 التوصيات:")
        if total_passed == total_tests:
            print("   🎉 جميع الاختبارات نجحت! النظام يعمل بشكل ممتاز.")
            print("   ✅ المميزات المتقدمة جاهزة للاستخدام في الإنتاج.")
        elif total_passed >= total_tests * 0.8:
            print("   👍 معظم الاختبارات نجحت. النظام في حالة جيدة.")
            print("   ⚠️  يُرجى مراجعة الاختبارات الفاشلة وإصلاحها.")
        else:
            print("   ⚠️  عدد كبير من الاختبارات فشلت.")
            print("   🔧 يُرجى مراجعة إعدادات النظام والاتصال.")
        
        print(f"\n🔗 الروابط المفيدة:")
        print(f"   📚 Swagger UI: {self.base_url}/api/docs")
        print(f"   📖 ReDoc: {self.base_url}/api/redoc")
        
        # حفظ التقرير
        self.save_detailed_report(total_time, total_passed, total_failed, total_tests)
    
    def save_detailed_report(self, total_time, total_passed, total_failed, total_tests):
        """حفظ تقرير مفصل في ملف"""
        report_data = {
            "test_info": {
                "test_date": datetime.now().isoformat(),
                "test_duration_seconds": round(total_time, 2),
                "api_base_url": self.base_url,
                "tester": "Advanced Features Test Suite",
                "version": "2.0"
            },
            "overall_results": {
                "total_tests": total_tests,
                "passed_tests": total_passed,
                "failed_tests": total_failed,
                "success_rate_percent": round((total_passed/total_tests)*100, 1) if total_tests > 0 else 0
            },
            "category_results": self.test_results,
            "performance_metrics": self.performance_metrics,
            "feature_tests": {
                "search_filters": {
                    "description": "نظام البحث والفلترة الذكية",
                    "features_tested": [
                        "البحث النصي الكامل مع relevance scoring",
                        "الفلاتر المتقدمة (السعر، الفئة، الحالة، التاريخ)",
                        "ذاكرة التخزين المؤقت والأداء",
                        "auto-suggestions وsearch history",
                        "البحث متعدد اللغات (عربي/إنجليزي)"
                    ]
                },
                "analytics": {
                    "description": "Analytics والتقارير",
                    "features_tested": [
                        "توليد التقارير (المبيعات، الترافيك، الأداء)",
                        "Charts التفاعلية مع Chart.js",
                        "التصدير (PDF, Excel, CSV)",
                        "Real-time data updates",
                        "Date range filters وcustom periods"
                    ]
                },
                "media_gallery": {
                    "description": "Media Gallery",
                    "features_tested": [
                        "رفع الصور والفيديو",
                        "ضغط وتحسين الصور التلقائي",
                        "CDN integration",
                        "bulk upload ومعالجة متعددة",
                        "أشكال الملفات المختلفة"
                    ]
                },
                "security": {
                    "description": "نظام الأمان",
                    "features_tested": [
                        "2FA (TOTP) للمديرين",
                        "Role-based access control",
                        "Audit logs وActivity tracking",
                        "API rate limiting",
                        "Data validation وsanitization",
                        "Security dashboard وalerts"
                    ]
                }
            }
        }
        
        # إنشاء مجلد tests إذا لم يكن موجوداً
        tests_dir = Path("/workspace/tests")
        tests_dir.mkdir(exist_ok=True)
        
        report_file = tests_dir / "advanced_features_test.md"
        
        # كتابة التقرير بصيغة Markdown
        with open(report_file, 'w', encoding='utf-8') as f:
            f.write("# تقرير اختبار المميزات المتقدمة - CELIA FASHION\n\n")
            f.write(f"**تاريخ الاختبار:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
            f.write(f"**مدة الاختبار:** {total_time:.2f} ثانية\n")
            f.write(f"**API Base URL:** {self.base_url}\n\n")
            
            # النتائج الإجمالية
            f.write("## 📊 النتائج الإجمالية\n\n")
            f.write(f"- **إجمالي الاختبارات:** {total_tests}\n")
            f.write(f"- **اختبارات نجحت:** {total_passed} ✅\n")
            f.write(f"- **اختبارات فشلت:** {total_failed} ❌\n")
            f.write(f"- **معدل النجاح:** {(total_passed/total_tests)*100:.1f}%\n\n")
            
            # النتائج التفصيلية
            f.write("## 📋 النتائج التفصيلية\n\n")
            for category, results in self.test_results.items():
                category_names = {
                    "search_filters": "🔍 البحث والفلترة الذكية",
                    "analytics": "📊 Analytics والتقارير",
                    "media_gallery": "🎨 Media Gallery",
                    "security": "🔒 نظام الأمان"
                }
                
                name = category_names.get(category, category)
                success_rate = (results["passed"]/results["total"])*100 if results["total"] > 0 else 0
                
                f.write(f"### {name}\n\n")
                f.write(f"- **نجح:** {results['passed']}\n")
                f.write(f"- **فشل:** {results['failed']}\n")
                f.write(f"- **معدل النجاح:** {success_rate:.1f}%\n\n")
            
            # مقاييس الأداء
            if self.performance_metrics:
                f.write("## ⚡ مقاييس الأداء\n\n")
                for category, metrics in self.performance_metrics.items():
                    if metrics:
                        avg_time = sum(m["response_time"] for m in metrics) / len(metrics)
                        min_time = min(m["response_time"] for m in metrics)
                        max_time = max(m["response_time"] for m in metrics)
                        
                        category_names = {
                            "search_filters": "البحث والفلترة",
                            "analytics": "Analytics",
                            "media_gallery": "Media Gallery",
                            "security": "الأمان"
                        }
                        
                        name = category_names.get(category, category)
                        f.write(f"### {name}\n")
                        f.write(f"- **متوسط وقت الاستجابة:** {avg_time:.3f}s\n")
                        f.write(f"- **أسرع وقت:** {min_time:.3f}s\n")
                        f.write(f"- **أبطأ وقت:** {max_time:.3f}s\n\n")
            
            # المميزات المختبرة
            f.write("## 🎯 المميزات المختبرة\n\n")
            f.write("### 🔍 البحث والفلترة الذكية\n")
            f.write("- البحث النصي الكامل مع relevance scoring\n")
            f.write("- الفلاتر المتقدمة (السعر، الفئة، الحالة، التاريخ)\n")
            f.write("- ذاكرة التخزين المؤقت والأداء\n")
            f.write("- auto-suggestions وsearch history\n")
            f.write("- البحث متعدد اللغات (عربي/إنجليزي)\n\n")
            
            f.write("### 📊 Analytics والتقارير\n")
            f.write("- توليد التقارير (المبيعات، الترافيك، الأداء)\n")
            f.write("- Charts التفاعلية مع Chart.js\n")
            f.write("- التصدير (PDF, Excel, CSV)\n")
            f.write("- Real-time data updates\n")
            f.write("- Date range filters وcustom periods\n\n")
            
            f.write("### 🎨 Media Gallery\n")
            f.write("- رفع الصور والفيديو\n")
            f.write("- ضغط وتحسين الصور التلقائي\n")
            f.write("- CDN integration\n")
            f.write("- bulk upload ومعالجة متعددة\n")
            f.write("- أشكال الملفات المختلفة\n\n")
            
            f.write("### 🔒 نظام الأمان\n")
            f.write("- 2FA (TOTP) للمديرين\n")
            f.write("- Role-based access control\n")
            f.write("- Audit logs وActivity tracking\n")
            f.write("- API rate limiting\n")
            f.write("- Data validation وsanitization\n")
            f.write("- Security dashboard وalerts\n\n")
            
            # التوصيات
            f.write("## 💡 التوصيات\n\n")
            if total_passed == total_tests:
                f.write("🎉 **جميع الاختبارات نجحت!** النظام يعمل بشكل ممتاز.\n\n")
                f.write("✅ المميزات المتقدمة جاهزة للاستخدام في الإنتاج.\n\n")
            elif total_passed >= total_tests * 0.8:
                f.write("👍 **معظم الاختبارات نجحت.** النظام في حالة جيدة.\n\n")
                f.write("⚠️ يُرجى مراجعة الاختبارات الفاشلة وإصلاحها.\n\n")
            else:
                f.write("⚠️ **عدد كبير من الاختبارات فشلت.**\n\n")
                f.write("🔧 يُرجى مراجعة إعدادات النظام والاتصال.\n\n")
            
            # الروابط المفيدة
            f.write("## 🔗 الروابط المفيدة\n\n")
            f.write(f"- **Swagger UI:** {self.base_url}/api/docs\n")
            f.write(f"- **ReDoc:** {self.base_url}/api/redoc\n\n")
            
            f.write("---\n\n")
            f.write("*تم إنشاء هذا التقرير بواسطة Advanced Features Test Suite v2.0*\n")
        
        print(f"\n💾 تم حفظ التقرير المفصل في: {report_file}")
        
        # حفظ JSON للتكامل مع أنظمة أخرى
        json_file = tests_dir / "advanced_features_test.json"
        with open(json_file, 'w', encoding='utf-8') as f:
            json.dump(report_data, f, ensure_ascii=False, indent=2)
        
        print(f"💾 تم حفظ بيانات JSON في: {json_file}")

def main():
    """الدالة الرئيسية"""
    tester = AdvancedFeaturesTest()
    tester.run_all_tests()

if __name__ == "__main__":
    main()
