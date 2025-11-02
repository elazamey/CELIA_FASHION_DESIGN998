# دليل نظام Analytics والتقارير المتقدمة

## نظرة عامة

نظام Analytics متطور يوفر تحليلات شاملة وتقارير متقدمة لمتجر CELIA FASHION DESIGN. يتميز النظام بواجهات تفاعلية، تحديثات مباشرة، وإمكانيات تصدير متقدمة.

## الميزات الرئيسية

### ✅ Backend APIs
- [x] **Analytics APIs** مع معالجة البيانات الفورية
- [x] **Reports generation system** مع جدولة التقارير
- [x] **Real-time data processing** مع WebSocket connections
- [x] **Data aggregation functions** للتحليلات المتقدمة

### ✅ Frontend Components
- [x] **Dashboard analytics** تفاعلية مع رسوم بيانية متقدمة
- [x] **KPI Cards** لعرض المؤشرات الحيوية
- [x] **Interactive Charts** مع Chart.js
- [x] **Real-time updates** للتحديثات المباشرة

### ✅ Export & Reports
- [x] **تصدير التقارير** بصيغ متعددة (PDF، Excel، CSV، JSON)
- [x] **Scheduled Reports** للتقارير المجدولة
- [x] **Custom date ranges** ونطاقات زمنية مرنة
- [x] **KPI tracking** مع مؤشرات الأداء

### ✅ Charts & Visualization
- [x] **Line Charts** للمخططات الخطية
- [x] **Bar Charts** للمخططات العمودية
- [x] **Pie & Donut Charts** للمخططات الدائرية
- [x] **Area Charts** للمخططات المساحية
- [x] **Interactive Charts** مع zoom وtooltip

### ✅ Real-time Features
- [x] **Live updates** للإحصائيات الحيوية
- [x] **WebSocket connections** للتحديثات الفورية
- [x] **Real-time dashboard** مع مؤشرات مباشرة

## البنية التقنية

### Backend Structure

```
app/routes/analytics.py          # APIs التحليلات
app/utils/reports.py            # نظام إنتاج التقارير
app/services/export_service.py  # خدمة التصدير المتقدمة
app/utils/admin_analytics.py    # دوال التحليلات الأساسية
```

### Frontend Structure

```
pages/admin/analytics/
├── index.tsx                   # صفحة التحليلات الأساسية
├── AdvancedAnalytics.tsx       # لوحة التحليلات المتقدمة

components/Analytics/
├── AdvancedChart.tsx           # مكونات الرسوم البيانية
├── KPICard.tsx                 # بطاقات المؤشرات
├── ScheduledReports.tsx        # التقارير المجدولة
└── PerformanceChart.tsx        # مخططات الأداء

hooks/
└── useAnalytics.ts             # Hook إدارة البيانات
```

## APIs المتوفرة

### Analytics Endpoints

#### 1. Dashboard Analytics
```http
GET /api/admin/analytics/dashboard?range={period}
```

**المعاملات:**
- `range`: النطاق الزمني (1d, 7d, 30d, 90d, 365d)

**الاستجابة:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "total_revenue": 125000.50,
      "total_orders": 1250,
      "conversion_rate": 3.2,
      "growth_rate": 12.5
    },
    "sales": {
      "total_revenue": 125000.50,
      "total_orders": 1250,
      "daily_sales": [...]
    },
    "users": {
      "total_users": 5000,
      "active_users": 1200,
      "new_users": 150
    }
  }
}
```

#### 2. Real-time Statistics
```http
GET /api/admin/analytics/real-time
```

#### 3. Sales Analytics
```http
GET /api/admin/analytics/sales?start_date={date}&end_date={date}
```

#### 4. Export Analytics
```http
POST /api/admin/analytics/export
Content-Type: application/json

{
  "format": "pdf",
  "data_type": "dashboard",
  "date_range": "30d",
  "include_charts": true,
  "sections": ["summary", "sales", "users"]
}
```

#### 5. WebSocket Connection
```javascript
// الاتصال بـ WebSocket للتحديثات المباشرة
const ws = new WebSocket('ws://localhost:8000/api/admin/analytics/realtime');

ws.onmessage = function(event) {
  const message = JSON.parse(event.data);
  if (message.type === 'notification') {
    // تحديث البيانات
    updateDashboard();
  }
};
```

## المكونات الرئيسية

### 1. AdvancedChart Component

مكون شامل للرسوم البيانية التفاعلية:

```tsx
<AdvancedChart
  type="line"
  data={chartData}
  xKey="date"
  yKey="revenue"
  color="#8B5CF6"
  height={400}
  title="اتجاه المبيعات"
  interactive={true}
  animated={true}
  onExport={(format) => exportChart(format)}
  onDataPointClick={(data, index) => handleClick(data, index)}
/>
```

**الخصائص:**
- `type`: نوع المخطط (line, bar, doughnut, pie, radar, polarArea)
- `data`: البيانات
- `interactive`: تفعيل التفاعل
- `animated`: تفعيل الحركة
- `onExport`: وظيفة التصدير
- `onDataPointClick`: وظيفة النقر على النقاط

### 2. KPICard Component

بطاقة المؤشرات الرئيسية:

```tsx
<KPICard
  data={{
    id: 'total_revenue',
    title: 'إجمالي الإيرادات',
    value: 125000.50,
    format: 'currency',
    trend: 'up',
    trendValue: 12.5,
    color: 'green',
    icon: <CurrencyDollarIcon />
  }}
  showTarget={true}
  interactive={true}
  onClick={(data) => console.log(data.id)}
/>
```

**الخصائص:**
- `data`: بيانات المؤشر
- `showTarget`: إظهار الهدف
- `interactive`: تفعيل التفاعل
- `onClick`: وظيفة النقر

### 3. ScheduledReports Component

نظام التقارير المجدولة:

```tsx
<ScheduledReports
  reports={scheduledReports}
  onCreate={handleCreateReport}
  onUpdate={handleUpdateReport}
  onDelete={handleDeleteReport}
  onRunNow={handleRunNow}
  onToggle={handleToggle}
/>
```

### 4. useAnalytics Hook

Hook مخصص لإدارة البيانات:

```tsx
const {
  data: analyticsData,
  loading,
  error,
  fetchAnalytics,
  exportData,
  isWebSocketConnected,
  lastUpdated
} = useAnalytics({
  autoRefresh: true,
  refreshInterval: 30000,
  realTime: true
});
```

## نظام التقارير

### أنواع التقارير

1. **تقرير المبيعات اليومي**
   - ملخص الإيرادات اليومية
   - التوزيع حسب حالة الطلب
   - أفضل المنتجات مبيعاً
   - الاتجاهات اليومية

2. **تقرير أداء المنتجات**
   - إحصائيات المخزون
   - أداء المنتجات المميزة
   - تحليل الفئات
   - تنبيهات المخزون المنخفض

3. **تقرير تحليلات المستخدمين**
   - نمو قاعدة المستخدمين
   - معدلات النشاط
   - سلوك الشراء
   - تجزئة العملاء

4. **تقرير الإيرادات الشهرية**
   - التحليل المالي الشامل
   - معدلات النمو
   - التنبؤات
   - هوامش الربح

5. **التقرير الشامل**
   - ملخص تنفيذي
   - جميع التحليلات
   - التوصيات
   - المؤشرات الرئيسية

### جدولة التقارير

```python
# جدولة تقرير يومي
scheduler.schedule_report(
    template_name="daily_sales",
    frequency=ScheduleFrequency.DAILY,
    format=ReportFormat.PDF,
    recipients=["admin@celia-fashion.com"]
)

# جدولة تقرير أسبوعي
scheduler.schedule_report(
    template_name="monthly_revenue",
    frequency=ScheduleFrequency.WEEKLY,
    format=ReportFormat.EXCEL,
    recipients=["admin@celia-fashion.com", "finance@celia-fashion.com"]
)
```

### تنسيقات التصدير

#### PDF
- مناسب للطباعة والعرض
- يدعم الرسوم البيانية
- تصميم احترافي
- متوافق مع جميع الأجهزة

#### Excel
- مناسب للتحليل المتقدم
- يدعم المخططات التفاعلية
- إمكانية التعديل
- متوافق مع Power BI

#### CSV
- مناسب للتكامل مع أنظمة أخرى
- خفيف الحجم
- سهل الاستيراد
- متوافق مع جميع البرامج

#### JSON
- مناسب للتكامل التقني
- هيكل بيانات منظم
- سهل المعالجة البرمجية
- متوافق مع APIs

## التحديثات المباشرة

### WebSocket Connection

```javascript
// الاتصال المباشر
const connectWebSocket = () => {
  const ws = new WebSocket('ws://localhost:8000/api/admin/analytics/realtime');
  
  ws.onopen = () => {
    console.log('تم الاتصال بنجاح');
    setIsConnected(true);
  };
  
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.type === 'notification') {
      // تحديث البيانات
      fetchAnalytics();
    }
  };
  
  ws.onclose = () => {
    console.log('تم قطع الاتصال');
    setIsConnected(false);
  };
};
```

### Real-time KPIs

```tsx
const RealTimeKPI = () => {
  const [realTimeData, setRealTimeData] = useState(null);
  
  useEffect(() => {
    const fetchRealTimeData = async () => {
      try {
        const response = await fetch('/api/admin/analytics/real-time');
        const result = await response.json();
        setRealTimeData(result.data);
      } catch (error) {
        console.error('خطأ في جلب البيانات المباشرة:', error);
      }
    };
    
    // جلب البيانات كل 30 ثانية
    const interval = setInterval(fetchRealTimeData, 30000);
    fetchRealTimeData(); // جلب فوري
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="grid grid-cols-4 gap-4">
      <KPICard
        title="إيرادات اليوم"
        value={realTimeData?.today_revenue || 0}
        format="currency"
        trend="up"
        trendValue={5.2}
      />
      <KPICard
        title="طلبات اليوم"
        value={realTimeData?.today_orders || 0}
        color="blue"
      />
      <KPICard
        title="مستخدمون نشطون"
        value={realTimeData?.active_users || 0}
        color="purple"
      />
      <KPICard
        title="حالة النظام"
        value={realTimeData?.system_status || 'unknown'}
        status={realTimeData?.system_status === 'healthy' ? 'good' : 'warning'}
      />
    </div>
  );
};
```

## الإعداد والتشغيل

### 1. إعداد Backend

```bash
cd celia_fashion/celia_backend

# تثبيت المكتبات المطلوبة
pip install fastapi websockets sqlalchemy reportlab openpyxl

# تشغيل الخادم
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. إعداد Frontend

```bash
cd celia_fashion/celia_frontend

# تثبيت المكتبات
npm install chart.js react-chartjs-2

# تشغيل التطوير
npm run dev
```

### 3. إعداد WebSocket

```javascript
// في app/main.py
from fastapi import FastAPI
from fastapi.websockets import WebSocket

app = FastAPI()

# WebSocket endpoint
@app.websocket("/api/admin/analytics/realtime")
async def analytics_websocket(websocket: WebSocket):
    await websocket.accept()
    # إرسال تحديثات دورية
    while True:
        await asyncio.sleep(30)
        await websocket.send_json({
            "type": "notification",
            "timestamp": datetime.utcnow().isoformat()
        })
```

### 4. إعداد التصدير

```python
# في app/services/export_service.py
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph
import openpyxl

def export_to_pdf(data, filename):
    doc = SimpleDocTemplate(filename, pagesize=A4)
    story = []
    story.append(Paragraph("تقرير التحليلات", title_style))
    doc.build(story)
```

## أمثلة الاستخدام

### 1. جلب وتحليل البيانات

```tsx
import useAnalytics from '@/hooks/useAnalytics';

const AnalyticsDashboard = () => {
  const { data, loading, error, fetchAnalytics } = useAnalytics();
  
  useEffect(() => {
    fetchAnalytics('30d');
  }, []);
  
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  
  return (
    <div>
      <KPICard
        title="إجمالي الإيرادات"
        value={data.summary.total_revenue}
        format="currency"
        trend="up"
        trendValue={data.trends.revenue_growth}
      />
      {/* باقي المكونات */}
    </div>
  );
};
```

### 2. تصدير التقارير

```tsx
const handleExport = async (format) => {
  try {
    const { exportData } = useAnalytics();
    
    await exportData({
      format,
      date_range: '30d',
      include_charts: true,
      sections: ['summary', 'sales', 'users']
    });
    
    // إشعار نجاح
    toast.success(`تم تصدير التقرير بصيغة ${format.toUpperCase()}`);
  } catch (error) {
    toast.error('فشل في تصدير التقرير');
  }
};
```

### 3. التحديثات المباشرة

```tsx
const RealTimeDashboard = () => {
  const { realTimeData, isWebSocketConnected } = useAnalytics({ realTime: true });
  
  return (
    <div className="realtime-section">
      <div className={`connection-status ${isWebSocketConnected ? 'connected' : 'disconnected'}`}>
        {isWebSocketConnected ? 'متصل' : 'غير متصل'}
      </div>
      
      {realTimeData && (
        <div className="realtime-kpis">
          <KPICard
            title="إيرادات اليوم"
            value={realTimeData.today_revenue}
            format="currency"
            lastUpdated={new Date()}
          />
        </div>
      )}
    </div>
  );
};
```

## إرشادات الاستخدام

### للمستخدمين الإداريين

1. **الوصول إلى التحليلات**
   - انتقل إلى `/admin/analytics`
   - اختر النطاق الزمني المطلوب
   - استعرض المؤشرات والمخططات

2. **تصدير التقارير**
   - استخدم أزرار التصدير في أعلى الصفحة
   - اختر التنسيق المطلوب
   - اختر الأقسام المراد تضمينها

3. **جدولة التقارير**
   - انتقل إلى تبويب "التقارير المجدولة"
   - اضغط "إنشاء تقرير جديد"
   - حدد التكرار والمستلمين
   - احفظ الإعدادات

### للمطورين

1. **إضافة مخططات جديدة**
   ```tsx
   <AdvancedChart
     type="custom"
     data={customData}
     customOptions={customChartOptions}
   />
   ```

2. **إضافة KPIs جديدة**
   ```tsx
   const newKPI = {
     id: 'custom_metric',
     title: 'مؤشر مخصص',
     value: customValue,
     format: 'percentage',
     color: 'blue'
   };
   ```

3. **تخصيص التصدير**
   ```python
   # إضافة قالب تقرير جديد
   custom_template = ReportTemplate(
     name="تقرير مخصص",
     type=ReportType.CUSTOM,
     sections=["custom_section"],
     default_format=ReportFormat.PDF
   )
   ```

## الصيانة والأداء

### مراقبة الأداء

```python
# في utils/admin_analytics.py
def monitor_system_health():
    return {
        "database_status": "healthy",
        "api_response_time": "120ms",
        "websocket_connections": 5,
        "cached_queries": 95,
        "last_updated": datetime.utcnow()
    }
```

### تنظيف الملفات القديمة

```python
# في services/export_service.py
def cleanup_old_exports(days_old=7):
    cutoff_date = datetime.now() - timedelta(days=days_old)
    
    for file_path in Path(export_dir).glob("*.pdf"):
        if file_path.stat().st_mtime < cutoff_date.timestamp():
            file_path.unlink()
```

## الاستكشاف والأخطاء

### مشاكل شائعة وحلولها

#### 1. WebSocket غير متصل
**المشكلة:** لا تظهر التحديثات المباشرة
**الحل:**
```javascript
// فحص الاتصال
if (!isWebSocketConnected) {
  connectWebSocket();
}

// إعادة الاتصال
wsRef.current?.close();
setTimeout(() => connectWebSocket(), 5000);
```

#### 2. أخطاء التصدير
**المشكلة:** فشل في تصدير PDF/Excel
**الحل:**
```python
# فحص وجود الملفات المطلوبة
import os
if not os.path.exists('/tmp/celia_exports'):
    os.makedirs('/tmp/celia_exports')

# فحص الصلاحيات
os.chmod('/tmp/celia_exports', 0o755)
```

#### 3. بطء في التحميل
**المشكلة:** بطء في تحميل البيانات
**الحل:**
```python
# إضافة caching
@cache.memoize(timeout=300)
def get_analytics_data(date_range):
    # معالجة البيانات
    return processed_data
```

## التحديثات المستقبلية

### تحسينات مخططة

1. **تحليلات متقدمة**
   - Machine Learning للتنبؤات
   - تحليلات التنقل
   - تحليلات البريد الإلكتروني

2. **تصورات جديدة**
   - خرائط حرارية
   - مخططات ثلاثية الأبعاد
   - الواقع المعزز

3. **تكامل خارجي**
   - Google Analytics
   - Facebook Analytics
   - TikTok Analytics

4. **تحسينات الأداء**
   - Redis caching
   - CDN للصور
   - تحسين الاستعلامات

---

## الخلاصة

نظام Analytics المتقدم يوفر رؤية شاملة ومتعمقة لأداء متجر CELIA FASHION DESIGN، مع إمكانيات تصدير متطورة وتحديثات مباشرة، مما يساعد في اتخاذ قرارات مدروسة وتعزيز نمو الأعمال.

للمساعدة والدعم، يرجى التواصل مع فريق التطوير أو مراجعة الوثائق التقنية الإضافية.