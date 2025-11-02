/**
 * حاسبة تكاليف الشحن الدولي - International Shipping Calculator
 * واجهة تفاعلية لحساب تكاليف الشحن مع دعم متعدد الشركات والعملات
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calculator, 
  Truck, 
  Clock, 
  Globe, 
  DollarSign, 
  Package, 
  MapPin, 
  Info,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

interface Address {
  country: string;
  city: string;
  postalCode: string;
  state?: string;
}

interface PackageDetails {
  weight: number;
  length: number;
  width: number;
  height: number;
  packageCount: number;
  declaredValue: number;
}

interface ShippingRate {
  carrier_id: number;
  carrier_name: string;
  carrier_logo?: string;
  service_type: string;
  estimated_days: string;
  base_price: number;
  price_per_kg: number;
  total_cost: number;
  currency: string;
  features: string[];
  tracking_available: boolean;
  insurance_included: boolean;
}

interface CustomsCalculation {
  duty_rate: number;
  vat_rate: number;
  total_taxes: number;
  customs_duty: number;
  vat_amount: number;
  service_fees: number;
  total_with_customs: number;
  hs_code?: string;
  restrictions?: string[];
}

const SHIPPING_COUNTRIES = [
  { code: 'SA', name: 'المملكة العربية السعودية', flag: '🇸🇦' },
  { code: 'AE', name: 'الإمارات العربية المتحدة', flag: '🇦🇪' },
  { code: 'US', name: 'الولايات المتحدة الأمريكية', flag: '🇺🇸' },
  { code: 'GB', name: 'المملكة المتحدة', flag: '🇬🇧' },
  { code: 'DE', name: 'ألمانيا', flag: '🇩🇪' },
  { code: 'FR', name: 'فرنسا', flag: '🇫🇷' },
  { code: 'CA', name: 'كندا', flag: '🇨🇦' },
  { code: 'AU', name: 'أستراليا', flag: '🇦🇺' },
  { code: 'JP', name: 'اليابان', flag: '🇯🇵' },
  { code: 'CN', name: 'الصين', flag: '🇨🇳' },
];

const CURRENCIES = [
  { code: 'SAR', name: 'ريال سعودي', symbol: 'ر.س' },
  { code: 'AED', name: 'درهم إماراتي', symbol: 'د.إ' },
  { code: 'USD', name: 'دولار أمريكي', symbol: '$' },
  { code: 'EUR', name: 'يورو', symbol: '€' },
  { code: 'GBP', name: 'جنيه إسترليني', symbol: '£' },
];

export default function ShippingCalculator() {
  // State for form data
  const [fromAddress, setFromAddress] = useState<Address>({
    country: 'SA',
    city: '',
    postalCode: '',
    state: ''
  });

  const [toAddress, setToAddress] = useState<Address>({
    country: '',
    city: '',
    postalCode: '',
    state: ''
  });

  const [packageDetails, setPackageDetails] = useState<PackageDetails>({
    weight: 1,
    length: 20,
    width: 15,
    height: 10,
    packageCount: 1,
    declaredValue: 100
  });

  const [selectedCurrency, setSelectedCurrency] = useState('SAR');
  
  // State for calculations
  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [customsCalculation, setCustomsCalculation] = useState<CustomsCalculation | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [selectedRate, setSelectedRate] = useState<ShippingRate | null>(null);

  // Handle rate calculation
  const handleCalculateRates = async () => {
    if (!toAddress.country || !toAddress.city) {
      alert('يرجى إكمال عنوان الوجهة');
      return;
    }

    setIsCalculating(true);
    
    try {
      // API call to calculate shipping rates
      const response = await fetch('/api/shipping/calculate-rates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from_address: fromAddress,
          to_address: toAddress,
          package_details: packageDetails,
          currency: selectedCurrency
        })
      });

      if (response.ok) {
        const data = await response.json();
        setShippingRates(data.rates || []);
      } else {
        throw new Error('فشل في حساب أسعار الشحن');
      }
    } catch (error) {
      console.error('Error calculating rates:', error);
      // Mock data for demonstration
      setShippingRates([
        {
          carrier_id: 1,
          carrier_name: 'DHL Express',
          service_type: 'Express',
          estimated_days: '1-3',
          base_price: 50,
          price_per_kg: 15,
          total_cost: 50 + (packageDetails.weight * 15),
          currency: selectedCurrency,
          features: ['تتبع مباشر', 'تأمين شامل', 'توصيل سريع'],
          tracking_available: true,
          insurance_included: true
        },
        {
          carrier_id: 2,
          carrier_name: 'Aramex',
          service_type: 'Standard',
          estimated_days: '3-7',
          base_price: 35,
          price_per_kg: 10,
          total_cost: 35 + (packageDetails.weight * 10),
          currency: selectedCurrency,
          features: ['تتبع متاح', 'توصيل موثوق'],
          tracking_available: true,
          insurance_included: false
        },
        {
          carrier_id: 3,
          carrier_name: 'UPS',
          service_type: 'Ground',
          estimated_days: '5-10',
          base_price: 25,
          price_per_kg: 8,
          total_cost: 25 + (packageDetails.weight * 8),
          currency: selectedCurrency,
          features: ['أسعار اقتصادية'],
          tracking_available: true,
          insurance_included: false
        }
      ]);
    } finally {
      setIsCalculating(false);
    }
  };

  // Calculate customs taxes
  const calculateCustoms = async (selectedRate: ShippingRate) => {
    try {
      const response = await fetch('/api/shipping/customs/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          destination_country: toAddress.country,
          declared_value: packageDetails.declaredValue,
          currency: selectedCurrency,
          hs_code: '6109.10' // Default for t-shirts
        })
      });

      if (response.ok) {
        const data = await response.json();
        setCustomsCalculation(data);
      } else {
        // Mock customs calculation
        setCustomsCalculation({
          duty_rate: 5,
          vat_rate: 15,
          total_taxes: (packageDetails.declaredValue * 0.05) + (packageDetails.declaredValue * 0.15),
          customs_duty: packageDetails.declaredValue * 0.05,
          vat_amount: packageDetails.declaredValue * 0.15,
          service_fees: 10,
          total_with_customs: selectedRate.total_cost + (packageDetails.declaredValue * 0.05) + (packageDetails.declaredValue * 0.15) + 10
        });
      }
    } catch (error) {
      console.error('Error calculating customs:', error);
    }
  };

  useEffect(() => {
    if (selectedRate) {
      calculateCustoms(selectedRate);
    }
  }, [selectedRate]);

  return (
    <div className="w-full max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center justify-center gap-2">
          <Calculator className="h-8 w-8 text-blue-600" />
          حاسبة الشحن الدولي
        </h1>
        <p className="text-gray-600">
          احسب تكاليف الشحن والرسوم الجمركية من وإلى أي مكان في العالم
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calculator Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                تفاصيل الطرد
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="weight">الوزن (كجم)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    value={packageDetails.weight}
                    onChange={(e) => setPackageDetails({...packageDetails, weight: parseFloat(e.target.value) || 0})}
                    min="0.1"
                  />
                </div>
                <div>
                  <Label htmlFor="length">الطول (سم)</Label>
                  <Input
                    id="length"
                    type="number"
                    value={packageDetails.length}
                    onChange={(e) => setPackageDetails({...packageDetails, length: parseFloat(e.target.value) || 0})}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="width">العرض (سم)</Label>
                  <Input
                    id="width"
                    type="number"
                    value={packageDetails.width}
                    onChange={(e) => setPackageDetails({...packageDetails, width: parseFloat(e.target.value) || 0})}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="height">الارتفاع (سم)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={packageDetails.height}
                    onChange={(e) => setPackageDetails({...packageDetails, height: parseFloat(e.target.value) || 0})}
                    min="1"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="packageCount">عدد الطرود</Label>
                  <Input
                    id="packageCount"
                    type="number"
                    value={packageDetails.packageCount}
                    onChange={(e) => setPackageDetails({...packageDetails, packageCount: parseInt(e.target.value) || 1})}
                    min="1"
                  />
                </div>
                <div>
                  <Label htmlFor="declaredValue">القيمة المعلنة</Label>
                  <Input
                    id="declaredValue"
                    type="number"
                    value={packageDetails.declaredValue}
                    onChange={(e) => setPackageDetails({...packageDetails, declaredValue: parseFloat(e.target.value) || 0})}
                    min="0"
                  />
                </div>
                <div>
                  <Label htmlFor="currency">العملة</Label>
                  <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.symbol} {currency.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                عناوين الشحن
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="from" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="from">من</TabsTrigger>
                  <TabsTrigger value="to">إلى</TabsTrigger>
                </TabsList>
                
                <TabsContent value="from" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>الدولة</Label>
                      <Select value={fromAddress.country} onValueChange={(value) => setFromAddress({...fromAddress, country: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {SHIPPING_COUNTRIES.map((country) => (
                            <SelectItem key={country.code} value={country.code}>
                              {country.flag} {country.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>المدينة</Label>
                      <Input
                        value={fromAddress.city}
                        onChange={(e) => setFromAddress({...fromAddress, city: e.target.value})}
                        placeholder="أدخل المدينة"
                      />
                    </div>
                    <div>
                      <Label>الرمز البريدي</Label>
                      <Input
                        value={fromAddress.postalCode}
                        onChange={(e) => setFromAddress({...fromAddress, postalCode: e.target.value})}
                        placeholder="الرمز البريدي"
                      />
                    </div>
                    <div>
                      <Label>الولاية/المقاطعة</Label>
                      <Input
                        value={fromAddress.state}
                        onChange={(e) => setFromAddress({...fromAddress, state: e.target.value})}
                        placeholder="الولاية (اختياري)"
                      />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="to" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>الدولة</Label>
                      <Select value={toAddress.country} onValueChange={(value) => setToAddress({...toAddress, country: value})}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الدولة" />
                        </SelectTrigger>
                        <SelectContent>
                          {SHIPPING_COUNTRIES.map((country) => (
                            <SelectItem key={country.code} value={country.code}>
                              {country.flag} {country.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>المدينة</Label>
                      <Input
                        value={toAddress.city}
                        onChange={(e) => setToAddress({...toAddress, city: e.target.value})}
                        placeholder="أدخل المدينة"
                      />
                    </div>
                    <div>
                      <Label>الرمز البريدي</Label>
                      <Input
                        value={toAddress.postalCode}
                        onChange={(e) => setToAddress({...toAddress, postalCode: e.target.value})}
                        placeholder="الرمز البريدي"
                      />
                    </div>
                    <div>
                      <Label>الولاية/المقاطعة</Label>
                      <Input
                        value={toAddress.state}
                        onChange={(e) => setToAddress({...toAddress, state: e.target.value})}
                        placeholder="الولاية (اختياري)"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Button 
            onClick={handleCalculateRates} 
            disabled={isCalculating}
            className="w-full h-12 text-lg"
          >
            {isCalculating ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                جاري الحساب...
              </>
            ) : (
              <>
                <Calculator className="h-5 w-5 mr-2" />
                احسب تكاليف الشحن
              </>
            )}
          </Button>
        </div>

        {/* Results Panel */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                نتائج الشحن
              </CardTitle>
            </CardHeader>
            <CardContent>
              {shippingRates.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <Globe className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>أدخل تفاصيل الطرد والعناوين لرؤية أسعار الشحن</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {shippingRates.map((rate, index) => (
                    <div 
                      key={rate.carrier_id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md ${
                        selectedRate?.carrier_id === rate.carrier_id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedRate(rate)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold">{rate.carrier_name}</h4>
                          <p className="text-sm text-gray-600">{rate.service_type}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-green-600">
                            {rate.currency} {rate.total_cost.toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {rate.estimated_days} أيام
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1">
                        {rate.features.slice(0, 2).map((feature, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {feature}
                          </Badge>
                        ))}
                      </div>
                      
                      {selectedRate?.carrier_id === rate.carrier_id && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="text-sm space-y-1">
                            <div className="flex justify-between">
                              <span>السعر الأساسي:</span>
                              <span>{rate.currency} {rate.base_price.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>السعر للكيلو:</span>
                              <span>{rate.currency} {rate.price_per_kg.toFixed(2)}/كجم</span>
                            </div>
                            <div className="flex justify-between font-semibold">
                              <span>المجموع:</span>
                              <span>{rate.currency} {rate.total_cost.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Customs Information */}
          {customsCalculation && selectedRate && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  الرسوم الجمركية والضرائب
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-2">
                  <div className="flex justify-between">
                    <span>الرسوم الجمركية ({customsCalculation.duty_rate}%):</span>
                    <span>{selectedRate.currency} {customsCalculation.customs_duty.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ضريبة القيمة المضافة ({customsCalculation.vat_rate}%):</span>
                    <span>{selectedRate.currency} {customsCalculation.vat_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>رسوم الخدمات:</span>
                    <span>{selectedRate.currency} {customsCalculation.service_fees.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>الإجمالي مع الرسوم:</span>
                    <span className="text-red-600">{selectedRate.currency} {customsCalculation.total_with_customs.toFixed(2)}</span>
                  </div>
                </div>
                
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    الأسعار تقديرية وقد تختلف حسب اللوائح الجمركية المحلية. 
                    للتأكد من الرسوم النهائية، تواصل مع الجهات الجمركية المختصة.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          )}

          {/* Package Volume Info */}
          {packageDetails.weight > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">معلومات الطرد</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>الوزن الإجمالي:</span>
                  <span>{(packageDetails.weight * packageDetails.packageCount).toFixed(2)} كجم</span>
                </div>
                <div className="flex justify-between">
                  <span>الحجم:</span>
                  <span>{((packageDetails.length * packageDetails.width * packageDetails.height * packageDetails.packageCount) / 1000000).toFixed(3)} م³</span>
                </div>
                <div className="flex justify-between">
                  <span>عدد الطرود:</span>
                  <span>{packageDetails.packageCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>القيمة الإجمالية:</span>
                  <span>{selectedCurrency} {(packageDetails.declaredValue * packageDetails.packageCount).toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}