"""
مكون تحليلات المخزون المتقدمة
يعرض تحليلات شاملة ومخططات بيانية للتنبؤات واتخاذ القرارات
"""

'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Label } from '@/components/ui/label'

// Chart components (assuming we're using a charting library like recharts)
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts'

// Icons
import { 
  BarChart3, TrendingUp, TrendingDown, AlertTriangle, RefreshCw,
  Calendar, MapPin, Package, Factory, Users, DollarSign,
  Target, Activity, Eye, Download, Filter
} from 'lucide-react'

// Types
interface InventoryAnalytics {
  overview: {
    total_warehouses: number
    total_products: number
    total_value: number
    stock_turnover_rate: number
    fill_rate: number
    accuracy_rate: number
  }
  stock_health: {
    healthy_stock_ratio: number
    low_stock_ratio: number
    overstock_ratio: number
    expired_ratio: number
    expiring_soon_ratio: number
  }
  trends: {
    daily_movements: Array<{
      date: string
      movements_in: number
      movements_out: number
      net_movement: number
    }>
    category_performance: Array<{
      category: string
      value: number
      growth: number
      turnover_rate: number
    }>
    warehouse_performance: Array<{
      warehouse_id: number
      warehouse_name: string
      efficiency: number
      utilization: number
      fill_rate: number
    }>
  }
  forecasts: {
    demand_forecast: Array<{
      date: string
      predicted_demand: number
      confidence_interval: {
        lower: number
        upper: number
      }
    }>
    stock_level_forecast: Array<{
      product_id: number
      product_name: string
      current_stock: number
      predicted_stock: number
      reorder_recommendation: boolean
      reorder_date: string
    }>
  }
  abc_analysis: {
    categories: {
      A: {
        count: number
        percentage: number
        value: number
        value_percentage: number
        products: Array<{
          id: number
          name: string
          total_value: number
        }>
      }
      B: {
        count: number
        percentage: number
        value: number
        value_percentage: number
        products: Array<{
          id: number
          name: string
          total_value: number
        }>
      }
      C: {
        count: number
        percentage: number
        value: number
        value_percentage: number
        products: Array<{
          id: number
          name: string
          total_value: number
        }>
      }
    }
  }
  alerts: {
    critical_alerts: number
    high_priority_alerts: number
    recommendations: Array<{
      type: string
      priority: string
      title: string
      description: string
      action_required: boolean
    }>
  }
  performance_metrics: {
    kpis: {
      inventory_turnover: number
      days_inventory_outstanding: number
      stock_cover_days: number
      service_level: number
      carrying_cost_rate: number
    }
    trends_data: Array<{
      period: string
      turnover: number
      accuracy: number
      fill_rate: number
    }>
  }
}

const InventoryAnalytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<InventoryAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Filters
  const [selectedPeriod, setSelectedPeriod] = useState('30days')
  const [selectedWarehouse, setSelectedWarehouse] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  
  // Chart colors
  const COLORS = {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#06b6d4'
  }

  const PIE_COLORS = [COLORS.primary, COLORS.secondary, COLORS.success, COLORS.warning, COLORS.danger]

  // Load analytics data
  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true)
      
      // In a real app, this would be API calls
      // For demo purposes, we'll simulate the data
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      const mockAnalytics: InventoryAnalytics = {
        overview: {
          total_warehouses: 15,
          total_products: 2847,
          total_value: 2847500,
          stock_turnover_rate: 6.8,
          fill_rate: 94.2,
          accuracy_rate: 98.7
        },
        stock_health: {
          healthy_stock_ratio: 78.5,
          low_stock_ratio: 12.3,
          overstock_ratio: 7.8,
          expired_ratio: 1.4,
          expiring_soon_ratio: 3.2
        },
        trends: {
          daily_movements: Array.from({ length: 30 }, (_, i) => ({
            date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            movements_in: Math.floor(Math.random() * 50) + 20,
            movements_out: Math.floor(Math.random() * 40) + 15,
            net_movement: (Math.floor(Math.random() * 50) + 20) - (Math.floor(Math.random() * 40) + 15)
          })),
          category_performance: [
            { category: 'ملابس نسائية', value: 1250000, growth: 12.5, turnover_rate: 8.2 },
            { category: 'ملابس رجالية', value: 850000, growth: -3.2, turnover_rate: 5.8 },
            { category: 'ملابس أطفال', value: 425000, growth: 8.7, turnover_rate: 7.1 },
            { category: 'إكسسوارات', value: 320000, growth: 15.3, turnover_rate: 9.4 }
          ],
          warehouse_performance: [
            { warehouse_id: 1, warehouse_name: 'مستودع الرياض الرئيسي', efficiency: 94.2, utilization: 87.5, fill_rate: 96.8 },
            { warehouse_id: 2, warehouse_name: 'مستودع جدة', efficiency: 89.7, utilization: 92.1, fill_rate: 93.4 },
            { warehouse_id: 3, warehouse_name: 'مستودع الدمام', efficiency: 91.5, utilization: 85.3, fill_rate: 95.2 }
          ]
        },
        forecasts: {
          demand_forecast: Array.from({ length: 30 }, (_, i) => ({
            date: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            predicted_demand: Math.floor(Math.random() * 100) + 50,
            confidence_interval: {
              lower: Math.floor(Math.random() * 30) + 25,
              upper: Math.floor(Math.random() * 30) + 85
            }
          })),
          stock_level_forecast: [
            { product_id: 1, product_name: 'فستان سهرة فاخر', current_stock: 45, predicted_stock: 23, reorder_recommendation: true, reorder_date: '2025-11-05' },
            { product_id: 2, product_name: 'بدلة رجالية كلاسيكية', current_stock: 12, predicted_stock: 8, reorder_recommendation: true, reorder_date: '2025-11-02' },
            { product_id: 3, product_name: 'معطف شتوي أنيق', current_stock: 89, predicted_stock: 67, reorder_recommendation: false, reorder_date: '' }
          ]
        },
        abc_analysis: {
          categories: {
            A: {
              count: 142,
              percentage: 20,
              value: 2278000,
              value_percentage: 80,
              products: [
                { id: 1, name: 'فستان سهرة فاخر', total_value: 850000 },
                { id: 2, name: 'بدلة رجالية كلاسيكية', total_value: 680000 },
                { id: 3, name: 'معطف شتوي أنيق', total_value: 525000 }
              ]
            },
            B: {
              count: 213,
              percentage: 30,
              value: 455600,
              value_percentage: 16,
              products: [
                { id: 4, name: 'بلوزة حريرية', total_value: 125000 },
                { id: 5, name: 'قميص قطني رجالي', total_value: 98000 }
              ]
            },
            C: {
              count: 356,
              percentage: 50,
              value: 113900,
              value_percentage: 4,
              products: [
                { id: 6, name: 'إكسسوار صغير', total_value: 15000 },
                { id: 7, name: 'قطعة إكسسوار', total_value: 12000 }
              ]
            }
          }
        },
        alerts: {
          critical_alerts: 8,
          high_priority_alerts: 23,
          recommendations: [
            {
              type: 'reorder',
              priority: 'high',
              title: 'إعادة طلب عاجلة',
              description: '5 منتجات تحتاج لإعادة طلب فوري',
              action_required: true
            },
            {
              type: 'optimization',
              priority: 'medium',
              title: 'تحسين توزيع المخزون',
              description: 'يمكن تحسين توزيع المخزون بين المستودعات',
              action_required: false
            }
          ]
        },
        performance_metrics: {
          kpis: {
            inventory_turnover: 6.8,
            days_inventory_outstanding: 53.7,
            stock_cover_days: 45.2,
            service_level: 94.2,
            carrying_cost_rate: 25.0
          },
          trends_data: Array.from({ length: 12 }, (_, i) => ({
            period: `${2024}-${String(i + 1).padStart(2, '0')}`,
            turnover: 6.2 + Math.random() * 2,
            accuracy: 96 + Math.random() * 4,
            fill_rate: 90 + Math.random() * 8
          }))
        }
      }
      
      setAnalytics(mockAnalytics)
      setError(null)
    } catch (err) {
      setError('خطأ في تحميل التحليلات')
      console.error('Error loading analytics:', err)
    } finally {
      setLoading(false)
    }
  }, [selectedPeriod, selectedWarehouse, selectedCategory])

  useEffect(() => {
    loadAnalytics()
  }, [loadAnalytics])

  // Loading component
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل التحليلات...</p>
        </div>
      </div>
    )
  }

  // Error component
  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="w-8 h-8 text-destructive mx-auto mb-4" />
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={loadAnalytics} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            إعادة المحاولة
          </Button>
        </div>
      </div>
    )
  }

  if (!analytics) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">تحليلات المخزون المتقدمة</h1>
          <p className="text-muted-foreground mt-1">
            تحليلات شاملة ومخططات بيانية لاتخاذ قرارات مدروسة
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            تصدير التقرير
          </Button>
          <Button onClick={loadAnalytics}>
            <RefreshCw className="w-4 h-4 mr-2" />
            تحديث
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">دوران المخزون</p>
                <p className="text-2xl font-bold">{analytics.overview.stock_turnover_rate}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">معدل الاستيفاء</p>
                <p className="text-2xl font-bold">{analytics.overview.fill_rate}%</p>
              </div>
              <Target className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">دقة المخزون</p>
                <p className="text-2xl font-bold">{analytics.overview.accuracy_rate}%</p>
              </div>
              <Activity className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">صحة المخزون</p>
                <p className="text-2xl font-bold">{analytics.stock_health.healthy_stock_ratio}%</p>
              </div>
              <Package className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">أيام التغطية</p>
                <p className="text-2xl font-bold">{analytics.performance_metrics.kpis.stock_cover_days}</p>
              </div>
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">التنبيهات الحرجة</p>
                <p className="text-2xl font-bold text-destructive">{analytics.alerts.critical_alerts}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="الفترة الزمنية" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7days">آخر 7 أيام</SelectItem>
            <SelectItem value="30days">آخر 30 يوم</SelectItem>
            <SelectItem value="90days">آخر 90 يوم</SelectItem>
            <SelectItem value="1year">آخر سنة</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={selectedWarehouse} onValueChange={setSelectedWarehouse}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="المستودع" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع المستودعات</SelectItem>
            <SelectItem value="1">الرياض الرئيسي</SelectItem>
            <SelectItem value="2">جدة</SelectItem>
            <SelectItem value="3">الدمام</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="الفئة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الفئات</SelectItem>
            <SelectItem value="women">ملابس نسائية</SelectItem>
            <SelectItem value="men">ملابس رجالية</SelectItem>
            <SelectItem value="kids">ملابس أطفال</SelectItem>
            <SelectItem value="accessories">إكسسوارات</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Main Analytics Tabs */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="trends">الاتجاهات</TabsTrigger>
          <TabsTrigger value="forecasts">التنبؤات</TabsTrigger>
          <TabsTrigger value="abc">تحليل ABC</TabsTrigger>
          <TabsTrigger value="performance">الأداء</TabsTrigger>
          <TabsTrigger value="recommendations">التوصيات</TabsTrigger>
        </TabsList>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Movements Chart */}
            <Card>
              <CardHeader>
                <CardTitle>حركة المخزون اليومية</CardTitle>
                <CardDescription>الوارد والصارد اليومي للمخزون</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analytics.trends.daily_movements}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(value) => new Date(value).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleDateString('ar-SA')}
                      formatter={(value: any, name: string) => [
                        value, 
                        name === 'movements_in' ? 'وارد' : name === 'movements_out' ? 'صادر' : 'صافي'
                      ]}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="movements_in" 
                      stackId="1" 
                      stroke={COLORS.success} 
                      fill={COLORS.success}
                      fillOpacity={0.6}
                      name="movements_in"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="movements_out" 
                      stackId="2" 
                      stroke={COLORS.danger} 
                      fill={COLORS.danger}
                      fillOpacity={0.6}
                      name="movements_out"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Category Performance */}
            <Card>
              <CardHeader>
                <CardTitle>أداء الفئات</CardTitle>
                <CardDescription>قيمة ونمو كل فئة منتج</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.trends.category_performance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip 
                      formatter={(value: any, name: string) => [
                        name === 'value' ? `${value.toLocaleString()} ر.س` : 
                        name === 'growth' ? `${value}%` : 
                        name === 'turnover_rate' ? `${value}` : value,
                        name === 'value' ? 'القيمة' : 
                        name === 'growth' ? 'النمو' : 
                        name === 'turnover_rate' ? 'دوران المخزون' : name
                      ]}
                    />
                    <Legend />
                    <Bar yAxisId="left" dataKey="value" fill={COLORS.primary} name="value" />
                    <Bar yAxisId="right" dataKey="growth" fill={COLORS.success} name="growth" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Warehouse Performance Radar */}
            <Card>
              <CardHeader>
                <CardTitle>كفاءة المستودعات</CardTitle>
                <CardDescription>مقارنة أداء المستودعات الرئيسية</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={analytics.trends.warehouse_performance}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="warehouse_name" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar
                      name="الكفاءة"
                      dataKey="efficiency"
                      stroke={COLORS.primary}
                      fill={COLORS.primary}
                      fillOpacity={0.3}
                    />
                    <Radar
                      name="الاستغلال"
                      dataKey="utilization"
                      stroke={COLORS.success}
                      fill={COLORS.success}
                      fillOpacity={0.3}
                    />
                    <Radar
                      name="معدل الاستيفاء"
                      dataKey="fill_rate"
                      stroke={COLORS.warning}
                      fill={COLORS.warning}
                      fillOpacity={0.3}
                    />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Stock Health Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle>صحة المخزون</CardTitle>
                <CardDescription>توزيع حالة المخزون الحالية</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'صحي', value: analytics.stock_health.healthy_stock_ratio, color: COLORS.success },
                        { name: 'منخفض', value: analytics.stock_health.low_stock_ratio, color: COLORS.warning },
                        { name: 'زيادة', value: analytics.stock_health.overstock_ratio, color: COLORS.info },
                        { name: 'منتهي الصلاحية', value: analytics.stock_health.expired_ratio, color: COLORS.danger },
                        { name: 'ينتهي قريباً', value: analytics.stock_health.expiring_soon_ratio, color: COLORS.secondary }
                      ]}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {[
                        COLORS.success, COLORS.warning, COLORS.info, COLORS.danger, COLORS.secondary
                      ].map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: any) => `${value}%`} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Forecasts Tab */}
        <TabsContent value="forecasts" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Demand Forecast */}
            <Card>
              <CardHeader>
                <CardTitle>توقعات الطلب</CardTitle>
                <CardDescription>التنبؤ بالطلب للـ 30 يوم القادمة</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.forecasts.demand_forecast}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date"
                      tickFormatter={(value) => new Date(value).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(value) => new Date(value).toLocaleDateString('ar-SA')}
                      formatter={(value: any, name: string) => [
                        value, 
                        name === 'predicted_demand' ? 'الطلب المتوقع' : name
                      ]}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="predicted_demand" 
                      stroke={COLORS.primary} 
                      strokeWidth={2}
                      name="predicted_demand"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="confidence_interval.lower" 
                      stroke={COLORS.secondary} 
                      strokeDasharray="5 5"
                      name="confidence_interval.lower"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="confidence_interval.upper" 
                      stroke={COLORS.secondary} 
                      strokeDasharray="5 5"
                      name="confidence_interval.upper"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Stock Level Forecast Table */}
            <Card>
              <CardHeader>
                <CardTitle>توقعات مستويات المخزون</CardTitle>
                <CardDescription>المنتجات التي تحتاج لإعادة طلب</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>المنتج</TableHead>
                      <TableHead>المخزون الحالي</TableHead>
                      <TableHead>المتوقع</TableHead>
                      <TableHead>توصية</TableHead>
                      <TableHead>تاريخ الطلب</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {analytics.forecasts.stock_level_forecast.map((item) => (
                      <TableRow key={item.product_id}>
                        <TableCell className="font-medium">{item.product_name}</TableCell>
                        <TableCell>{item.current_stock}</TableCell>
                        <TableCell>{item.predicted_stock}</TableCell>
                        <TableCell>
                          {item.reorder_recommendation ? (
                            <Badge variant="destructive">إعادة طلب</Badge>
                          ) : (
                            <Badge variant="outline">كافي</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {item.reorder_date ? (
                            <span className="text-sm text-muted-foreground">
                              {new Date(item.reorder_date).toLocaleDateString('ar-SA')}
                            </span>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ABC Analysis Tab */}
        <TabsContent value="abc" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* ABC Categories Overview */}
            <Card>
              <CardHeader>
                <CardTitle>نظرة عامة على تصنيف ABC</CardTitle>
                <CardDescription>توزيع المنتجات حسب الأهمية والقيمة</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.entries(analytics.abc_analysis.categories).map(([category, data]) => (
                  <div key={category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className={`font-semibold ${
                        category === 'A' ? 'text-green-600' :
                        category === 'B' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        فئة {category}
                      </h4>
                      <Badge variant={
                        category === 'A' ? 'default' :
                        category === 'B' ? 'secondary' :
                        'outline'
                      }>
                        {data.value_percentage}% من القيمة
                      </Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>عدد المنتجات</span>
                        <span>{data.count} ({data.percentage}%)</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>القيمة الإجمالية</span>
                        <span>{data.value.toLocaleString()} ر.س</span>
                      </div>
                      
                      <Progress 
                        value={data.percentage} 
                        className="h-2"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Category Details */}
            {Object.entries(analytics.abc_analysis.categories).map(([category, data]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className={`flex items-center gap-2 ${
                    category === 'A' ? 'text-green-600' :
                    category === 'B' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    فئة {category} - أهم المنتجات
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {data.products.map((product) => (
                        <div key={product.id} className="flex items-center justify-between p-2 border rounded">
                          <div>
                            <p className="font-medium text-sm">{product.name}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">
                              {product.total_value.toLocaleString()} ر.س
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Trends */}
            <Card>
              <CardHeader>
                <CardTitle>اتجاهات الأداء</CardTitle>
                <CardDescription>تطور مؤشرات الأداء عبر الوقت</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.performance_metrics.trends_data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis />
                    <Tooltip 
                      formatter={(value: any, name: string) => [
                        typeof value === 'number' ? value.toFixed(1) : value,
                        name === 'turnover' ? 'دوران المخزون' :
                        name === 'accuracy' ? 'الدقة' :
                        name === 'fill_rate' ? 'معدل الاستيفاء' : name
                      ]}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="turnover" 
                      stroke={COLORS.primary} 
                      strokeWidth={2}
                      name="turnover"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="accuracy" 
                      stroke={COLORS.success} 
                      strokeWidth={2}
                      name="accuracy"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="fill_rate" 
                      stroke={COLORS.warning} 
                      strokeWidth={2}
                      name="fill_rate"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* KPI Summary */}
            <Card>
              <CardHeader>
                <CardTitle>مؤشرات الأداء الرئيسية</CardTitle>
                <CardDescription>ملخص شامل للمقاييس الأساسية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>دوران المخزون</Label>
                      <span className="font-medium">{analytics.performance_metrics.kpis.inventory_turnover} مرة/سنة</span>
                    </div>
                    <Progress value={85} className="h-2" />
                    <p className="text-xs text-muted-foreground">ممتاز: 8+ مرات/سنة</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>الأيام المعلقة</Label>
                      <span className="font-medium">{analytics.performance_metrics.kpis.days_inventory_outstanding} يوم</span>
                    </div>
                    <Progress value={70} className="h-2" />
                    <p className="text-xs text-muted-foreground">ممتاز: أقل من 60 يوم</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>أيام التغطية</Label>
                      <span className="font-medium">{analytics.performance_metrics.kpis.stock_cover_days} يوم</span>
                    </div>
                    <Progress value={80} className="h-2" />
                    <p className="text-xs text-muted-foreground">ممتاز: 30-60 يوم</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>مستوى الخدمة</Label>
                      <span className="font-medium">{analytics.performance_metrics.kpis.service_level}%</span>
                    </div>
                    <Progress value={analytics.performance_metrics.kpis.service_level} className="h-2" />
                    <p className="text-xs text-muted-foreground">ممتاز: 95%+</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <Label>تكلفة التخزين</Label>
                      <span className="font-medium">{analytics.performance_metrics.kpis.carrying_cost_rate}%</span>
                    </div>
                    <Progress value={25} className="h-2" />
                    <p className="text-xs text-muted-foreground">ممتاز: أقل من 25%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>التوصيات الذكية</CardTitle>
                <CardDescription>اقتراحات لتحسين إدارة المخزون</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.alerts.recommendations.map((recommendation, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant={
                              recommendation.priority === 'high' ? 'destructive' :
                              recommendation.priority === 'medium' ? 'secondary' :
                              'outline'
                            }>
                              {recommendation.priority === 'high' ? 'عالية' :
                               recommendation.priority === 'medium' ? 'متوسطة' :
                               'منخفضة'}
                            </Badge>
                            <h4 className="font-semibold">{recommendation.title}</h4>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {recommendation.description}
                          </p>
                        </div>
                        {recommendation.action_required && (
                          <Button size="sm" variant="outline">
                            تنفيذ
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>إحصائيات التنبيهات</CardTitle>
                <CardDescription>ملخص التنبيهات الحالية</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-destructive">
                      {analytics.alerts.critical_alerts}
                    </div>
                    <div className="text-sm text-muted-foreground">تنبيهات حرجة</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {analytics.alerts.high_priority_alerts}
                    </div>
                    <div className="text-sm text-muted-foreground">تنبيهات عالية الأولوية</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h4 className="font-semibold">أنواع التنبيهات:</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>نفاد المخزون</span>
                      <Badge variant="destructive">عاجل</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>مخزون منخفض</span>
                      <Badge variant="secondary">متوسط</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>منتهي الصلاحية</span>
                      <Badge variant="destructive">عاجل</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>زيادة في المخزون</span>
                      <Badge variant="outline">منخفض</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default InventoryAnalytics