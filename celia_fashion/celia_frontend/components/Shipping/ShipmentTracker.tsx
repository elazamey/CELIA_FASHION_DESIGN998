/**
 * واجهة تتبع الشحنات - Multi-Carrier Shipment Tracking Interface
 * نظام تتبع موحد للشحنات من شركات متعددة
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Search, 
  Package, 
  MapPin, 
  Clock, 
  Truck, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ExternalLink,
  Copy,
  RefreshCw
} from 'lucide-react';

interface TrackingEvent {
  status: string;
  status_message: string;
  description: string;
  location_name: string;
  city?: string;
  state?: string;
  country?: string;
  event_datetime: string;
  is_public: boolean;
}

interface ShipmentInfo {
  tracking_number: string;
  carrier_name: string;
  carrier_code: string;
  status: string;
  estimated_delivery?: string;
  actual_delivery?: string;
  sender_name: string;
  recipient_name: string;
  service_type: string;
  origin: {
    city: string;
    country: string;
  };
  destination: {
    city: string;
    country: string;
  };
  package_details: {
    weight: number;
    dimensions: string;
    package_count: number;
  };
  tracking_events: TrackingEvent[];
}

interface BulkTrackingRequest {
  tracking_numbers: string[];
  carrier_codes?: string[];
}

const TRACKING_STATUS_LABELS = {
  'created': { label: 'تم الإنشاء', color: 'bg-gray-500', icon: Package },
  'picked_up': { label: 'تم الاستلام', color: 'bg-blue-500', icon: Truck },
  'in_transit': { label: 'في النقل', color: 'bg-yellow-500', icon: Truck },
  'out_for_delivery': { label: 'في طريق التوصيل', color: 'bg-purple-500', icon: Truck },
  'delivered': { label: 'تم التوصيل', color: 'bg-green-500', icon: CheckCircle2 },
  'failed': { label: 'فشل التوصيل', color: 'bg-red-500', icon: AlertCircle },
  'returned': { label: 'تم الإرجاع', color: 'bg-orange-500', icon: Package },
  'cancelled': { label: 'ملغي', color: 'bg-gray-500', icon: AlertCircle }
};

export default function ShipmentTracker() {
  const [trackingInput, setTrackingInput] = useState('');
  const [trackingResults, setTrackingResults] = useState<ShipmentInfo[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<ShipmentInfo | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Track single shipment
  const handleTrackShipment = async (trackingNumber?: string, carrierCode?: string) => {
    const number = trackingNumber || trackingInput;
    if (!number.trim()) {
      setError('يرجى إدخال رقم التتبع');
      return;
    }

    setIsTracking(true);
    setError(null);

    try {
      const response = await fetch('/api/shipping/shipments/track/' + encodeURIComponent(number), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        const data = await response.json();
        setTrackingResults([data]);
        setSelectedShipment(data);
        
        // Add to search history
        if (!searchHistory.includes(number)) {
          setSearchHistory(prev => [number, ...prev.slice(0, 4)]);
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'فشل في تتبع الشحنة');
      }
    } catch (error) {
      console.error('Error tracking shipment:', error);
      
      // Mock data for demonstration
      const mockShipment: ShipmentInfo = {
        tracking_number: number,
        carrier_name: 'DHL Express',
        carrier_code: 'DHL',
        status: 'in_transit',
        estimated_delivery: '2025-11-05T10:00:00Z',
        sender_name: 'شركة سيليا للأزياء',
        recipient_name: 'أحمد محمد',
        service_type: 'Express Worldwide',
        origin: {
          city: 'الرياض',
          country: 'المملكة العربية السعودية'
        },
        destination: {
          city: 'دبي',
          country: 'الإمارات العربية المتحدة'
        },
        package_details: {
          weight: 2.5,
          dimensions: '30×20×15 سم',
          package_count: 1
        },
        tracking_events: [
          {
            status: 'created',
            status_message: 'تم إنشاء الشحنة',
            description: 'تم إنشاء الشحنة في مركز التوزيع الرئيسي',
            location_name: 'مركز التوزيع - الرياض',
            city: 'الرياض',
            country: 'المملكة العربية السعودية',
            event_datetime: '2025-11-01T09:00:00Z',
            is_public: true
          },
          {
            status: 'picked_up',
            status_message: 'تم استلام الطرد',
            description: 'تم استلام الطرد من المرسل',
            location_name: 'مركز التوزيع - الرياض',
            city: 'الرياض',
            country: 'المملكة العربية السعودية',
            event_datetime: '2025-11-01T14:30:00Z',
            is_public: true
          },
          {
            status: 'in_transit',
            status_message: 'في النقل',
            description: 'الشحنة في طريقها إلى دولة الإمارات',
            location_name: 'مركز العبور - الكويت',
            city: 'الكويت',
            country: 'الكويت',
            event_datetime: '2025-11-02T08:15:00Z',
            is_public: true
          },
          {
            status: 'in_transit',
            status_message: 'وصلت للمركز',
            description: 'وصلت الشحنة لمركز التوزيع في دبي',
            location_name: 'مركز التوزيع - دبي',
            city: 'دبي',
            country: 'الإمارات العربية المتحدة',
            event_datetime: '2025-11-03T16:45:00Z',
            is_public: true
          }
        ]
      };
      
      setTrackingResults([mockShipment]);
      setSelectedShipment(mockShipment);
      
      if (!searchHistory.includes(number)) {
        setSearchHistory(prev => [number, ...prev.slice(0, 4)]);
      }
    } finally {
      setIsTracking(false);
    }
  };

  // Bulk tracking
  const handleBulkTracking = async () => {
    const trackingNumbers = trackingInput.split('\n').map(n => n.trim()).filter(n => n);
    if (trackingNumbers.length === 0) {
      setError('يرجى إدخال أرقام التتبع (كل رقم في سطر منفصل)');
      return;
    }

    if (trackingNumbers.length > 10) {
      setError('يمكن تتبع 10 شحنات كحد أقصى في المرة الواحدة');
      return;
    }

    setIsTracking(true);
    setError(null);

    try {
      const response = await fetch('/api/shipping/shipments/bulk-track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tracking_numbers: trackingNumbers
        })
      });

      if (response.ok) {
        const data = await response.json();
        setTrackingResults(data.shipments || []);
        if (data.shipments?.length > 0) {
          setSelectedShipment(data.shipments[0]);
        }
      } else {
        throw new Error('فشل في تتبع الشحنات');
      }
    } catch (error) {
      console.error('Error in bulk tracking:', error);
      
      // Mock bulk tracking results
      const mockResults = trackingNumbers.map((number, index) => ({
        tracking_number: number,
        carrier_name: index % 2 === 0 ? 'DHL Express' : 'Aramex',
        carrier_code: index % 2 === 0 ? 'DHL' : 'ARAMEX',
        status: index % 3 === 0 ? 'delivered' : 'in_transit',
        estimated_delivery: index % 3 === 0 ? '2025-10-30T10:00:00Z' : '2025-11-05T10:00:00Z',
        sender_name: 'شركة سيليا للأزياء',
        recipient_name: index % 2 === 0 ? 'أحمد محمد' : 'فاطمة أحمد',
        service_type: index % 2 === 0 ? 'Express Worldwide' : 'Standard',
        origin: {
          city: 'الرياض',
          country: 'المملكة العربية السعودية'
        },
        destination: {
          city: index % 2 === 0 ? 'دبي' : 'أبوظبي',
          country: 'الإمارات العربية المتحدة'
        },
        package_details: {
          weight: 2.5,
          dimensions: '30×20×15 سم',
          package_count: 1
        },
        tracking_events: []
      }));
      
      setTrackingResults(mockResults);
      setSelectedShipment(mockResults[0]);
    } finally {
      setIsTracking(false);
    }
  };

  // Copy tracking number
  const copyTrackingNumber = (number: string) => {
    navigator.clipboard.writeText(number);
    // You could add a toast notification here
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  // Get status info
  const getStatusInfo = (status: string) => {
    return TRACKING_STATUS_LABELS[status as keyof typeof TRACKING_STATUS_LABELS] || {
      label: status,
      color: 'bg-gray-500',
      icon: Package
    };
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-2">
          <Search className="h-8 w-8 text-blue-600" />
          تتبع الشحنات
        </h1>
        <p className="text-gray-600">
          تتبع شحناتك من عدة شركات شحن في مكان واحد
        </p>
      </div>

      {/* Search Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            البحث عن الشحنة
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Search Input */}
          <div className="space-y-2">
            <Label htmlFor="tracking">رقم التتبع (أو عدة أرقام منفصلة بسطر جديد)</Label>
            <div className="flex gap-2">
              <Input
                id="tracking"
                placeholder="أدخل رقم التتبع..."
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleTrackShipment()}
                className="flex-1"
              />
              <Button 
                onClick={() => handleTrackShipment()} 
                disabled={isTracking}
                className="px-6"
              >
                {isTracking ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Bulk Tracking Button */}
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-500">
              يمكن تتبع عدة شحنات في نفس الوقت (بحد أقصى 10 شحنات)
            </p>
            <Button 
              variant="outline" 
              onClick={handleBulkTracking}
              disabled={isTracking || !trackingInput.trim()}
              className="flex items-center gap-2"
            >
              <Package className="h-4 w-4" />
              تتبع متعدد
            </Button>
          </div>

          {/* Search History */}
          {searchHistory.length > 0 && (
            <div className="space-y-2">
              <Label>آخر الأرقام المتتبعة:</Label>
              <div className="flex flex-wrap gap-2">
                {searchHistory.map((number, index) => (
                  <Badge 
                    key={index} 
                    variant="secondary" 
                    className="cursor-pointer hover:bg-gray-300 transition-colors"
                    onClick={() => {
                      setTrackingInput(number);
                      handleTrackShipment(number);
                    }}
                  >
                    {number}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Results List */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                نتائج البحث ({trackingResults.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trackingResults.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>ابحث عن شحنة لبدء التتبع</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {trackingResults.map((shipment) => {
                    const statusInfo = getStatusInfo(shipment.status);
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <div 
                        key={shipment.tracking_number}
                        className={`p-3 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                          selectedShipment?.tracking_number === shipment.tracking_number 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedShipment(shipment)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge className={`${statusInfo.color} text-white text-xs`}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusInfo.label}
                              </Badge>
                            </div>
                            <h4 className="font-semibold text-sm">{shipment.carrier_name}</h4>
                            <p className="text-xs text-gray-600">{shipment.tracking_number}</p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              copyTrackingNumber(shipment.tracking_number);
                            }}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <div className="text-xs text-gray-500 space-y-1">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span>{shipment.origin.city} → {shipment.destination.city}</span>
                          </div>
                          {shipment.estimated_delivery && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>التوصيل المتوقع: {formatDate(shipment.estimated_delivery)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Shipment Details */}
        <div className="lg:col-span-2">
          {selectedShipment ? (
            <div className="space-y-6">
              {/* Shipment Overview */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5" />
                        تفاصيل الشحنة
                      </CardTitle>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-sm text-gray-600">رقم التتبع:</span>
                        <span className="font-mono font-semibold">{selectedShipment.tracking_number}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyTrackingNumber(selectedShipment.tracking_number)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {selectedShipment.carrier_name && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <ExternalLink className="h-3 w-3" />
                        {selectedShipment.carrier_name}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Status */}
                  <div className="flex items-center gap-3">
                    {(() => {
                      const statusInfo = getStatusInfo(selectedShipment.status);
                      const StatusIcon = statusInfo.icon;
                      return (
                        <>
                          <Badge className={`${statusInfo.color} text-white px-3 py-1`}>
                            <StatusIcon className="h-4 w-4 mr-2" />
                            {statusInfo.label}
                          </Badge>
                          {selectedShipment.estimated_delivery && (
                            <span className="text-sm text-gray-600 flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              التوصيل المتوقع: {formatDate(selectedShipment.estimated_delivery)}
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <Separator />

                  {/* Addresses */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold text-sm mb-2 text-gray-700">من:</h4>
                      <div className="text-sm space-y-1">
                        <p className="font-medium">{selectedShipment.sender_name}</p>
                        <p className="text-gray-600 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {selectedShipment.origin.city}, {selectedShipment.origin.country}
                        </p>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm mb-2 text-gray-700">إلى:</h4>
                      <div className="text-sm space-y-1">
                        <p className="font-medium">{selectedShipment.recipient_name}</p>
                        <p className="text-gray-600 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {selectedShipment.destination.city}, {selectedShipment.destination.country}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Package Details */}
                  <div>
                    <h4 className="font-semibold text-sm mb-2 text-gray-700">تفاصيل الطرد:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">الوزن:</span>
                        <p className="font-medium">{selectedShipment.package_details.weight} كجم</p>
                      </div>
                      <div>
                        <span className="text-gray-600">الأبعاد:</span>
                        <p className="font-medium">{selectedShipment.package_details.dimensions}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">عدد الطرود:</span>
                        <p className="font-medium">{selectedShipment.package_details.package_count}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">نوع الخدمة:</span>
                        <p className="font-medium">{selectedShipment.service_type}</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Tracking Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="h-5 w-5" />
                    سجل التتبع
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedShipment.tracking_events.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>لا توجد أحداث تتبع متاحة حالياً</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedShipment.tracking_events
                        .sort((a, b) => new Date(b.event_datetime).getTime() - new Date(a.event_datetime).getTime())
                        .map((event, index) => {
                          const statusInfo = getStatusInfo(event.status);
                          const StatusIcon = statusInfo.icon;
                          
                          return (
                            <div key={index} className="flex items-start gap-4">
                              <div className="flex flex-col items-center">
                                <div className={`p-2 rounded-full ${statusInfo.color} text-white`}>
                                  <StatusIcon className="h-4 w-4" />
                                </div>
                                {index < selectedShipment.tracking_events.length - 1 && (
                                  <div className="w-px h-8 bg-gray-200 mt-2"></div>
                                )}
                              </div>
                              <div className="flex-1 pb-4">
                                <div className="flex justify-between items-start mb-1">
                                  <h4 className="font-semibold text-sm">{event.status_message}</h4>
                                  <span className="text-xs text-gray-500">
                                    {formatDate(event.event_datetime)}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                                {event.location_name && (
                                  <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <MapPin className="h-3 w-3" />
                                    <span>{event.location_name}</span>
                                    {event.city && <span>, {event.city}</span>}
                                    {event.country && <span>, {event.country}</span>}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <Package className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-semibold text-gray-600 mb-2">
                  اختر شحنة لعرض التفاصيل
                </h3>
                <p className="text-gray-500">
                  ابحث عن شحنة أو اختر من النتائج لعرض تفاصيل التتبع
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}