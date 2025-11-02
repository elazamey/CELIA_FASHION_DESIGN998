/**
 * واجهة إدارة شركات الشحن - Shipping Carrier Management Interface
 * إدارة وإعداد شركات الشحن والتكامل معها
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Truck, 
  Globe, 
  Settings, 
  Link, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  TestTube,
  Save,
  RefreshCw,
  Database,
  Key,
  Server
} from 'lucide-react';

interface ShippingCarrier {
  id: number;
  name: string;
  code: string;
  description?: string;
  logo_url?: string;
  website_url?: string;
  support_phone?: string;
  support_email?: string;
  is_active: boolean;
  is_default: boolean;
  supports_tracking: boolean;
  supports_webhooks: boolean;
  service_types: string[];
  allowed_countries: string[];
  max_weight?: number;
  max_dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  base_price: number;
  price_per_kg: number;
  currency: string;
  api_endpoint?: string;
  tracking_api_url?: string;
  api_key?: string;
  api_secret?: string;
  webhook_url?: string;
  created_at: string;
  updated_at: string;
}

interface CarrierIntegration {
  id: number;
  carrier_id: number;
  integration_type: 'api' | 'webhook' | 'manual';
  api_version?: string;
  base_url?: string;
  api_key?: string;
  api_secret?: string;
  client_id?: string;
  account_number?: string;
  enable_webhooks: boolean;
  webhook_url?: string;
  webhook_secret?: string;
  tracking_endpoint?: string;
  shipping_endpoint?: string;
  auto_sync_tracking: boolean;
  sync_interval_minutes: number;
  max_retries: number;
  is_active: boolean;
  last_sync?: string;
  sync_status: 'pending' | 'success' | 'error';
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
}

const SHIPPING_COUNTRIES = [
  { code: 'SA', name: 'المملكة العربية السعودية' },
  { code: 'AE', name: 'الإمارات العربية المتحدة' },
  { code: 'US', name: 'الولايات المتحدة الأمريكية' },
  { code: 'GB', name: 'المملكة المتحدة' },
  { code: 'DE', name: 'ألمانيا' },
  { code: 'FR', name: 'فرنسا' },
  { code: 'CA', name: 'كندا' },
  { code: 'AU', name: 'أستراليا' },
];

const SERVICE_TYPES = [
  'Express',
  'Standard',
  'Economy',
  'Ground',
  'Air',
  'Sea',
  'Overnight',
  '2-Day'
];

const CURRENCIES = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' }
];

export default function CarrierManagement() {
  const [carriers, setCarriers] = useState<ShippingCarrier[]>([]);
  const [integrations, setIntegrations] = useState<CarrierIntegration[]>([]);
  const [selectedCarrier, setSelectedCarrier] = useState<ShippingCarrier | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isIntegrationDialogOpen, setIsIntegrationDialogOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<ShippingCarrier>>({
    name: '',
    code: '',
    description: '',
    is_active: true,
    is_default: false,
    supports_tracking: true,
    supports_webhooks: false,
    service_types: [],
    allowed_countries: [],
    base_price: 0,
    price_per_kg: 0,
    currency: 'USD'
  });
  const [integrationData, setIntegrationData] = useState<Partial<CarrierIntegration>>({
    integration_type: 'api',
    enable_webhooks: false,
    auto_sync_tracking: false,
    sync_interval_minutes: 30,
    max_retries: 3,
    is_active: true
  });

  // Load data on component mount
  useEffect(() => {
    loadCarriers();
    loadIntegrations();
  }, []);

  const loadCarriers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/shipping/carriers');
      if (response.ok) {
        const data = await response.json();
        setCarriers(data);
      } else {
        // Mock data for demonstration
        setCarriers([
          {
            id: 1,
            name: 'DHL Express',
            code: 'DHL',
            description: 'شركة DHL العالمية للشحن السريع',
            logo_url: '/logos/dhl.png',
            website_url: 'https://www.dhl.com',
            support_phone: '+966112345678',
            support_email: 'support@dhl.com',
            is_active: true,
            is_default: true,
            supports_tracking: true,
            supports_webhooks: true,
            service_types: ['Express', 'Overnight', '2-Day'],
            allowed_countries: ['SA', 'AE', 'US', 'GB', 'DE'],
            max_weight: 70,
            max_dimensions: { length: 120, width: 80, height: 80 },
            base_price: 50,
            price_per_kg: 15,
            currency: 'USD',
            api_endpoint: 'https://api.dhl.com',
            tracking_api_url: 'https://api.dhl.com/track/shipments',
            api_key: 'dhl_api_key',
            api_secret: 'dhl_secret',
            webhook_url: 'https://api.celia.com/webhooks/dhl',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z'
          },
          {
            id: 2,
            name: 'Aramex',
            code: 'ARAMEX',
            description: 'شركة أرامكس الإقليمية',
            logo_url: '/logos/aramex.png',
            website_url: 'https://www.aramex.com',
            support_phone: '+97144234567',
            support_email: 'support@aramex.com',
            is_active: true,
            is_default: false,
            supports_tracking: true,
            supports_webhooks: false,
            service_types: ['Express', 'Standard', 'Economy'],
            allowed_countries: ['SA', 'AE', 'US', 'GB'],
            max_weight: 30,
            max_dimensions: { length: 100, width: 70, height: 70 },
            base_price: 35,
            price_per_kg: 10,
            currency: 'USD',
            api_endpoint: 'https://api.aramex.com',
            tracking_api_url: 'https://api.aramex.com/track',
            api_key: 'aramex_api_key',
            webhook_url: 'https://api.celia.com/webhooks/aramex',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z'
          },
          {
            id: 3,
            name: 'UPS',
            code: 'UPS',
            description: 'United Parcel Service',
            logo_url: '/logos/ups.png',
            website_url: 'https://www.ups.com',
            support_phone: '+18007425877',
            support_email: 'support@ups.com',
            is_active: false,
            is_default: false,
            supports_tracking: true,
            supports_webhooks: true,
            service_types: ['Express', 'Standard', 'Ground'],
            allowed_countries: ['US', 'GB', 'CA', 'AU'],
            max_weight: 70,
            max_dimensions: { length: 165, width: 108, height: 108 },
            base_price: 25,
            price_per_kg: 8,
            currency: 'USD',
            api_endpoint: 'https://onlinetools.ups.com',
            tracking_api_url: 'https://onlinetools.ups.com/track/v1',
            api_key: 'ups_api_key',
            api_secret: 'ups_secret',
            webhook_url: 'https://api.celia.com/webhooks/ups',
            created_at: '2025-01-01T00:00:00Z',
            updated_at: '2025-01-01T00:00:00Z'
          }
        ]);
      }
    } catch (error) {
      console.error('Error loading carriers:', error);
      setError('فشل في تحميل بيانات شركات الشحن');
    } finally {
      setIsLoading(false);
    }
  };

  const loadIntegrations = async () => {
    try {
      // Mock integrations data
      setIntegrations([
        {
          id: 1,
          carrier_id: 1,
          integration_type: 'api',
          api_version: 'v1',
          base_url: 'https://api.dhl.com',
          api_key: 'dhl_api_key',
          api_secret: 'dhl_secret',
          client_id: 'dhl_client',
          account_number: 'DHL123456',
          enable_webhooks: true,
          webhook_url: 'https://api.celia.com/webhooks/dhl',
          webhook_secret: 'webhook_secret',
          tracking_endpoint: '/track/shipments',
          shipping_endpoint: '/shipments',
          auto_sync_tracking: true,
          sync_interval_minutes: 30,
          max_retries: 3,
          is_active: true,
          last_sync: '2025-11-01T10:30:00Z',
          sync_status: 'success',
          total_requests: 150,
          successful_requests: 145,
          failed_requests: 5
        },
        {
          id: 2,
          carrier_id: 2,
          integration_type: 'api',
          api_version: 'v2',
          base_url: 'https://api.aramex.com',
          api_key: 'aramex_api_key',
          client_id: 'aramex_client',
          account_number: 'ARX789012',
          enable_webhooks: false,
          auto_sync_tracking: false,
          sync_interval_minutes: 60,
          max_retries: 3,
          is_active: true,
          last_sync: '2025-11-01T09:15:00Z',
          sync_status: 'success',
          total_requests: 89,
          successful_requests: 87,
          failed_requests: 2
        }
      ]);
    } catch (error) {
      console.error('Error loading integrations:', error);
    }
  };

  const handleSaveCarrier = async () => {
    try {
      if (formData.id) {
        // Update existing carrier
        const response = await fetch(`/api/shipping/carriers/${formData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const updatedCarrier = await response.json();
          setCarriers(carriers.map(c => c.id === updatedCarrier.id ? updatedCarrier : c));
        }
      } else {
        // Create new carrier
        const response = await fetch('/api/shipping/carriers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        
        if (response.ok) {
          const newCarrier = await response.json();
          setCarriers([...carriers, newCarrier]);
        }
      }
      
      setIsAddDialogOpen(false);
      setIsEditDialogOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving carrier:', error);
      setError('فشل في حفظ بيانات شركة الشحن');
    }
  };

  const handleDeleteCarrier = async (carrierId: number) => {
    if (!confirm('هل أنت متأكد من حذف شركة الشحن هذه؟')) return;

    try {
      const response = await fetch(`/api/shipping/carriers/${carrierId}`, {
        method: 'DELETE'
      });
      
      if (response.ok) {
        setCarriers(carriers.filter(c => c.id !== carrierId));
      }
    } catch (error) {
      console.error('Error deleting carrier:', error);
      setError('فشل في حذف شركة الشحن');
    }
  };

  const handleTestIntegration = async (carrierId: number) => {
    try {
      const response = await fetch(`/api/shipping/integrations/${carrierId}/test`, {
        method: 'POST'
      });
      
      if (response.ok) {
        const result = await response.json();
        alert(result.success ? 'تم اختبار التكامل بنجاح' : 'فشل اختبار التكامل');
        loadIntegrations(); // Refresh integration data
      }
    } catch (error) {
      console.error('Error testing integration:', error);
      setError('فشل في اختبار التكامل');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      is_active: true,
      is_default: false,
      supports_tracking: true,
      supports_webhooks: false,
      service_types: [],
      allowed_countries: [],
      base_price: 0,
      price_per_kg: 0,
      currency: 'USD'
    });
  };

  const openEditDialog = (carrier: ShippingCarrier) => {
    setFormData(carrier);
    setIsEditDialogOpen(true);
  };

  const openIntegrationDialog = (carrier: ShippingCarrier) => {
    setSelectedCarrier(carrier);
    // Find existing integration
    const existingIntegration = integrations.find(i => i.carrier_id === carrier.id);
    setIntegrationData(existingIntegration || {
      ...integrationData,
      carrier_id: carrier.id
    });
    setIsIntegrationDialogOpen(true);
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Truck className="h-8 w-8 text-blue-600" />
            إدارة شركات الشحن
          </h1>
          <p className="text-gray-600 mt-2">
            إدارة وإعداد شركات الشحن والتكامل معها
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadCarriers} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setIsAddDialogOpen(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                إضافة شركة شحن
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <Tabs defaultValue="carriers" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="carriers">شركات الشحن</TabsTrigger>
          <TabsTrigger value="integrations">التكاملات</TabsTrigger>
        </TabsList>

        <TabsContent value="carriers" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>شركات الشحن المسجلة</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الشركة</TableHead>
                    <TableHead>الرمز</TableHead>
                    <TableHead>الخدمات</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الدول</TableHead>
                    <TableHead>السعر الأساسي</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {carriers.map((carrier) => (
                    <TableRow key={carrier.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {carrier.logo_url && (
                            <img 
                              src={carrier.logo_url} 
                              alt={carrier.name}
                              className="w-8 h-8 object-contain"
                            />
                          )}
                          <div>
                            <div className="font-medium">{carrier.name}</div>
                            <div className="text-sm text-gray-500">{carrier.description}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                          {carrier.code}
                        </code>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {carrier.service_types.slice(0, 2).map((service, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                          {carrier.service_types.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{carrier.service_types.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            {carrier.is_active ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="text-sm">
                              {carrier.is_active ? 'نشط' : 'غير نشط'}
                            </span>
                          </div>
                          {carrier.is_default && (
                            <Badge className="text-xs w-fit">
                              افتراضي
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {carrier.allowed_countries.slice(0, 3).map((country, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {country}
                            </Badge>
                          ))}
                          {carrier.allowed_countries.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{carrier.allowed_countries.length - 3}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{carrier.currency} {carrier.base_price.toFixed(2)}</div>
                          <div className="text-gray-500">
                            {carrier.price_per_kg.toFixed(2)}/كجم
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditDialog(carrier)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openIntegrationDialog(carrier)}
                          >
                            <Link className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteCarrier(carrier.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>تكاملات API</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>شركة الشحن</TableHead>
                    <TableHead>نوع التكامل</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>آخر مزامنة</TableHead>
                    <TableHead>الإحصائيات</TableHead>
                    <TableHead>الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {integrations.map((integration) => {
                    const carrier = carriers.find(c => c.id === integration.carrier_id);
                    const successRate = integration.total_requests > 0 
                      ? (integration.successful_requests / integration.total_requests * 100).toFixed(1)
                      : '0';
                    
                    return (
                      <TableRow key={integration.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {carrier?.logo_url && (
                              <img 
                                src={carrier.logo_url} 
                                alt={carrier.name}
                                className="w-6 h-6 object-contain"
                              />
                            )}
                            <span className="font-medium">{carrier?.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {integration.integration_type.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {integration.is_active ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="text-sm">
                              {integration.sync_status === 'success' && (
                                <Badge className="bg-green-100 text-green-800 text-xs">
                                  متصل
                                </Badge>
                              )}
                              {integration.sync_status === 'error' && (
                                <Badge className="bg-red-100 text-red-800 text-xs">
                                  خطأ
                                </Badge>
                              )}
                              {integration.sync_status === 'pending' && (
                                <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                                  قيد الانتظار
                                </Badge>
                              )}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {integration.last_sync 
                              ? new Date(integration.last_sync).toLocaleString('ar-SA')
                              : 'لم يتم المزامنة'
                            }
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>معدل النجاح: {successRate}%</div>
                            <div className="text-gray-500">
                              {integration.successful_requests}/{integration.total_requests}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleTestIntegration(integration.carrier_id)}
                            >
                              <TestTube className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const carrier = carriers.find(c => c.id === integration.carrier_id);
                                if (carrier) openIntegrationDialog(carrier);
                              }}
                            >
                              <Settings className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Carrier Dialog */}
      <Dialog open={isAddDialogOpen || isEditDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setIsAddDialogOpen(false);
          setIsEditDialogOpen(false);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isAddDialogOpen ? 'إضافة شركة شحن جديدة' : 'تعديل شركة الشحن'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Globe className="h-5 w-5" />
                المعلومات الأساسية
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">اسم الشركة</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="DHL Express"
                  />
                </div>
                <div>
                  <Label htmlFor="code">رمز الشركة</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                    placeholder="DHL"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">الوصف</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="وصف شركة الشحن..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="website">الموقع الإلكتروني</Label>
                  <Input
                    id="website"
                    value={formData.website_url}
                    onChange={(e) => setFormData({...formData, website_url: e.target.value})}
                    placeholder="https://www.example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="support_phone">رقم الدعم</Label>
                  <Input
                    id="support_phone"
                    value={formData.support_phone}
                    onChange={(e) => setFormData({...formData, support_phone: e.target.value})}
                    placeholder="+966112345678"
                  />
                </div>
              </div>
            </div>

            {/* Settings */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Settings className="h-5 w-5" />
                الإعدادات
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="is_active">نشط</Label>
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="is_default">افتراضي</Label>
                  <Switch
                    id="is_default"
                    checked={formData.is_default}
                    onCheckedChange={(checked) => setFormData({...formData, is_default: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="supports_tracking">يدعم التتبع</Label>
                  <Switch
                    id="supports_tracking"
                    checked={formData.supports_tracking}
                    onCheckedChange={(checked) => setFormData({...formData, supports_tracking: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="supports_webhooks">يدعم Webhooks</Label>
                  <Switch
                    id="supports_webhooks"
                    checked={formData.supports_webhooks}
                    onCheckedChange={(checked) => setFormData({...formData, supports_webhooks: checked})}
                  />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Database className="h-5 w-5" />
                التسعير
              </h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="base_price">السعر الأساسي</Label>
                  <Input
                    id="base_price"
                    type="number"
                    step="0.01"
                    value={formData.base_price}
                    onChange={(e) => setFormData({...formData, base_price: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <Label htmlFor="price_per_kg">السعر للكيلو</Label>
                  <Input
                    id="price_per_kg"
                    type="number"
                    step="0.01"
                    value={formData.price_per_kg}
                    onChange={(e) => setFormData({...formData, price_per_kg: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div>
                  <Label htmlFor="currency">العملة</Label>
                  <Select 
                    value={formData.currency} 
                    onValueChange={(value) => setFormData({...formData, currency: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* API Configuration */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Key className="h-5 w-5" />
                إعدادات API
              </h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="api_endpoint">رابط API</Label>
                  <Input
                    id="api_endpoint"
                    value={formData.api_endpoint}
                    onChange={(e) => setFormData({...formData, api_endpoint: e.target.value})}
                    placeholder="https://api.example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="tracking_api_url">رابط تتبع API</Label>
                  <Input
                    id="tracking_api_url"
                    value={formData.tracking_api_url}
                    onChange={(e) => setFormData({...formData, tracking_api_url: e.target.value})}
                    placeholder="https://api.example.com/track"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="api_key">مفتاح API</Label>
                    <Input
                      id="api_key"
                      type="password"
                      value={formData.api_key}
                      onChange={(e) => setFormData({...formData, api_key: e.target.value})}
                      placeholder="API Key"
                    />
                  </div>
                  <div>
                    <Label htmlFor="api_secret">سر API</Label>
                    <Input
                      id="api_secret"
                      type="password"
                      value={formData.api_secret}
                      onChange={(e) => setFormData({...formData, api_secret: e.target.value})}
                      placeholder="API Secret"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="webhook_url">رابط Webhook</Label>
                  <Input
                    id="webhook_url"
                    value={formData.webhook_url}
                    onChange={(e) => setFormData({...formData, webhook_url: e.target.value})}
                    placeholder="https://yourapp.com/webhooks/carrier"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsAddDialogOpen(false);
                  setIsEditDialogOpen(false);
                  resetForm();
                }}
              >
                إلغاء
              </Button>
              <Button onClick={handleSaveCarrier}>
                <Save className="h-4 w-4 mr-2" />
                حفظ
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}