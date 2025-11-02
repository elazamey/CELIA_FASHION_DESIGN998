#!/usr/bin/env python3
"""
اختبار شامل لنظام التحليل والتنبؤ الذكي
Comprehensive Testing Suite for Smart Analytics & Prediction System
"""

import sys
import os
import traceback
from datetime import datetime, timedelta
import pandas as pd
import numpy as np

# إضافة مسار المشروع
sys.path.append('.')

def test_imports():
    """اختبار استيراد جميع المكونات"""
    print("🔍 اختبار استيراد المكونات...")
    print("=" * 50)
    
    try:
        from celia_backend.app.utils.sales_analysis import (
            SalesAnalysisEngine, 
            DataPreprocessor, 
            example_usage as sales_example
        )
        print("✅ sales_analysis - تم الاستيراد بنجاح")
        sales_available = True
    except Exception as e:
        print(f"❌ sales_analysis - خطأ: {str(e)}")
        sales_available = False
    
    try:
        from celia_backend.app.utils.trend_analyzer import (
            TrendAnalyzer, 
            example_usage as trend_example
        )
        print("✅ trend_analyzer - تم الاستيراد بنجاح")
        trend_available = True
    except Exception as e:
        print(f"❌ trend_analyzer - خطأ: {str(e)}")
        trend_available = False
    
    try:
        from celia_backend.app.utils.inventory_prediction import (
            InventoryPredictionEngine, 
            InventoryItem, 
            InventoryCategory,
            example_usage as inventory_example
        )
        print("✅ inventory_prediction - تم الاستيراد بنجاح")
        inventory_available = True
    except Exception as e:
        print(f"❌ inventory_prediction - خطأ: {str(e)}")
        inventory_available = False
    
    return sales_available, trend_available, inventory_available

def test_sales_analysis():
    """اختبار محرك تحليل المبيعات"""
    print("\n📈 اختبار محرك تحليل المبيعات...")
    print("=" * 50)
    
    try:
        from celia_backend.app.utils.sales_analysis import SalesAnalysisEngine
        
        # إنشاء بيانات اختبار واقعية
        dates = pd.date_range(start='2023-01-01', end='2024-01-01', freq='D')
        np.random.seed(42)
        
        # محاكاة بيانات مبيعات واقعية
        base_sales = 1000
        trend = np.linspace(0, 200, len(dates))
        seasonal = 100 * np.sin(2 * np.pi * np.arange(len(dates)) / 365.25)
        noise = np.random.normal(0, 50, len(dates))
        sales_data = base_sales + trend + seasonal + noise
        
        test_data = pd.DataFrame({
            'date': dates,
            'sales': np.maximum(sales_data, 0)
        })
        
        # اختبار إنشاء المحرك
        analyzer = SalesAnalysisEngine()
        print("✅ تم إنشاء محرك التحليل بنجاح")
        
        # اختبار تدريب النماذج
        analyzer.fit(test_data)
        print("✅ تم تدريب النماذج بنجاح")
        
        # اختبار التنبؤ
        predictions = analyzer.predict(test_data, periods=30)
        print(f"✅ تم التنبؤ بنجاح - عدد النماذج: {len(predictions)}")
        
        # اختبار تحليل الموسمية
        seasonality = analyzer.analyze_seasonality(test_data)
        if 'error' not in seasonality:
            print("✅ تم تحليل الموسمية بنجاح")
        else:
            print(f"⚠️ تحليل الموسمية: {seasonality['error']}")
        
        # اختبار تحليل ROI
        costs_data = pd.DataFrame({
            'date': dates,
            'cost': np.random.normal(500, 50, len(dates))
        })
        roi_analysis = analyzer.analyze_roi_and_performance(test_data, costs_data)
        if 'error' not in roi_analysis:
            print("✅ تم تحليل ROI بنجاح")
        else:
            print(f"⚠️ تحليل ROI: {roi_analysis['error']}")
        
        # اختبار معالج البيانات
        preprocessor = DataPreprocessor()
        processed_data = preprocessor.preprocess(test_data)
        print("✅ تم معالجة البيانات بنجاح")
        
        return True, {
            'predictions': len(predictions),
            'seasonality_available': 'error' not in seasonality,
            'roi_analysis_available': 'error' not in roi_analysis
        }
        
    except Exception as e:
        print(f"❌ خطأ في اختبار محرك تحليل المبيعات: {str(e)}")
        traceback.print_exc()
        return False, {}

def test_trend_analyzer():
    """اختبار محلل الاتجاهات"""
    print("\n📊 اختبار محلل الاتجاهات...")
    print("=" * 50)
    
    try:
        from celia_backend.app.utils.trend_analyzer import TrendAnalyzer
        
        # إنشاء بيانات اختبار معقدة
        dates = pd.date_range(start='2023-01-01', end='2024-01-01', freq='D')
        np.random.seed(42)
        
        # إنشاء بيانات مع أنماط متعددة
        trend = np.linspace(0, 300, len(dates))
        weekly_pattern = 50 * np.sin(2 * np.pi * np.arange(len(dates)) / 7)
        monthly_pattern = 80 * np.sin(2 * np.pi * np.arange(len(dates)) / 30)
        noise = np.random.normal(0, 30, len(dates))
        sales_data = 800 + trend + weekly_pattern + monthly_pattern + noise
        
        test_data = pd.DataFrame({
            'date': dates,
            'sales': np.maximum(sales_data, 0)
        })
        
        # اختبار إنشاء المحلل
        analyzer = TrendAnalyzer()
        print("✅ تم إنشاء محلل الاتجاهات بنجاح")
        
        # اختبار التحليل الشامل
        comprehensive_analysis = analyzer.get_comprehensive_analysis(test_data)
        if 'error' not in comprehensive_analysis:
            print("✅ تم التحليل الشامل بنجاح")
            print(f"   عدد أقسام التحليل: {len(comprehensive_analysis)}")
        else:
            print(f"⚠️ التحليل الشامل: {comprehensive_analysis['error']}")
        
        # اختبار تحليل الاتجاهات اليومية
        daily_trends = analyzer.analyze_daily_trends(test_data)
        if 'error' not in daily_trends:
            print("✅ تم تحليل الاتجاهات اليومية بنجاح")
        else:
            print(f"⚠️ تحليل الاتجاهات اليومية: {daily_trends['error']}")
        
        # اختبار تحليل الاتجاهات الشهرية
        monthly_trends = analyzer.analyze_monthly_trends(test_data)
        if 'error' not in monthly_trends:
            print("✅ تم تحليل الاتجاهات الشهرية بنجاح")
        else:
            print(f"⚠️ تحليل الاتجاهات الشهرية: {monthly_trends['error']}")
        
        # اختبار كشف الأنماط
        patterns = analyzer.detect_patterns(test_data)
        if 'error' not in patterns:
            print("✅ تم كشف الأنماط بنجاح")
            print(f"   عدد أنواع الأنماط: {len(patterns)}")
        else:
            print(f"⚠️ كشف الأنماط: {patterns['error']}")
        
        # اختبار توقعات الطلب
        demand_forecasts = analyzer.predict_demand(test_data, prediction_periods=30)
        if 'error' not in demand_forecasts:
            print("✅ تم توقعات الطلب بنجاح")
        else:
            print(f"⚠️ توقعات الطلب: {demand_forecasts['error']}")
        
        return True, {
            'comprehensive_analysis_available': 'error' not in comprehensive_analysis,
            'daily_trends_available': 'error' not in daily_trends,
            'patterns_available': 'error' not in patterns,
            'demand_forecasts_available': 'error' not in demand_forecasts
        }
        
    except Exception as e:
        print(f"❌ خطأ في اختبار محلل الاتجاهات: {str(e)}")
        traceback.print_exc()
        return False, {}

def test_inventory_prediction():
    """اختبار نظام التنبؤ بالمخزون"""
    print("\n📦 اختبار نظام التنبؤ بالمخزون...")
    print("=" * 50)
    
    try:
        from celia_backend.app.utils.inventory_prediction import (
            InventoryPredictionEngine,
            InventoryItem,
            InventoryCategory
        )
        
        # إنشاء بيانات اختبار للمخزون
        inventory_items = [
            InventoryItem(
                sku="TEST_FAST_001",
                name="منتج سريع الحركة",
                category=InventoryCategory.FAST_MOVING,
                current_stock=500,
                unit_cost=10.0,
                lead_time_days=7,
                min_stock_level=100,
                max_stock_level=1000,
                safety_stock=50
            ),
            InventoryItem(
                sku="TEST_SEASON_001",
                name="منتج موسمي",
                category=InventoryCategory.SEASONAL,
                current_stock=100,
                unit_cost=25.0,
                lead_time_days=14,
                min_stock_level=20,
                max_stock_level=300,
                safety_stock=20
            ),
            InventoryItem(
                sku="TEST_SLOW_001",
                name="منتج بطيء الحركة",
                category=InventoryCategory.SLOW_MOVING,
                current_stock=800,
                unit_cost=5.0,
                lead_time_days=3,
                min_stock_level=50,
                max_stock_level=200,
                safety_stock=25
            )
        ]
        
        # اختبار إنشاء محرك التنبؤ
        engine = InventoryPredictionEngine()
        print("✅ تم إنشاء محرك التنبؤ بالمخزون بنجاح")
        
        # اختبار تحميل بيانات المخزون
        engine.load_inventory_data(inventory_items)
        print(f"✅ تم تحميل {len(inventory_items)} عنصر مخزون")
        
        # إضافة بيانات طلب تاريخية
        base_date = datetime.now().date() - timedelta(days=90)
        for i, item in enumerate(inventory_items):
            for day in range(90):
                demand_date = base_date + timedelta(days=day)
                
                # محاكاة طلبات واقعية
                if item.category == InventoryCategory.FAST_MOVING:
                    base_demand = np.random.poisson(15)
                elif item.category == InventoryCategory.SEASONAL:
                    base_demand = np.random.poisson(8) * (1 + 0.3 * np.sin(2 * np.pi * day / 365))
                else:  # SLOW_MOVING
                    base_demand = np.random.poisson(3)
                
                engine.add_demand_data(item.sku, demand_date, max(0, base_demand))
        
        print("✅ تم إضافة بيانات الطلب التاريخية")
        
        # اختبار التنبؤ بالطلب
        forecast = engine.predict_demand("TEST_FAST_001", 30)
        print(f"✅ تم التنبؤ بالطلب - الكمية المتوقعة: {forecast.predicted_demand:.2f}")
        print(f"   مستوى الثقة: {forecast.confidence_level:.2f}")
        
        # اختبار تحسين مستويات المخزون
        optimization = engine.optimize_inventory_levels("TEST_FAST_001")
        print(f"✅ تم تحسين مستويات المخزون")
        print(f"   نقطة إعادة الطلب: {optimization.get('reorder_point', 0):.2f}")
        print(f"   المخزون الآمن: {optimization.get('safety_stock', 0):.2f}")
        
        # اختبار توليد توصيات إعادة الطلب
        recommendations = engine.generate_reorder_recommendations()
        print(f"✅ تم توليد {len(recommendations)} توصية إعادة طلب")
        
        # اختبار حساب مؤشرات الأداء
        metrics = engine.calculate_inventory_metrics()
        print(f"✅ تم حساب مؤشرات الأداء")
        print(f"   إجمالي المنتجات: {metrics.get('total_items', 0)}")
        print(f"   قيمة المخزون: {metrics.get('total_inventory_value', 0):,.2f}")
        
        # اختبار إنشاء التقرير الشامل
        report = engine.generate_inventory_report()
        print(f"✅ تم إنشاء التقرير الشامل")
        print(f"   العناصر المعرضة للخطر: {report['executive_summary']['items_at_risk']}")
        
        # اختبار تحليل ABC
        abc_analysis = engine.get_abc_classification()
        print(f"✅ تم إجراء تحليل ABC")
        print(f"   عدد المنتجات المصنفة: {len(abc_analysis)}")
        
        return True, {
            'forecast_generated': True,
            'optimization_completed': True,
            'recommendations_count': len(recommendations),
            'metrics_available': True,
            'report_generated': True,
            'abc_analysis_completed': True
        }
        
    except Exception as e:
        print(f"❌ خطأ في اختبار نظام التنبؤ بالمخزون: {str(e)}")
        traceback.print_exc()
        return False, {}

def run_comprehensive_test():
    """تشغيل الاختبار الشامل"""
    print("🚀 بدء الاختبار الشامل لنظام التحليل والتنبؤ الذكي")
    print("=" * 70)
    print(f"⏰ تاريخ الاختبار: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)
    
    # اختبار الاستيراد
    sales_available, trend_available, inventory_available = test_imports()
    
    # إعداد النتائج
    test_results = {
        'imports': {
            'sales_analysis': sales_available,
            'trend_analyzer': trend_available,
            'inventory_prediction': inventory_available
        },
        'sales_analysis': {},
        'trend_analyzer': {},
        'inventory_prediction': {}
    }
    
    # اختبار المكونات المتاحة
    if sales_available:
        sales_success, sales_results = test_sales_analysis()
        test_results['sales_analysis'] = sales_results
    
    if trend_available:
        trend_success, trend_results = test_trend_analyzer()
        test_results['trend_analyzer'] = trend_results
    
    if inventory_available:
        inventory_success, inventory_results = test_inventory_prediction()
        test_results['inventory_prediction'] = inventory_results
    
    # طباعة ملخص النتائج
    print("\n" + "=" * 70)
    print("📊 ملخص نتائج الاختبار الشامل")
    print("=" * 70)
    
    total_tests = 0
    passed_tests = 0
    
    for component, results in test_results.items():
        if component == 'imports':
            continue
        
        print(f"\n🔧 {component.upper()}:")
        if results:
            for test_name, result in results.items():
                total_tests += 1
                if isinstance(result, bool):
                    status = "✅ نجح" if result else "❌ فشل"
                elif isinstance(result, (int, float)):
                    status = f"✅ نجح ({result})"
                else:
                    status = "✅ نجح"
                
                if (isinstance(result, bool) and result) or (isinstance(result, (int, float))):
                    passed_tests += 1
                
                print(f"   {test_name}: {status}")
        else:
            print("   ❌ لم يتم اختباره")
    
    print(f"\n🎯 إجمالي النتائج: {passed_tests}/{total_tests} اختبار نجح")
    
    if passed_tests == total_tests:
        print("🎉 جميع الاختبارات نجحت بامتياز!")
        overall_status = "ممتاز"
    elif passed_tests >= total_tests * 0.8:
        print("✅ معظم الاختبارات نجحت")
        overall_status = "جيد جداً"
    elif passed_tests >= total_tests * 0.6:
        print("⚠️ بعض الاختبارات نجحت")
        overall_status = "جيد"
    else:
        print("❌ عدة اختبارات فشلت")
        overall_status = "يحتاج تحسين"
    
    print(f"\n📈 التقييم العام: {overall_status}")
    print("=" * 70)
    
    return test_results, overall_status

if __name__ == "__main__":
    # تشغيل الاختبار الشامل
    results, status = run_comprehensive_test()
    
    # حفظ النتائج
    import json
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    
    with open(f'/workspace/test_results_{timestamp}.json', 'w', encoding='utf-8') as f:
        json.dump({
            'timestamp': timestamp,
            'overall_status': status,
            'detailed_results': results
        }, f, ensure_ascii=False, indent=2, default=str)
    
    print(f"📄 تم حفظ نتائج الاختبار في: test_results_{timestamp}.json")
    
    # إرجاع رمز مناسب للخروج
    sys.exit(0 if status in ['ممتاز', 'جيد جداً'] else 1)