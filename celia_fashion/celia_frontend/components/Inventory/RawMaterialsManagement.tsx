"""
مكون إدارة الخامات والإنتاج المخصص
يدير الخامات وأوامر الإنتاج والوصفات
"""

'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { 
  Card, CardContent, CardDescription, CardHeader, CardTitle 
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog'

// Icons
import { 
  Package2, Factory, Users, Clock, AlertTriangle, Search,
  Filter, Plus, Edit, Trash2, Eye, RefreshCw, Download,
  Upload, Calendar, MapPin, TrendingUp, TrendingDown,
  CheckCircle, XCircle, Clock3, FileText, BarChart3
} from 'lucide-react'

// Types
interface RawMaterial {
  id: number
  name: string
  name_ar: string
  code: string
  category: 'fabrics' | 'trims' | 'threads' | 'accessories' | 'packaging' | 'chemicals' | 'hardware' | 'design_materials' | 'packing_materials' | 'yarns'
  subcategory?: string
  quality_grade?: string
  color?: string
  pattern?: string
  finish?: string
  standard_unit: string
  composition?: string
  specifications: {
    weight?: number
    thickness?: number
    width?: number
    length?: number
  }
  supplier_info: {
    primary_supplier?: string
    supplier_code?: string
    last_purchase_price?: number
    average_lead_time_days?: number
  }
  storage_info: {
    storage_condition?: string
    temperature_range?: {
      min?: number
      max?: number
    }
    humidity_range?: {
      min?: number
      max?: number
    }
  }
  expiry_info: {
    has_expiry_date: boolean
    shelf_life_days?: number
    expiration_tracking: boolean
  }
  safety_info: {
    safety_notes?: string
    handling_instructions?: string
    flammable: boolean
    toxic: boolean
  }
  stock_summary: {
    total_quantity: number
    available_quantity: number
    reserved_quantity: number
    warehouse_count: number
  }
  images?: string[]
  is_active: boolean
  is_discontinued: boolean
  created_at: string
  updated_at: string
}

interface MaterialStock {
  id: number
  warehouse: {
    id: number
    name: string
    code: string
  }
  material: RawMaterial
  quantity: number
  reserved_quantity: number
  available_quantity: number
  batch_number?: string
  purchase_order_number?: string
  cost_per_unit?: number
  total_value?: number
  received_date: string
  expiry_date?: string
  quality_info: {
    quality_check_passed: boolean
    quality_inspection_date?: string
    quality_notes?: string
  }
  stock_status: 'normal' | 'low' | 'expired' | 'expiring_soon' | 'out_of_stock'
  last_updated: string
}

interface ProductionOrder {
  id: number
  order_number: string
  status: 'pending' | 'approved' | 'in_production' | 'completed' | 'delivered' | 'cancelled'
  customer: {
    name: string
    phone: string
    email?: string
  }
  product: {
    name: string
    description?: string
    category?: string
    quantity: number
  }
  design: {
    design_file_url?: string
    color_preference?: string
    size_specifications?: Record<string, number>
  }
  financial: {
    unit_price: number
    total_price: number
    currency: string
    estimated_material_cost: number
    profit_margin: number
  }
  timeline: {
    order_date: string
    start_date?: string
    estimated_completion_date?: string
    actual_completion_date?: string
    delivery_date?: string
  }
  assignees: {
    created_by?: {
      id: number
      name: string
    }
    assigned_to?: {
      id: number
      name: string
    }
  }
  materials_summary: {
    total_materials: number
    total_quantity_used: number
  }
  notes: {
    admin_notes?: string
    customer_notes?: string
  }
  created_at: string
  updated_at: string
}

interface ProductionAnalytics {
  overview: {
    total_materials: number
    total_categories: number
    active_orders: number
    total_stock_value: number
  }
  stock_health: {
    low_stock_materials: number
    expired_materials: number
    expiring_soon_materials: number
    healthy_stock_ratio: number
  }
  movement_analysis: {
    recent_movements: number
    movements_by_type: Record<string, number>
  }
  supplier_analysis: {
    top_suppliers: Array<{
      name: string
      material_count: number
    }>
  }
  category_analysis: {
    distribution: Array<{
      category: string
      count: number
    }>
  }
}

const RawMaterialsManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([])
  const [materialStock, setMaterialStock] = useState<MaterialStock[]>([])
  const [productionOrders, setProductionOrders] = useState<ProductionOrder[]>([])
  const [analytics, setAnalytics] = useState<ProductionAnalytics | null>(null)
  
  // Loading and error states
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Filters and search
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  
  // Dialog states
  const [showAddMaterialDialog, setShowAddMaterialDialog] = useState(false)
  const [showAddOrderDialog, setShowAddOrderDialog] = useState(false)
  const [selectedMaterial, setSelectedMaterial] = useState<RawMaterial | null>(null)
  
  // Filtered data
  const filteredMaterials = rawMaterials.filter(material => {
    const matchesSearch = !searchQuery || 
      material.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      material.code.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || material.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const filteredStock = materialStock.filter(stock => {
    const matchesWarehouse = selectedWarehouse === 'all' || 
      stock.warehouse.id.toString() === selectedWarehouse
    
    const matchesStatus = selectedStatus === 'all' || stock.stock_status === selectedStatus
    
    return matchesWarehouse && matchesStatus
  })

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Load analytics
      const analyticsResponse = await fetch('/api/admin/raw-materials/analytics/summary')
      if (analyticsResponse.ok) {
        const analyticsData = await analyticsResponse.json()
        setAnalytics(analyticsData)
      }
      
      // Load raw materials
      const materialsResponse = await fetch('/api/admin/raw-materials/materials')
      if (materialsResponse.ok) {
        const materialsData = await materialsResponse.json()
        setRawMaterials(materialsData.materials || [])
      }
      
      // Load material stock
      const stockResponse = await fetch('/api/admin/raw-materials/stock')
      if (stockResponse.ok) {
        const stockData = await stockResponse.json()
        setMaterialStock(stockData.stock_items || [])
      }
      
      // Load production orders
      const ordersResponse = await fetch('/api/admin/raw-materials/production-orders')
      if (ordersResponse.ok) {
        const ordersData = await ordersResponse.json()
        setProductionOrders(ordersData.orders || [])
      }
      
      setError(null)
    } catch (err) {
      setError('خطأ في تحميل البيانات')
      console.error('Error loading raw materials data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Status badge components
  const StatusBadge: React.FC<{ status: string; type?: 'order' | 'stock' }> = ({ status, type = 'order' }) => {
    const getOrderStatusConfig = () => {
      switch (status) {
        case 'pending':
          return { variant: 'secondary' as const, label: 'معلق', icon: Clock3, color: 'text-yellow-600' }
        case 'approved':
          return { variant: 'default' as const, label: 'معتمد', icon: CheckCircle, color: 'text-blue-600' }
        case 'in_production':
          return { variant: 'default' as const, label: 'قيد الإنتاج', icon: Factory, color: 'text-purple-600' }
        case 'completed':
          return { variant: 'default' as const, label: 'مكتمل', icon: CheckCircle, color: 'text-green-600' }
        case 'delivered':
          return { variant: 'outline' as const, label: 'تم التسليم', icon: CheckCircle, color: 'text-green-600' }
        case 'cancelled':
          return { variant: 'destructive' as const, label: 'ملغي', icon: XCircle, color: 'text-red-600' }
        default:
          return { variant: 'outline' as const, label: status, icon: FileText, color: 'text-gray-600' }
      }
    }
    
    const getStockStatusConfig = () => {
      switch (status) {
        case 'normal':
          return { variant: 'default' as const, label: 'طبيعي', color: 'text-green-600' }
        case 'low':
          return { variant: 'secondary' as const, label: 'منخفض', color: 'text-yellow-600' }
        case 'expired':
          return { variant: 'destructive' as const, label: 'منتهي الصلاحية', color: 'text-red-600' }
        case 'expiring_soon':
          return { variant: 'destructive' as const, label: 'ينتهي قريباً', color: 'text-orange-600' }
        case 'out_of_stock':
          return { variant: 'destructive' as const, label: 'نفد المخزون', color: 'text-red-600' }
        default:
          return { variant: 'outline' as const, label: status, color: 'text-gray-600' }
      }
    }
    
    const config = type === 'order' ? getOrderStatusConfig() : getStockStatusConfig()
    const Icon = config.icon
    
    return (
      <Badge variant={config.variant} className={`flex items-center gap-1 ${config.color}`}>
        {Icon && <Icon className="w-3 h-3" />}
        {config.label}
      </Badge>
    )
  }

  // Loading component
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل بيانات الخامات...</p>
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
          <Button onClick={loadData} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            إعادة المحاولة
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">إدارة الخامات والإنتاج المخصص</h1>
          <p className="text-muted-foreground mt-1">
            نظام متكامل لإدارة الخامات وأوامر الإنتاج المخصص
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            تحديث
          </Button>
          <Button onClick={() => setShowAddMaterialDialog(true)}>
            <Plus className="w-4 h-4 mr-2" />
            إضافة خامة
          </Button>
          <Button variant="outline" onClick={() => setShowAddOrderDialog(true)}>
            <Factory className="w-4 h-4 mr-2" />
            طلب إنتاج جديد
          </Button>
        </div>
      </div>

      {/* Analytics Overview */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي الخامات</p>
                  <p className="text-2xl font-bold">{analytics.overview.total_materials}</p>
                </div>
                <Package2 className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">الفئات</p>
                  <p className="text-2xl font-bold">{analytics.overview.total_categories}</p>
                </div>
                <Filter className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">أوامر الإنتاج النشطة</p>
                  <p className="text-2xl font-bold">{analytics.overview.active_orders}</p>
                </div>
                <Factory className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">قيمة المخزون</p>
                  <p className="text-2xl font-bold">
                    {analytics.overview.total_stock_value.toLocaleString()} ر.س
                  </p>
                </div>
                <BarChart3 className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stock Health Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">مخزون منخفض</p>
                  <p className="text-xl font-bold text-yellow-600">
                    {analytics.stock_health.low_stock_materials}
                  </p>
                </div>
                <TrendingDown className="w-6 h-6 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">منتهي الصلاحية</p>
                  <p className="text-xl font-bold text-red-600">
                    {analytics.stock_health.expired_materials}
                  </p>
                </div>
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">ينتهي قريباً</p>
                  <p className="text-xl font-bold text-orange-600">
                    {analytics.stock_health.expiring_soon_materials}
                  </p>
                </div>
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">صحة المخزون</p>
                  <p className="text-xl font-bold text-green-600">
                    {analytics.stock_health.healthy_stock_ratio}%
                  </p>
                </div>
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="materials">الخامات</TabsTrigger>
          <TabsTrigger value="stock">مخزون الخامات</TabsTrigger>
          <TabsTrigger value="orders">أوامر الإنتاج</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Suppliers */}
            <Card>
              <CardHeader>
                <CardTitle>أهم المزودين</CardTitle>
                <CardDescription>أهم مزودي الخامات حسب العدد</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.supplier_analysis.top_suppliers.map((supplier, index) => (
                    <div key={supplier.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold">{index + 1}</span>
                        </div>
                        <div>
                          <p className="font-medium">{supplier.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {supplier.material_count} خامة
                          </p>
                        </div>
                      </div>
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Category Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>توزيع الفئات</CardTitle>
                <CardDescription>توزيع الخامات حسب الفئات</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics?.category_analysis.distribution.map((category) => (
                    <div key={category.category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{category.category}</span>
                        <span className="text-sm text-muted-foreground">{category.count}</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full"
                          style={{ 
                            width: `${(category.count / (analytics.overview.total_materials || 1)) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Materials Tab */}
        <TabsContent value="materials" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Package2 className="w-5 h-5" />
                    إدارة الخامات
                  </CardTitle>
                  <CardDescription>
                    عرض وإدارة جميع الخامات المستخدمة في الإنتاج
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    تصدير
                  </Button>
                  <Button size="sm" onClick={() => setShowAddMaterialDialog(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    إضافة خامة
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="البحث بالاسم أو الكود..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-64"
                  />
                </div>
                
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="اختر الفئة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الفئات</SelectItem>
                    <SelectItem value="fabrics">الأقمشة</SelectItem>
                    <SelectItem value="trims">الإكسسوارات</SelectItem>
                    <SelectItem value="threads">الخيوط</SelectItem>
                    <SelectItem value="accessories">الإكسسوارات</SelectItem>
                    <SelectItem value="chemicals">المواد الكيميائية</SelectItem>
                    <SelectItem value="hardware">المواد الصلبة</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Materials Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredMaterials.map(material => (
                  <Card key={material.id} className="relative">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold">{material.name}</h3>
                            <p className="text-sm text-muted-foreground">{material.code}</p>
                          </div>
                          <Badge variant="outline">{material.category}</Badge>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          {material.quality_grade && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">درجة الجودة:</span>
                              <span>{material.quality_grade}</span>
                            </div>
                          )}
                          {material.color && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">اللون:</span>
                              <span>{material.color}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">الوحدة:</span>
                            <span>{material.standard_unit}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>إجمالي المخزون</span>
                            <span>{material.stock_summary.total_quantity}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>المتاح</span>
                            <span>{material.stock_summary.available_quantity}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>عدد المستودعات</span>
                            <span>{material.stock_summary.warehouse_count}</span>
                          </div>
                        </div>
                        
                        {material.supplier_info.primary_supplier && (
                          <div className="text-sm">
                            <p className="text-muted-foreground">المزود:</p>
                            <p>{material.supplier_info.primary_supplier}</p>
                          </div>
                        )}
                        
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            <Eye className="w-4 h-4 mr-1" />
                            عرض
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1">
                            <Edit className="w-4 h-4 mr-1" />
                            تعديل
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              
              {filteredMaterials.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  لا توجد خامات تطابق المرشحات
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stock Tab */}
        <TabsContent value="stock" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Package2 className="w-5 h-5" />
                    مخزون الخامات
                  </CardTitle>
                  <CardDescription>
                    عرض مخزون الخامات في المستودعات المختلفة
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Upload className="w-4 h-4 mr-2" />
                    تحديث مخزون
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="flex flex-wrap items-center gap-4">
                <Select value={selectedWarehouse} onValueChange={setSelectedWarehouse}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="اختر المستودع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع المستودعات</SelectItem>
                    {/* Add warehouse options here */}
                  </SelectContent>
                </Select>
                
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="حالة المخزون" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الحالات</SelectItem>
                    <SelectItem value="normal">طبيعي</SelectItem>
                    <SelectItem value="low">منخفض</SelectItem>
                    <SelectItem value="expired">منتهي الصلاحية</SelectItem>
                    <SelectItem value="expiring_soon">ينتهي قريباً</SelectItem>
                    <SelectItem value="out_of_stock">نفد المخزون</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Stock Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>الخامة</TableHead>
                      <TableHead>المستودع</TableHead>
                      <TableHead>الكمية</TableHead>
                      <TableHead>المتاح</TableHead>
                      <TableHead>رقم الدفعة</TableHead>
                      <TableHead>تاريخ الاستلام</TableHead>
                      <TableHead>تاريخ الانتهاء</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>القيمة</TableHead>
                      <TableHead>إجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStock.slice(0, 20).map(stock => (
                      <TableRow key={stock.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{stock.material.name}</p>
                            <p className="text-sm text-muted-foreground">{stock.material.code}</p>
                          </div>
                        </TableCell>
                        <TableCell>{stock.warehouse.name}</TableCell>
                        <TableCell className="font-medium">{stock.quantity}</TableCell>
                        <TableCell>{stock.available_quantity}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {stock.batch_number || '-'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {new Date(stock.received_date).toLocaleDateString('ar-SA')}
                        </TableCell>
                        <TableCell className="text-sm">
                          {stock.expiry_date ? 
                            new Date(stock.expiry_date).toLocaleDateString('ar-SA') : 
                            '-'
                          }
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={stock.stock_status} type="stock" />
                        </TableCell>
                        <TableCell>
                          {stock.total_value ? `${stock.total_value.toLocaleString()} ر.س` : '-'}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuLabel>إجراءات</DropdownMenuLabel>
                              <DropdownMenuItem>
                                <Eye className="w-4 h-4 mr-2" />
                                عرض التفاصيل
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="w-4 h-4 mr-2" />
                                تعديل الكمية
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="w-4 h-4 mr-2" />
                                حذف
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {filteredStock.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  لا توجد عناصر مخزون تطابق المرشحات
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Factory className="w-5 h-5" />
                    أوامر الإنتاج المخصص
                  </CardTitle>
                  <CardDescription>
                    إدارة طلبات الإنتاج المخصص للعملاء
                  </CardDescription>
                </div>
                <Button onClick={() => setShowAddOrderDialog(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  طلب إنتاج جديد
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {productionOrders.slice(0, 10).map(order => (
                  <Card key={order.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3">
                            <h4 className="font-semibold">{order.order_number}</h4>
                            <StatusBadge status={order.status} type="order" />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">العميل:</p>
                              <p className="font-medium">{order.customer.name}</p>
                              <p className="text-muted-foreground">{order.customer.phone}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">المنتج:</p>
                              <p className="font-medium">{order.product.name}</p>
                              <p className="text-muted-foreground">الكمية: {order.product.quantity}</p>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">السعر الإجمالي:</p>
                              <p className="font-medium">{order.financial.total_price.toLocaleString()} {order.financial.currency}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">هامش الربح:</p>
                              <p className="font-medium">{order.financial.profit_margin}%</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">تاريخ الطلب:</p>
                              <p className="font-medium">
                                {new Date(order.timeline.order_date).toLocaleDateString('ar-SA')}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm">
                            <span>عدد المواد: {order.materials_summary.total_materials}</span>
                            <span>إجمالي الكمية: {order.materials_summary.total_quantity_used}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-2" />
                            عرض
                          </Button>
                          <Button size="sm" variant="outline">
                            <Edit className="w-4 h-4 mr-2" />
                            تعديل
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {productionOrders.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    لا توجد أوامر إنتاج
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default RawMaterialsManagement