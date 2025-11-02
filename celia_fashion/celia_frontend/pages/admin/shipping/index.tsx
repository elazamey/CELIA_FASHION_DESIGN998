/**
 * صفحة إدارة الشحن - Shipping Management Admin Page
 * واجهة إدارية شاملة لإدارة الشحن والتتبع
 */

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Truck, 
  Package, 
  MapPin, 
  BarChart3, 
  Settings, 
  Calculator, 
  Search,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react';

// Import components
import { ShippingCalculator, ShipmentTracker, CarrierManagement } from '@/components/Shipping';

export default function AdminShippingPage() {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for overview dashboard
  const shippingStats = {
    totalShipments: 1250,
    activeShipments: 45,
    deliveredToday: 23,
    pendingShipments: 12,
    totalRevenue: 125000,
    averageDeliveryTime: 3.2,
    successRate: 94.5,
    topCarriers: [
      { name: 'DHL Express', shipments: 450, percentage: 36 },
      { name: 'Aramex', shipments: 380, percentage: 30.4 },
      { name: 'UPS', shipments: 280, percentage: 22.4 },
      { name: 'FedEx', shipments: 140, percentage: 11.2 }
    ]
  };

  const recentShipments = [
    {
      id: 'SH001',
      trackingNumber: 'DHL123456789',
      customerName: 'أحمد محمد العلي',
      destination: 'دبي، الإمارات',
      status: 'in_transit',
      carrier: 'DHL Express',
      estimatedDelivery: '2025-11-03',
      value: 299.99
    },
    {
      id: 'SH002',
      trackingNumber: 'ARX987654321',
      customerName: 'فاطمة أحمد النعيمي',
      destination: 'الكويت، الكويت',
      status: 'delivered',
      carrier: 'Aramex',
      estimatedDelivery: '2025-11-01',
      value: 150.00
    },
    {
      id: 'SH003',
      trackingNumber: 'UPS456789123',
      customerName: 'سارة محمد القحطاني',
      destination: 'أبوظبي، الإمارات',
      status: 'out_for_delivery',
      carrier: 'UPS',
      estimatedDelivery: '2025-11-02',
      value: 450.00
    }
  ];

  const getStatusInfo = (status: string) => {
    const statusMap = {
      'created': { label: 'تم الإنشاء', color: 'bg-gray-500', icon: Package },
      'picked_up': { label: 'تم الاستلام', color: 'bg-blue-500', icon: Package },
      'in_transit': { label: 'في النقل', color: 'bg-yellow-500', icon: Truck },
      'out_for_delivery': { label: 'في طريق التوصيل', color: 'bg-purple-500', icon: Truck },
      'delivered': { label: 'تم التوصيل', color: 'bg-green-500', icon: CheckCircle },
      'failed': { label: 'فشل التوصيل', color: 'bg-red-500', icon: AlertCircle }
    };
    return statusMap[status as keyof typeof statusMap] || { label: status, color: 'bg-gray-500', icon: Clock };
  };

  const formatCurrency = (amount: number) => {
    return `ر.س ${amount.toFixed(2)}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-SA');
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Truck className="h-8 w-8 text-blue-600" />
            إدارة الشحن والتوصيل
          </h1>
          <p className="text-gray-600 mt-2">
            إدارة شاملة للشحنات والتوصيل والشركات الشريكة
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            التقارير
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            الإعدادات
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="calculator">حاسبة الشحن</TabsTrigger>
          <TabsTrigger value="tracking">تتبع الشحنات</TabsTrigger>
          <TabsTrigger value="carriers">شركات الشحن</TabsTrigger>
          <TabsTrigger value="analytics">التحليلات</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">إجمالي الشحنات</p>
                    <p className="text-2xl font-bold">{shippingStats.totalShipments.toLocaleString()}</p>
                  </div>
                  <Package className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">الشحنات النشطة</p>
                    <p className="text-2xl font-bold text-orange-600">{shippingStats.activeShipments}</p>
                  </div>
                  <Truck className="h-8 w-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">تم التوصيل اليوم</p>
                    <p className="text-2xl font-bold text-green-600">{shippingStats.deliveredToday}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">معدل النجاح</p>
                    <p className="text-2xl font-bold text-blue-600">{shippingStats.successRate}%</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Shipments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  الشحنات الأخيرة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentShipments.map((shipment) => {
                    const statusInfo = getStatusInfo(shipment.status);
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <div key={shipment.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-full ${statusInfo.color} text-white`}>
                            <StatusIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium">{shipment.customerName}</p>
                            <p className="text-sm text-gray-600">{shipment.trackingNumber}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <MapPin className="h-3 w-3" />
                              <span>{shipment.destination}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <Badge className={`${statusInfo.color} text-white mb-2`}>
                            {statusInfo.label}
                          </Badge>
                          <p className="text-sm text-gray-600">{shipment.carrier}</p>
                          <p className="text-sm font-semibold">{formatCurrency(shipment.value)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Top Carriers */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  أفضل شركات الشحن
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shippingStats.topCarriers.map((carrier, index) => (
                    <div key={carrier.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600">
                          {index + 1}
                        </div>
                        <span className="font-medium">{carrier.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${carrier.percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium">{carrier.percentage}%</span>
                        </div>
                        <span className="text-sm text-gray-500 w-16 text-right">
                          {carrier.shipments} شحنة
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>الإجراءات السريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Button 
                  className="h-20 flex-col gap-2"
                  onClick={() => setActiveTab('calculator')}
                >
                  <Calculator className="h-6 w-6" />
                  <span>حاسبة الشحن</span>
                </Button>
                <Button 
                  className="h-20 flex-col gap-2"
                  onClick={() => setActiveTab('tracking')}
                >
                  <Search className="h-6 w-6" />
                  <span>تتبع الشحنات</span>
                </Button>
                <Button 
                  className="h-20 flex-col gap-2"
                  onClick={() => setActiveTab('carriers')}
                >
                  <Truck className="h-6 w-6" />
                  <span>إدارة الشركات</span>
                </Button>
                <Button className="h-20 flex-col gap-2">
                  <BarChart3 className="h-6 w-6" />
                  <span>التقارير</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator">
          <ShippingCalculator />
        </TabsContent>

        <TabsContent value="tracking">
          <ShipmentTracker />
        </TabsContent>

        <TabsContent value="carriers">
          <CarrierManagement />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تحليلات الشحن المتقدمة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-gray-500">
                <BarChart3 className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold mb-2">قريباً</h3>
                <p>سيتم إضافة تحليلات متقدمة للشحن قريباً</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}