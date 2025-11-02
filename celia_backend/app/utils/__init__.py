"""
أدوات مساعدة للتكامل مع البيانات الخارجية والتحليل الذكي
External Data Integration Utilities & Smart Analytics Tools
"""

# أدوات التحليل والتنبؤ الذكية
try:
    from .sales_analysis import (
        SalesAnalysisEngine,
        DataPreprocessor,
        PerformanceTracker,
        example_usage as sales_analysis_example
    )
    SALES_ANALYSIS_AVAILABLE = True
except ImportError as e:
    SALES_ANALYSIS_AVAILABLE = False
    print(f"تحذير: تعذر استيراد أدوات التحليل - {str(e)}")

try:
    from .trend_analyzer import (
        TrendAnalyzer,
        example_usage as trend_analyzer_example
    )
    TREND_ANALYZER_AVAILABLE = True
except ImportError as e:
    TREND_ANALYZER_AVAILABLE = False
    print(f"تحذير: تعذر استيراد محلل الاتجاهات - {str(e)}")

try:
    from .inventory_prediction import (
        InventoryPredictionEngine,
        InventoryItem,
        InventoryCategory,
        ReorderStrategy,
        DemandForecast,
        example_usage as inventory_prediction_example
    )
    INVENTORY_PREDICTION_AVAILABLE = True
except ImportError as e:
    INVENTORY_PREDICTION_AVAILABLE = False
    print(f"تحذير: تعذر استيراد نظام التنبؤ بالمخزون - {str(e)}")

# أدوات التكامل مع البيانات (إذا كانت متاحة)
try:
    from .google_sheets_sync import (
        SecureGoogleSheets,
        create_sheets_client,
        read_from_sheets,
        write_to_sheets
    )
    GOOGLE_SHEETS_AVAILABLE = True
except ImportError as e:
    GOOGLE_SHEETS_AVAILABLE = False
    print(f"تحذير: تعذر استيراد أدوات Google Sheets - {str(e)}")

try:
    from .data_integrator import (
        DataIntegrator,
        DataCleaningConfig,
        DataValidationResult,
        create_basic_cleaning_config,
        create_advanced_cleaning_config,
        create_validation_rule
    )
    DATA_INTEGRATOR_AVAILABLE = True
except ImportError as e:
    DATA_INTEGRATOR_AVAILABLE = False
    print(f"تحذير: تعذر استيراد مكامل البيانات - {str(e)}")

# تحديد العناصر المتاحة للتصدير
__all__ = []

# أدوات التحليل والتنبؤ
if SALES_ANALYSIS_AVAILABLE:
    __all__.extend([
        'SalesAnalysisEngine',
        'DataPreprocessor', 
        'PerformanceTracker',
        'sales_analysis_example'
    ])

if TREND_ANALYZER_AVAILABLE:
    __all__.extend([
        'TrendAnalyzer',
        'trend_analyzer_example'
    ])

if INVENTORY_PREDICTION_AVAILABLE:
    __all__.extend([
        'InventoryPredictionEngine',
        'InventoryItem',
        'InventoryCategory',
        'ReorderStrategy',
        'DemandForecast',
        'inventory_prediction_example'
    ])

# أدوات التكامل (إذا كانت متاحة)
if GOOGLE_SHEETS_AVAILABLE:
    __all__.extend([
        'SecureGoogleSheets',
        'create_sheets_client',
        'read_from_sheets', 
        'write_to_sheets'
    ])

if DATA_INTEGRATOR_AVAILABLE:
    __all__.extend([
        'DataIntegrator',
        'DataCleaningConfig',
        'DataValidationResult',
        'create_basic_cleaning_config',
        'create_advanced_cleaning_config',
        'create_validation_rule'
    ])

# دالة للتحقق من توفر المكونات
def check_dependencies():
    """التحقق من توفر جميع المكونات المطلوبة"""
    status = {
        'sales_analysis': SALES_ANALYSIS_AVAILABLE,
        'trend_analyzer': TREND_ANALYZER_AVAILABLE,
        'inventory_prediction': INVENTORY_PREDICTION_AVAILABLE,
        'google_sheets': GOOGLE_SHEETS_AVAILABLE,
        'data_integrator': DATA_INTEGRATOR_AVAILABLE
    }
    
    available_count = sum(status.values())
    total_count = len(status)
    
    print(f"📊 حالة الأدوات: {available_count}/{total_count} متاحة")
    
    for tool, available in status.items():
        status_icon = "✅" if available else "❌"
        print(f"   {status_icon} {tool}: {'متاح' if available else 'غير متاح'}")
    
    return status

# مثال شامل على استخدام جميع الأدوات
def comprehensive_analytics_demo():
    """عرض توضيحي شامل لجميع أدوات التحليل والتنبؤ"""
    print("🎯 بدء العرض التوضيحي الشامل للأدوات الذكية")
    print("=" * 60)
    
    # التحقق من توفر المكونات
    dependencies = check_dependencies()
    print()
    
    if not any([dependencies['sales_analysis'], dependencies['trend_analyzer'], dependencies['inventory_prediction']]):
        print("❌ لا توجد أدوات تحليل متاحة. يرجى تثبيت المتطلبات.")
        return None
    
    demo_results = {}
    
    # عرض توضيحي لأدوات تحليل المبيعات
    if dependencies['sales_analysis'] and SALES_ANALYSIS_AVAILABLE:
        try:
            print("📈 1. عرض توضيحي لتحليل المبيعات...")
            sales_result = sales_analysis_example()
            demo_results['sales_analysis'] = sales_result
            print("   ✅ تم تحليل المبيعات بنجاح")
        except Exception as e:
            print(f"   ❌ خطأ في تحليل المبيعات: {str(e)}")
    
    # عرض توضيحي لمحلل الاتجاهات
    if dependencies['trend_analyzer'] and TREND_ANALYZER_AVAILABLE:
        try:
            print("📊 2. عرض توضيحي لتحليل الاتجاهات...")
            trend_result = trend_analyzer_example()
            demo_results['trend_analyzer'] = trend_result
            print("   ✅ تم تحليل الاتجاهات بنجاح")
        except Exception as e:
            print(f"   ❌ خطأ في تحليل الاتجاهات: {str(e)}")
    
    # عرض توضيحي لنظام التنبؤ بالمخزون
    if dependencies['inventory_prediction'] and INVENTORY_PREDICTION_AVAILABLE:
        try:
            print("📦 3. عرض توضيحي لنظام التنبؤ بالمخزون...")
            inventory_result = inventory_prediction_example()
            demo_results['inventory_prediction'] = inventory_result
            print("   ✅ تم تحليل المخزون بنجاح")
        except Exception as e:
            print(f"   ❌ خطأ في تحليل المخزون: {str(e)}")
    
    print("\n🎉 اكتمل العرض التوضيحي الشامل!")
    print("=" * 60)
    
    return demo_results

# التحقق من المتطلبات عند تحميل الوحدة
if __name__ != "__main__":
    check_dependencies()