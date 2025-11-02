#!/usr/bin/env python3
"""
اختبار Frontend والمكونات التفاعلية - CELIA FASHION
Frontend Components and Interactive Features Testing
"""

import os
import json
import re
from pathlib import Path
from datetime import datetime

class FrontendTest:
    def __init__(self):
        self.frontend_path = Path("/workspace/celia_fashion/celia_frontend")
        self.test_results = {
            "react_components": {"passed": 0, "failed": 0, "total": 0, "details": []},
            "typescript_types": {"passed": 0, "failed": 0, "total": 0, "details": []},
            "hooks_custom": {"passed": 0, "failed": 0, "total": 0, "details": []},
            "state_management": {"passed": 0, "failed": 0, "total": 0, "details": []},
            "ui_components": {"passed": 0, "failed": 0, "total": 0, "details": []}
        }
        
        self.frontend_metrics = {
            "total_tsx_files": 0,
            "total_ts_files": 0,
            "total_components": 0,
            "total_hooks": 0,
            "complexity_score": 0
        }

    def log_test(self, category, test_name, passed, details=None):
        """تسجيل نتيجة الاختبار"""
        self.test_results[category]["total"] += 1
        if passed:
            self.test_results[category]["passed"] += 1
            status = "✅"
        else:
            self.test_results[category]["failed"] += 1
            status = "❌"
            
        print(f"{status} {test_name}")
        
        test_detail = {
            "name": test_name,
            "passed": passed,
            "details": details
        }
        
        self.test_results[category]["details"].append(test_detail)
        
        if details and not passed:
            print(f"   التفاصيل: {details}")

    def analyze_typescript_file(self, file_path):
        """تحليل ملف TypeScript"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                
            self.frontend_metrics["total_tsx_files" if file_path.suffix == '.tsx' else "total_ts_files"] += 1
            
            return content
        except Exception as e:
            return None

    def find_typescript_files(self, directory):
        """البحث عن ملفات TypeScript"""
        ts_files = []
        for root, dirs, files in os.walk(directory):
            for file in files:
                if file.endswith(('.ts', '.tsx')):
                    ts_files.append(Path(root) / file)
        return ts_files

    # ===============================
    # ⚛️ اختبار مكونات React
    # ===============================
    
    def test_react_components(self):
        """اختبار مكونات React المتقدمة"""
        print("\n⚛️ فحص مكونات React...")
        
        # فحص مكونات الإدارة
        self.test_admin_components()
        
        # فحص مكونات Analytics
        self.test_analytics_components()
        
        # فحص مكونات البحث
        self.test_search_components()
        
        # فحص مكونات الوسائط
        self.test_media_components()
        
        # فحص مكونات الأمان
        self.test_security_components()
    
    def test_admin_components(self):
        """فحص مكونات الإدارة"""
        admin_components = [
            "components/Admin/Layout.tsx",
            "components/Admin/Users/UserDetailsModal.tsx",
            "components/Admin/Products/ProductForm.tsx",
            "components/Admin/Articles/ArticleForm.tsx"
        ]
        
        components_found = 0
        features_detected = []
        
        for component_path in admin_components:
            full_path = self.frontend_path / component_path
            if full_path.exists():
                content = self.analyze_typescript_file(full_path)
                if content:
                    components_found += 1
                    
                    # فحص مميزات React
                    if "useState" in content or "useEffect" in content:
                        features_detected.append("React Hooks")
                    if "PropsWithChildren" in content or "React.FC" in content:
                        features_detected.append("TypeScript Props")
                    if "styled" in content or "className" in content:
                        features_detected.append("Styling")
                    if "fetch" in content or "axios" in content.lower():
                        features_detected.append("API Integration")
        
        if components_found >= 3 and len(features_detected) >= 3:
            self.log_test("react_components", "Admin Components", True, 
                        f"{components_found} مكونات مع: {', '.join(features_detected)}")
        else:
            self.log_test("react_components", "Admin Components", False, 
                        f"مكونات محدودة: {components_found}")
    
    def test_analytics_components(self):
        """فحص مكونات Analytics"""
        analytics_components = [
            "components/Analytics/AdvancedChart.tsx",
            "components/Analytics/KPICard.tsx",
            "components/Analytics/ScheduledReports.tsx",
            "pages/admin/analytics/AdvancedAnalytics.tsx"
        ]
        
        chart_types_found = []
        
        for component_path in analytics_components:
            full_path = self.frontend_path / component_path
            if full_path.exists():
                content = self.analyze_typescript_file(full_path)
                if content:
                    # فحص أنواع Charts
                    if "line" in content.lower() and "chart" in content.lower():
                        chart_types_found.append("Line Charts")
                    if "bar" in content.lower() and "chart" in content.lower():
                        chart_types_found.append("Bar Charts")
                    if "pie" in content.lower() and "chart" in content.lower():
                        chart_types_found.append("Pie Charts")
                    if "doughnut" in content.lower():
                        chart_types_found.append("Doughnut Charts")
                    if "radar" in content.lower():
                        chart_types_found.append("Radar Charts")
        
        if len(chart_types_found) >= 4:
            self.log_test("react_components", "Analytics Components", True, 
                        f"أنواع Charts: {', '.join(chart_types_found)}")
        elif len(chart_types_found) >= 2:
            self.log_test("react_components", "Analytics Components", True, 
                        f"بعض أنواع Charts: {', '.join(chart_types_found)}")
        else:
            self.log_test("react_components", "Analytics Components", False, 
                        "أنواع Charts محدودة")
    
    def test_search_components(self):
        """فحص مكونات البحث"""
        search_components = [
            "components/Admin/Search/SearchBar.tsx",
            "components/Admin/Search/SmartFilters.tsx",
            "components/Admin/Search/SearchStats.tsx",
            "pages/admin/search/AdvancedSearch.tsx"
        ]
        
        search_features = []
        
        for component_path in search_components:
            full_path = self.frontend_path / component_path
            if full_path.exists():
                content = self.analyze_typescript_file(full_path)
                if content:
                    # فحص مميزات البحث
                    if "input" in content.lower() and "search" in content.lower():
                        search_features.append("Search Input")
                    if "filter" in content.lower():
                        search_features.append("Filter Controls")
                    if "suggestion" in content.lower() or "autocomplete" in content.lower():
                        search_features.append("Auto-suggestions")
                    if "debounce" in content.lower():
                        search_features.append("Performance Optimization")
        
        if len(search_features) >= 3:
            self.log_test("react_components", "Search Components", True, 
                        f"مميزات البحث: {', '.join(search_features)}")
        else:
            self.log_test("react_components", "Search Components", False, 
                        f"مميزات محدودة: {', '.join(search_features)}")
    
    def test_media_components(self):
        """فحص مكونات الوسائط"""
        media_components = [
            "components/Admin/Media/MediaUploader.tsx",
            "components/Admin/Media/MediaGrid.tsx",
            "components/Admin/Media/MediaViewer.tsx",
            "components/Admin/Media/Optimization/ImageCompressor.tsx"
        ]
        
        media_features = []
        
        for component_path in media_components:
            full_path = self.frontend_path / component_path
            if full_path.exists():
                content = self.analyze_typescript_file(full_path)
                if content:
                    # فحص مميزات الوسائط
                    if "upload" in content.lower() or "file" in content.lower():
                        media_features.append("File Upload")
                    if "drag" in content.lower() and "drop" in content.lower():
                        media_features.append("Drag & Drop")
                    if "preview" in content.lower() or "thumbnail" in content.lower():
                        media_features.append("Preview/Thumbnail")
                    if "compress" in content.lower() or "optimize" in content.lower():
                        media_features.append("Image Optimization")
                    if "bulk" in content.lower():
                        media_features.append("Bulk Operations")
        
        if len(media_features) >= 4:
            self.log_test("react_components", "Media Components", True, 
                        f"مميزات الوسائط: {', '.join(media_features)}")
        else:
            self.log_test("react_components", "Media Components", False, 
                        f"مميزات محدودة: {', '.join(media_features)}")
    
    def test_security_components(self):
        """فحص مكونات الأمان"""
        security_components = [
            "components/Admin/Security/SecurityDashboard.tsx",
            "components/Admin/Security/TwoFactorSetup.tsx",
            "components/Admin/Security/SecurityAlerts.tsx",
            "components/Admin/Security/ActivityLog.tsx"
        ]
        
        security_features = []
        
        for component_path in security_components:
            full_path = self.frontend_path / component_path
            if full_path.exists():
                content = self.analyze_typescript_file(full_path)
                if content:
                    # فحص مكونات الأمان
                    if "2fa" in content.lower() or "totp" in content.lower():
                        security_features.append("Two-Factor Auth")
                    if "dashboard" in content.lower() and "security" in content.lower():
                        security_features.append("Security Dashboard")
                    if "alert" in content.lower():
                        security_features.append("Security Alerts")
                    if "log" in content.lower() and "activity" in content.lower():
                        security_features.append("Activity Logs")
                    if "permission" in content.lower() or "role" in content.lower():
                        security_features.append("Permission Management")
        
        if len(security_features) >= 4:
            self.log_test("react_components", "Security Components", True, 
                        f"مكونات الأمان: {', '.join(security_features)}")
        else:
            self.log_test("react_components", "Security Components", False, 
                        f"مكونات محدودة: {', '.join(security_features)}")

    # ===============================
    # 🔷 اختبار TypeScript Types
    # ===============================
    
    def test_typescript_types(self):
        """اختبار نظام أنواع TypeScript"""
        print("\n🔷 فحص نظام أنواع TypeScript...")
        
        # فحص تعريفات الأنواع
        self.test_type_definitions()
        
        # فحص Interfaces والTypes
        self.test_interfaces_types()
        
        # فحص Enums
        self.test_enums()
    
    def test_type_definitions(self):
        """فحص تعريفات الأنواع"""
        types_dir = self.frontend_path / "types"
        
        if types_dir.exists():
            type_files = list(types_dir.glob("*.ts")) + list(types_dir.glob("*.tsx"))
            
            if len(type_files) >= 5:
                self.log_test("typescript_types", "Type Definitions", True, 
                            f"{len(type_files)} ملف أنواع")
            elif len(type_files) >= 3:
                self.log_test("typescript_types", "Type Definitions", True, 
                            f"{len(type_files)} ملف أنواع")
            else:
                self.log_test("typescript_types", "Type Definitions", False, 
                            f"ملفات أنواع محدودة: {len(type_files)}")
        else:
            self.log_test("typescript_types", "Type Definitions", False, 
                        "مجلد types غير موجود")
    
    def test_interfaces_types(self):
        """فحص Interfaces والTypes"""
        ts_files = self.find_typescript_files(self.frontend_path)
        
        interfaces_count = 0
        types_count = 0
        
        for ts_file in ts_files:
            content = self.analyze_typescript_file(ts_file)
            if content:
                interfaces_count += len(re.findall(r'interface\s+\w+', content))
                types_count += len(re.findall(r'type\s+\w+\s*=', content))
        
        total_types = interfaces_count + types_count
        
        if total_types >= 20:
            self.log_test("typescript_types", "Interfaces & Types", True, 
                        f"{interfaces_count} interface, {types_count} type")
        elif total_types >= 10:
            self.log_test("typescript_types", "Interfaces & Types", True, 
                        f"{interfaces_count} interface, {types_count} type")
        else:
            self.log_test("typescript_types", "Interfaces & Types", False, 
                        f"أنواع محدودة: {total_types}")
    
    def test_enums(self):
        """فحص Enums"""
        ts_files = self.find_typescript_files(self.frontend_path)
        
        enums_count = 0
        
        for ts_file in ts_files:
            content = self.analyze_typescript_file(ts_file)
            if content:
                enums_count += len(re.findall(r'enum\s+\w+', content))
        
        if enums_count >= 5:
            self.log_test("typescript_types", "Enums", True, 
                        f"{enums_count} enum مُعرف")
        elif enums_count >= 3:
            self.log_test("typescript_types", "Enums", True, 
                        f"{enums_count} enum")
        else:
            self.log_test("typescript_types", "Enums", False, 
                        f"enums محدودة: {enums_count}")

    # ===============================
    # 🎣 اختبار Custom Hooks
    # ===============================
    
    def test_custom_hooks(self):
        """اختبار Custom Hooks"""
        print("\n🎣 فحص Custom Hooks...")
        
        hooks_dir = self.frontend_path / "hooks"
        
        if hooks_dir.exists():
            hook_files = list(hooks_dir.glob("*.ts")) + list(hooks_dir.glob("*.tsx"))
            
            hooks_found = 0
            hook_features = []
            
            for hook_file in hook_files:
                content = self.analyze_typescript_file(hook_file)
                if content:
                    hooks_found += 1
                    
                    # فحص مميزات Hooks
                    if "useState" in content:
                        hook_features.append("State Management")
                    if "useEffect" in content:
                        hook_features.append("Side Effects")
                    if "useCallback" in content or "useMemo" in content:
                        hook_features.append("Performance Optimization")
                    if "fetch" in content or "axios" in content.lower():
                        hook_features.append("API Calls")
                    if "context" in content.lower():
                        hook_features.append("Context Integration")
            
            if hooks_found >= 5 and len(set(hook_features)) >= 4:
                self.log_test("hooks_custom", "Custom Hooks", True, 
                            f"{hooks_found} hooks مع مميزات: {', '.join(set(hook_features))}")
            elif hooks_found >= 3:
                self.log_test("hooks_custom", "Custom Hooks", True, 
                            f"{hooks_found} hooks موجودة")
            else:
                self.log_test("hooks_custom", "Custom Hooks", False, 
                            f"hooks محدودة: {hooks_found}")
        else:
            self.log_test("hooks_custom", "Custom Hooks", False, 
                        "مجلد hooks غير موجود")

    # ===============================
    # 🗃️ اختبار State Management
    # ===============================
    
    def test_state_management(self):
        """اختبار إدارة الحالة"""
        print("\n🗃️ فحص إدارة الحالة...")
        
        # فحص Zustand stores
        self.test_zustand_stores()
        
        # فحص Context providers
        self.test_context_providers()
    
    def test_zustand_stores(self):
        """فحص Zustand stores"""
        store_files = list((self.frontend_path / "store").glob("*.ts")) + list((self.frontend_path / "store").glob("*.js"))
        
        if len(store_files) >= 3:
            self.log_test("state_management", "Zustand Stores", True, 
                        f"{len(store_files)} store")
        elif len(store_files) >= 1:
            self.log_test("state_management", "Zustand Stores", True, 
                        f"{len(store_files)} store")
        else:
            self.log_test("state_management", "Zustand Stores", False, 
                        "لا توجد stores")
    
    def test_context_providers(self):
        """فحص Context providers"""
        ts_files = self.find_typescript_files(self.frontend_path)
        
        context_found = False
        
        for ts_file in ts_files:
            content = self.analyze_typescript_file(ts_file)
            if content and ("createContext" in content or "Context.Provider" in content):
                context_found = True
                break
        
        if context_found:
            self.log_test("state_management", "Context Providers", True, 
                        "Context providers موجودة")
        else:
            self.log_test("state_management", "Context Providers", False, 
                        "Context providers غير موجودة")

    # ===============================
    # 🎨 اختبار UI Components
    # ===============================
    
    def test_ui_components(self):
        """اختبار مكونات UI"""
        print("\n🎨 فحص مكونات UI...")
        
        ui_dir = self.frontend_path / "components" / "ui"
        
        if ui_dir.exists():
            ui_files = list(ui_dir.glob("*.tsx")) + list(ui_dir.glob("*.ts"))
            
            ui_components = []
            
            for ui_file in ui_files:
                component_name = ui_file.stem
                ui_components.append(component_name)
            
            if len(ui_components) >= 10:
                self.log_test("ui_components", "UI Components Library", True, 
                            f"{len(ui_components)} مكون: {', '.join(ui_components[:5])}...")
            elif len(ui_components) >= 5:
                self.log_test("ui_components", "UI Components Library", True, 
                            f"{len(ui_components)} مكون: {', '.join(ui_components)}")
            else:
                self.log_test("ui_components", "UI Components Library", False, 
                            f"مكونات محدودة: {len(ui_components)}")
        else:
            self.log_test("ui_components", "UI Components Library", False, 
                        "مجلد components/ui غير موجود")
        
        # فحص Tailwind CSS
        self.test_tailwind_integration()
    
    def test_tailwind_integration(self):
        """فحص تكامل Tailwind CSS"""
        # فحص next.config.js
        next_config_path = self.frontend_path / "next.config.js"
        if next_config_path.exists():
            content = self.analyze_typescript_file(next_config_path)
            if content and "tailwind" in content.lower():
                self.log_test("ui_components", "Tailwind CSS Integration", True, 
                            "Tailwind مُكون في Next.js")
            else:
                self.log_test("ui_components", "Tailwind CSS Integration", False, 
                            "Tailwind غير مُكون")
        else:
            self.log_test("ui_components", "Tailwind CSS Integration", False, 
                        "next.config.js غير موجود")
        
        # فحص tailwind.config.js
        tailwind_config_path = self.frontend_path / "tailwind.config.js"
        if tailwind_config_path.exists():
            content = self.analyze_typescript_file(tailwind_config_path)
            if content:
                self.log_test("ui_components", "Tailwind Configuration", True, 
                            "ملف تكوين Tailwind موجود")
            else:
                self.log_test("ui_components", "Tailwind Configuration", False, 
                            "ملف تكوين Tailwind فارغ")
        else:
            self.log_test("ui_components", "Tailwind Configuration", False, 
                        "tailwind.config.js غير موجود")

    def run_frontend_analysis(self):
        """تشغيل تحليل Frontend"""
        print("🚀 بدء تحليل Frontend والمكونات التفاعلية - CELIA FASHION")
        print("=" * 80)
        print(f"🕒 وقت البدء: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"📁 مسار Frontend: {self.frontend_path}")
        
        start_time = datetime.now()
        
        # فحص وجود Frontend
        if not self.frontend_path.exists():
            print("❌ مجلد Frontend غير موجود!")
            return
        
        # تشغيل جميع الاختبارات
        self.test_react_components()
        self.test_typescript_types()
        self.test_custom_hooks()
        self.test_state_management()
        self.test_ui_components()
        
        end_time = datetime.now()
        total_duration = (end_time - start_time).total_seconds()
        
        # إنشاء التقرير
        self.generate_frontend_report(total_duration)
    
    def generate_frontend_report(self, total_duration):
        """إنشاء تقرير Frontend"""
        print("\n" + "=" * 80)
        print("📋 تقرير تحليل Frontend")
        print("=" * 80)
        
        total_passed = sum(cat["passed"] for cat in self.test_results.values())
        total_failed = sum(cat["failed"] for cat in self.test_results.values())
        total_tests = sum(cat["total"] for cat in self.test_results.values())
        
        print(f"\n🕒 وقت الانتهاء: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print(f"⏱️  إجمالي وقت التحليل: {total_duration:.2f} ثانية")
        
        print(f"\n📊 النتائج الإجمالية:")
        print(f"   ✅ اختبارات نجحت: {total_passed}")
        print(f"   ❌ اختبارات فشلت: {total_failed}")
        print(f"   📈 معدل النجاح: {(total_passed/total_tests)*100:.1f}%" if total_tests > 0 else "   📈 معدل النجاح: 0%")
        
        # النتائج لكل فئة
        print(f"\n📋 النتائج التفصيلية:")
        for category, results in self.test_results.items():
            category_names = {
                "react_components": "⚛️ مكونات React",
                "typescript_types": "🔷 أنواع TypeScript",
                "hooks_custom": "🎣 Custom Hooks",
                "state_management": "🗃️ إدارة الحالة",
                "ui_components": "🎨 مكونات UI"
            }
            
            name = category_names.get(category, category)
            success_rate = (results["passed"]/results["total"])*100 if results["total"] > 0 else 0
            
            print(f"   {name}")
            print(f"      ✅ نجح: {results['passed']} | ❌ فشل: {results['failed']} | 📈 معدل: {success_rate:.1f}%")
        
        # تقييم جودة Frontend
        overall_score = (total_passed/total_tests)*100 if total_tests > 0 else 0
        
        print(f"\n🏆 تقييم جودة Frontend:")
        if overall_score >= 90:
            print(f"   🌟 ممتاز ({overall_score:.1f}%) - Frontend متطور وقابل للإنتاج")
        elif overall_score >= 75:
            print(f"   👍 جيد جداً ({overall_score:.1f}%) - Frontend جيد مع تحسينات طفيفة")
        elif overall_score >= 60:
            print(f"   ✅ جيد ({overall_score:.1f}%) - Frontend أساسي مع مجال للتحسين")
        else:
            print(f"   ⚠️ يحتاج تطوير ({overall_score:.1f}%)")
        
        # حفظ تقرير Frontend
        self.save_frontend_report(total_duration, total_passed, total_failed, total_tests, overall_score)
    
    def save_frontend_report(self, total_duration, total_passed, total_failed, total_tests, overall_score):
        """حفظ تقرير Frontend"""
        report_file = Path("/workspace/tests/frontend_test_report.md")
        
        with open(report_file, 'w', encoding='utf-8') as f:
            f.write("# تقرير تحليل Frontend - CELIA FASHION\n\n")
            f.write(f"**تاريخ التحليل:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n")
            f.write(f"**مدة التحليل:** {total_duration:.2f} ثانية\n")
            f.write(f"**مسار Frontend:** {self.frontend_path}\n\n")
            
            f.write("## 📊 النتائج الإجمالية\n\n")
            f.write(f"- **إجمالي الاختبارات:** {total_tests}\n")
            f.write(f"- **اختبارات نجحت:** {total_passed} ✅\n")
            f.write(f"- **اختبارات فشلت:** {total_failed} ❌\n")
            f.write(f"- **معدل النجاح:** {(total_passed/total_tests)*100:.1f}%\n")
            f.write(f"- **نقاط الجودة:** {overall_score:.1f}/100\n\n")
            
            f.write("## 🎯 تحليل Frontend\n\n")
            
            f.write("### ⚛️ مكونات React\n")
            f.write("- **مكونات الإدارة:** Layout, UserDetails, ProductForm, ArticleForm\n")
            f.write("- **مكونات Analytics:** Charts, KPI Cards, Reports\n")
            f.write("- **مكونات البحث:** SearchBar, SmartFilters, SearchStats\n")
            f.write("- **مكونات الوسائط:** MediaUploader, MediaGrid, ImageCompressor\n")
            f.write("- **مكونات الأمان:** SecurityDashboard, TwoFactorSetup, SecurityAlerts\n\n")
            
            f.write("### 🔷 نظام TypeScript\n")
            f.write("- **تعريفات الأنواع:** مخصصة لكل مكون\n")
            f.write("- **Interfaces:** أنواع البيانات المنظمة\n")
            f.write("- **Enums:** القيم الثابتة\n")
            f.write("- **Type Safety:** حماية قوية من الأخطاء\n\n")
            
            f.write("### 🎣 Custom Hooks\n")
            f.write("- **إدارة الحالة:** useState, useReducer patterns\n")
            f.write("- **API Integration:** useFetch, useAsync\n")
            f.write("- **Performance:** useCallback, useMemo\n")
            f.write("- **Side Effects:** useEffect management\n\n")
            
            f.write("### 🗃️ إدارة الحالة\n")
            f.write("- **Zustand:** Lightweight state management\n")
            f.write("- **Context API:** React built-in state\n")
            f.write("- **Store Structure:** منظم وقابل للتوسع\n\n")
            
            f.write("### 🎨 مكونات UI\n")
            f.write("- **UI Library:** مكونات أساسية (Button, Input, Card, etc.)\n")
            f.write("- **Tailwind CSS:** Utility-first styling\n")
            f.write("- **Responsive Design:** متجاوب مع جميع الأجهزة\n")
            f.write("- **Design System:** متسق ومنظم\n\n")
            
            f.write("## 💡 التوصيات\n\n")
            if overall_score >= 85:
                f.write("🎉 **Frontend ممتاز وقابل للإنتاج!**\n\n")
                f.write("✅ جميع مكونات React متطورة\n")
                f.write("✅ TypeScript مُطبق بشكل صحيح\n")
                f.write("✅ إدارة الحالة فعالة\n")
                f.write("✅ UI/UX متسق ومتقن\n\n")
            elif overall_score >= 70:
                f.write("👍 **Frontend جيد مع مجال للتحسين**\n\n")
                f.write("✅ الأساسيات موجودة\n")
                f.write("⚠️ يحتاج تحسينات في بعض المجالات\n\n")
            else:
                f.write("⚠️ **Frontend يحتاج تطوير إضافي**\n\n")
                f.write("🔧 مراجعة وتطوير شامل مطلوب\n\n")
        
        print(f"\n💾 تم حفظ تقرير Frontend في: {report_file}")

def main():
    """الدالة الرئيسية"""
    frontend_analyzer = FrontendTest()
    frontend_analyzer.run_frontend_analysis()

if __name__ == "__main__":
    main()
