"""
مكونات إدارة المخزون المتطورة
تدعم المستودعات المتعددة والخامات والتحليلات المتقدمة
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
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'

// Icons
import { 
  Package, Warehouse, TrendingUp, TrendingDown, AlertTriangle,
  Search, Filter, Download, Upload, MapPin, BarChart3,
  Eye, Edit, Trash2, Plus, RefreshCw, Bell, Scan,
  Calendar, Map, Users, Truck, FileText
} from 'lucide-react'

// Types
interface Warehouse {
  id: number
  name: string
  code: string
  type: string
  status: string
  address: string
  latitude?: number
  longitude?: number
  manager: {
    name: string
    phone: string
  }
  capacity: {
    total: number
    used: number
    utilization_rate: number
  }
  stock_summary: {
    total_products: number
    low_stock: number
    out_of_stock: number
    total_value: number
  }
}

interface StockItem {
  id: number
  product: {
    id: number
    name: string
    sku: string
    category: string
  }
  warehouse: {
    id: number
    name: string
    code: string
  }
  quantity: number
  reserved_quantity: number
  available_quantity: number
  status: 'normal' | 'low' | 'out_of_stock' | 'overstock'
  cost_price?: number
  total_value?: number
  last_updated: string
}

interface InventoryAlert {
  id: number
  type: 'low_stock' | 'out_of_stock' | 'expired' | 'expiring_soon'
  priority: 'low' | 'medium' | 'high' | 'critical'
  title: string
  message: string
  product: {
    id: number
    name: string
  }
  warehouse: {
    id: number
    name: string
  }
  current_quantity: number
  threshold_quantity: number
  created_at: string
  is_read: boolean
}

interface StockTransfer {
  id: number
  transfer_number: string
  status: string
  source_warehouse: {
    id: number
    name: string
    code: string
  }
  destination_warehouse: {
    id: number
    name: string
    code: string
  }
  items_count: number
  total_quantity: number
  requested_date: string
  expected_delivery_date?: string
  actual_delivery_date?: string
}

interface InventoryAnalytics {
  overview: {
    total_warehouses: number
    total_products: number
    total_value: number
    low_stock_alerts: number
  }
  trends: {
    stock_movements: number
    transfers_in_progress: number
    pending_orders: number
  }
  performance: {
    fill_rate: number
    inventory_turnover: number
    average_delivery_time: number
  }
}

const InventoryManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [stockItems, setStockItems] = useState<StockItem[]>([])
  const [alerts, setAlerts] = useState<InventoryAlert[]>([])
  const [transfers, setTransfers] = useState<StockTransfer[]>([])
  const [analytics, setAnalytics] = useState<InventoryAnalytics | null>(null)
  
  // Loading and error states
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Filters and search
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedRegion, setSelectedRegion] = useState<string>('all')
  
  // Filtered data
  const filteredStockItems = stockItems.filter(item => {
    const matchesSearch = !searchQuery || 
      item.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.product.sku.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesWarehouse = selectedWarehouse === 'all' || 
      item.warehouse.id.toString() === selectedWarehouse
    
    const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus
    
    return matchesSearch && matchesWarehouse && matchesStatus
  })

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Load analytics overview
      const analyticsResponse = await fetch('/api/admin/inventory/dashboard')
      if (analyticsResponse.ok) {
        const analyticsData = await analyticsResponse.json()
        setAnalytics(analyticsData)
      }
      
      // Load warehouses
      const warehousesResponse = await fetch('/api/admin/inventory/warehouses')
      if (warehousesResponse.ok) {
        const warehousesData = await warehousesResponse.json()
        setWarehouses(warehousesData)
      }
      
      // Load alerts
      const alertsResponse = await fetch('/api/admin/inventory/alerts?priority=1&only_unread=false')
      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json()
        setAlerts(alertsData.alerts || [])
      }
      
      // Load recent transfers
      const transfersResponse = await fetch('/api/admin/inventory/transfers?status=pending')
      if (transfersResponse.ok) {
        const transfersData = await transfersResponse.json()
        setTransfers(transfersData.transfers || [])
      }
      
      setError(null)
    } catch (err) {
      setError('خطأ في تحميل البيانات')
      console.error('Error loading inventory data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Status badge component
  const StatusBadge: React.FC<{ status: string; quantity: number }> = ({ status, quantity }) => {
    const getStatusConfig = () => {
      if (quantity === 0) {
        return { variant: 'destructive' as const, label: 'نفد المخزون', icon: AlertTriangle }
      } else if (status === 'low') {
        return { variant: 'secondary' as const, label: 'مخزون منخفض', icon: TrendingDown }
      } else if (status === 'overstock') {
        return { variant: 'outline' as const, label: 'زيادة مخزون', icon: TrendingUp }
      } else {
        return { variant: 'default' as const, label: 'طبيعي', icon: Package }
      }
    }
    
    const config = getStatusConfig()
    const Icon = config.icon
    
    return (
      <Badge variant={config.variant} className="flex items-center gap-1">
        <Icon className="w-3 h-3" />
        {config.label}
      </Badge>
    )
  }

  // Priority badge component
  const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
    const getPriorityConfig = () => {
      switch (priority) {
        case 'critical':
          return { variant: 'destructive' as const, label: 'حرج' }
        case 'high':
          return { variant: 'destructive' as const, label: 'عالي' }
        case 'medium':
          return { variant: 'secondary' as const, label: 'متوسط' }
        default:
          return { variant: 'outline' as const, label: 'منخفض' }
      }
    }
    
    const config = getPriorityConfig()
    
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  // Loading component
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل بيانات المخزون...</p>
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
          <h1 className="text-3xl font-bold">إدارة المخزون المتقدم</h1>
          <p className="text-muted-foreground mt-1">
            نظام إدارة المخزون متعدد المستودعات مع الخامات والتحليلات المتقدمة
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            تحديث
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            إضافة مخزون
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
                  <p className="text-sm text-muted-foreground">المستودعات</p>
                  <p className="text-2xl font-bold">{analytics.overview.total_warehouses}</p>
                </div>
                <Warehouse className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">إجمالي المنتجات</p>
                  <p className="text-2xl font-bold">{analytics.overview.total_products}</p>
                </div>
                <Package className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">قيمة المخزون</p>
                  <p className="text-2xl font-bold">
                    {analytics.overview.total_value.toLocaleString()} ر.س
                  </p>
                </div>
                <BarChart3 className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">تنبيهات نشطة</p>
                  <p className="text-2xl font-bold text-destructive">
                    {analytics.overview.low_stock_alerts}
                  </p>
                </div>
                <Bell className="w-8 h-8 text-destructive" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="warehouses">المستودعات</TabsTrigger>
          <TabsTrigger value="stock">مخزون المنتجات</TabsTrigger>
          <TabsTrigger value="alerts">التنبيهات</TabsTrigger>
          <TabsTrigger value="transfers">نقل المخزون</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  التنبيهات الأخيرة
                </CardTitle>
                <CardDescription>
                  أحدث تنبيهات المخزون التي تحتاج لتدخل
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-80">
                  <div className="space-y-4">
                    {alerts.slice(0, 5).map(alert => (
                      <div key={alert.id} className="flex items-start justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm">{alert.title}</h4>
                            <PriorityBadge priority={alert.priority} />
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {alert.product.name} - {alert.warehouse.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            الكمية الحالية: {alert.current_quantity} / الحد الأدنى: {alert.threshold_quantity}
                          </p>
                        </div>
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {alerts.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        لا توجد تنبيهات نشطة
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Active Transfers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  عمليات النقل النشطة
                </CardTitle>
                <CardDescription>
                  عمليات نقل المخزون قيد التنفيذ
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-80">
                  <div className="space-y-4">
                    {transfers.slice(0, 5).map(transfer => (
                      <div key={transfer.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="space-y-1">
                          <h4 className="font-semibold text-sm">{transfer.transfer_number}</h4>
                          <p className="text-xs text-muted-foreground">
                            من: {transfer.source_warehouse.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            إلى: {transfer.destination_warehouse.name}
                          </p>
                          <Badge variant="outline">{transfer.status}</Badge>
                        </div>
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {transfers.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        لا توجد عمليات نقل نشطة
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Warehouses Tab */}
        <TabsContent value="warehouses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Warehouse className="w-5 h-5" />
                إدارة المستودعات
              </CardTitle>
              <CardDescription>
                عرض وإدارة جميع المستودعات في الشبكة
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {warehouses.map(warehouse => (
                  <Card key={warehouse.id} className="relative">
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold">{warehouse.name}</h3>
                            <p className="text-sm text-muted-foreground">{warehouse.code}</p>
                          </div>
                          <Badge variant={warehouse.status === 'active' ? 'default' : 'secondary'}>
                            {warehouse.status}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="w-4 h-4" />
                            {warehouse.address}
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Users className="w-4 h-4" />
                            {warehouse.manager.name}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>استغلال السعة</span>
                            <span>{warehouse.capacity.utilization_rate}%</span>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${warehouse.capacity.utilization_rate}%` }}
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">المنتجات</p>
                            <p className="font-semibold">{warehouse.stock_summary.total_products}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">القيمة</p>
                            <p className="font-semibold">
                              {warehouse.stock_summary.total_value.toLocaleString()} ر.س
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            <Eye className="w-4 h-4 mr-1" />
                            عرض
                          </Button>
                          <Button size="sm" variant="outline" className="flex-1">
                            <Map className="w-4 h-4 mr-1" />
                            الموقع
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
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
                    <Package className="w-5 h-5" />
                    مخزون المنتجات
                  </CardTitle>
                  <CardDescription>
                    عرض وإدارة مخزون المنتجات عبر المستودعات
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Scan className="w-4 h-4 mr-2" />
                    مسح باركود
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    تصدير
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
                
                <Select value={selectedWarehouse} onValueChange={setSelectedWarehouse}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="اختر المستودع" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع المستودعات</SelectItem>
                    {warehouses.map(warehouse => (
                      <SelectItem key={warehouse.id} value={warehouse.id.toString()}>
                        {warehouse.name}
                      </SelectItem>
                    ))}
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
                    <SelectItem value="out_of_stock">نفد المخزون</SelectItem>
                    <SelectItem value="overstock">زيادة مخزون</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Stock Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>المنتج</TableHead>
                      <TableHead>المستودع</TableHead>
                      <TableHead>الكمية</TableHead>
                      <TableHead>المتاح</TableHead>
                      <TableHead>المحجوز</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>القيمة</TableHead>
                      <TableHead>آخر تحديث</TableHead>
                      <TableHead>إجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStockItems.slice(0, 20).map(item => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.product.name}</p>
                            <p className="text-sm text-muted-foreground">{item.product.sku}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Warehouse className="w-4 h-4" />
                            {item.warehouse.name}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{item.quantity}</TableCell>
                        <TableCell>{item.available_quantity}</TableCell>
                        <TableCell>{item.reserved_quantity}</TableCell>
                        <TableCell>
                          <StatusBadge status={item.status} quantity={item.quantity} />
                        </TableCell>
                        <TableCell>
                          {item.total_value ? `${item.total_value.toLocaleString()} ر.س` : '-'}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(item.last_updated).toLocaleDateString('ar-SA')}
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
              
              {filteredStockItems.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  لا توجد عناصر مخزون تطابق المرشحات
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                تنبيهات المخزون
              </CardTitle>
              <CardDescription>
                جميع تنبيهات المخزون التي تحتاج لتدخل
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-4">
                  {alerts.map(alert => (
                    <Card key={alert.id} className="relative">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="w-5 h-5 text-destructive" />
                              <h4 className="font-semibold">{alert.title}</h4>
                              <PriorityBadge priority={alert.priority} />
                            </div>
                            <p className="text-sm text-muted-foreground">{alert.message}</p>
                            <div className="flex items-center gap-4 text-sm">
                              <span>المنتج: {alert.product.name}</span>
                              <span>المستودع: {alert.warehouse.name}</span>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <span>الكمية الحالية: {alert.current_quantity}</span>
                              <span>الحد الأدنى: {alert.threshold_quantity}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {!alert.is_read && (
                              <Badge variant="secondary">جديد</Badge>
                            )}
                            <Button size="sm" variant="outline">
                              عرض
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {alerts.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      لا توجد تنبيهات
                    </p>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transfers Tab */}
        <TabsContent value="transfers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5" />
                    نقل المخزون
                  </CardTitle>
                  <CardDescription>
                    إدارة عمليات نقل المخزون بين المستودعات
                  </CardDescription>
                </div>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  طلب نقل جديد
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transfers.map(transfer => (
                  <Card key={transfer.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <h4 className="font-semibold">{transfer.transfer_number}</h4>
                            <Badge variant="outline">{transfer.status}</Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>
                              من: {transfer.source_warehouse.name} ({transfer.source_warehouse.code})
                            </span>
                            <span>→</span>
                            <span>
                              إلى: {transfer.destination_warehouse.name} ({transfer.destination_warehouse.code})
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-sm">
                            <span>عدد العناصر: {transfer.items_count}</span>
                            <span>إجمالي الكمية: {transfer.total_quantity}</span>
                            <span>تاريخ الطلب: {new Date(transfer.requested_date).toLocaleDateString('ar-SA')}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4 mr-2" />
                            عرض
                          </Button>
                          <Button size="sm" variant="outline">
                            <FileText className="w-4 h-4 mr-2" />
                            طباعة
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {transfers.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    لا توجد عمليات نقل نشطة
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

export default InventoryManagement