import React, { useState, useEffect } from 'react';
import {
  CubeIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ClockIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

interface InventoryMovement {
  id: number;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  reason: string;
  notes?: string;
  created_at: string;
  created_by: string;
}

interface InventoryAlert {
  type: 'low_stock' | 'out_of_stock' | 'overstock';
  message: string;
  severity: 'low' | 'medium' | 'high';
}

interface ProductInventoryCardProps {
  productId: number;
  currentQuantity: number;
  minStockLevel?: number;
  maxStockLevel?: number;
}

const ProductInventoryCard: React.FC<ProductInventoryCardProps> = ({
  productId,
  currentQuantity,
  minStockLevel = 5,
  maxStockLevel = 1000
}) => {
  const [inventoryMovements, setInventoryMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddMovement, setShowAddMovement] = useState(false);
  const [newMovement, setNewMovement] = useState({
    type: 'adjustment' as 'in' | 'out' | 'adjustment',
    quantity: 0,
    reason: '',
    notes: ''
  });
  const [alerts, setAlerts] = useState<InventoryAlert[]>([]);

  // جلب حركات المخزون
  useEffect(() => {
    const fetchInventoryData = async () => {
      try {
        setLoading(true);
        
        const response = await fetch(`/api/admin/products/${productId}/inventory`);
        const data = await response.json();
        
        if (data.success) {
          setInventoryMovements(data.data.movements);
        }
      } catch (error) {
        console.error('خطأ في جلب بيانات المخزون:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInventoryData();
  }, [productId]);

  // حساب التنبيهات
  useEffect(() => {
    const inventoryAlerts: InventoryAlert[] = [];
    
    if (currentQuantity === 0) {
      inventoryAlerts.push({
        type: 'out_of_stock',
        message: 'المنتج نفد من المخزون',
        severity: 'high'
      });
    } else if (currentQuantity <= minStockLevel) {
      inventoryAlerts.push({
        type: 'low_stock',
        message: `المخزون منخفض (${currentQuantity} قطعة متبقية)`,
        severity: 'medium'
      });
    } else if (currentQuantity > maxStockLevel) {
      inventoryAlerts.push({
        type: 'overstock',
        message: `المخزون عالي جداً (${currentQuantity} قطعة)`,
        severity: 'low'
      });
    }

    setAlerts(inventoryAlerts);
  }, [currentQuantity, minStockLevel, maxStockLevel]);

  // إضافة حركة مخزون
  const handleAddMovement = async () => {
    if (!newMovement.reason.trim() || newMovement.quantity <= 0) return;

    try {
      const response = await fetch(`/api/admin/products/${productId}/inventory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMovement)
      });

      if (response.ok) {
        // إعادة جلب البيانات
        const data = await response.json();
        if (data.success) {
          setInventoryMovements(prev => [data.data, ...prev]);
          setShowAddMovement(false);
          setNewMovement({
            type: 'adjustment',
            quantity: 0,
            reason: '',
            notes: ''
          });
        }
      }
    } catch (error) {
      console.error('خطأ في إضافة حركة المخزون:', error);
    }
  };

  // تحديد لون التنبيه
  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'border-red-200 bg-red-50 text-red-800';
      case 'medium': return 'border-yellow-200 bg-yellow-50 text-yellow-800';
      case 'low': return 'border-blue-200 bg-blue-50 text-blue-800';
      default: return 'border-gray-200 bg-gray-50 text-gray-800';
    }
  };

  // تحديد لون الأيقونة
  const getAlertIconColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              currentQuantity === 0 ? 'bg-red-100' : 
              currentQuantity <= minStockLevel ? 'bg-yellow-100' : 'bg-green-100'
            }`}>
              <CubeIcon className={`w-6 h-6 ${
                currentQuantity === 0 ? 'text-red-600' : 
                currentQuantity <= minStockLevel ? 'text-yellow-600' : 'text-green-600'
              }`} />
            </div>
            <div>
              <p className="text-sm text-gray-600">الكمية الحالية</p>
              <p className={`text-2xl font-bold ${
                currentQuantity === 0 ? 'text-red-600' : 
                currentQuantity <= minStockLevel ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {currentQuantity}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <ExclamationTriangleIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">الحد الأدنى</p>
              <p className="text-2xl font-bold text-blue-600">{minStockLevel}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100">
              <ChartBarIcon className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">الحد الأقصى</p>
              <p className="text-2xl font-bold text-purple-600">{maxStockLevel}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-100">
              <CheckCircleIcon className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">مستوى المخزون</p>
              <p className="text-lg font-bold text-indigo-600">
                {currentQuantity === 0 ? 'نفد' :
                 currentQuantity <= minStockLevel ? 'منخفض' : 'جيد'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* التنبيهات */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert, index) => (
            <div
              key={index}
              className={`border rounded-lg p-4 ${getAlertColor(alert.severity)}`}
            >
              <div className="flex items-center gap-3">
                <ExclamationTriangleIcon className={`w-5 h-5 ${getAlertIconColor(alert.severity)}`} />
                <p className="text-sm font-medium">{alert.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* حركات المخزون */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-900">حركات المخزون</h3>
            <button
              onClick={() => setShowAddMovement(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              إضافة حركة
            </button>
          </div>
        </div>

        <div className="p-6">
          {showAddMovement && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-gray-900 mb-3">إضافة حركة مخزون جديدة</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    نوع الحركة
                  </label>
                  <select
                    value={newMovement.type}
                    onChange={(e) => setNewMovement(prev => ({ 
                      ...prev, 
                      type: e.target.value as any 
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="in">إضافة</option>
                    <option value="out">خصم</option>
                    <option value="adjustment">تعديل</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    الكمية
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newMovement.quantity || ''}
                    onChange={(e) => setNewMovement(prev => ({ 
                      ...prev, 
                      quantity: parseInt(e.target.value) || 0 
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    السبب *
                  </label>
                  <input
                    type="text"
                    value={newMovement.reason}
                    onChange={(e) => setNewMovement(prev => ({ 
                      ...prev, 
                      reason: e.target.value 
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="سبب الحركة"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ملاحظات
                  </label>
                  <textarea
                    value={newMovement.notes}
                    onChange={(e) => setNewMovement(prev => ({ 
                      ...prev, 
                      notes: e.target.value 
                    }))}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="ملاحظات إضافية (اختياري)"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleAddMovement}
                  disabled={!newMovement.reason.trim() || newMovement.quantity <= 0}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  إضافة
                </button>
                <button
                  onClick={() => setShowAddMovement(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}

          {/* قائمة الحركات */}
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : inventoryMovements.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              لا توجد حركات مخزون
            </div>
          ) : (
            <div className="space-y-3">
              {inventoryMovements.map((movement) => (
                <div
                  key={movement.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      movement.type === 'in' ? 'bg-green-100' :
                      movement.type === 'out' ? 'bg-red-100' : 'bg-blue-100'
                    }`}>
                      {movement.type === 'in' ? (
                        <ArrowUpIcon className="w-4 h-4 text-green-600" />
                      ) : movement.type === 'out' ? (
                        <ArrowDownIcon className="w-4 h-4 text-red-600" />
                      ) : (
                        <CubeIcon className="w-4 h-4 text-blue-600" />
                      )}
                    </div>
                    
                    <div>
                      <p className="font-medium text-gray-900">{movement.reason}</p>
                      {movement.notes && (
                        <p className="text-sm text-gray-600">{movement.notes}</p>
                      )}
                      <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                        <ClockIcon className="w-3 h-3" />
                        <span>{new Date(movement.created_at).toLocaleDateString('ar-SA')}</span>
                        <span>•</span>
                        <span>{movement.created_by}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-left">
                    <span className={`font-bold ${
                      movement.type === 'in' ? 'text-green-600' :
                      movement.type === 'out' ? 'text-red-600' : 'text-blue-600'
                    }`}>
                      {movement.type === 'in' ? '+' : movement.type === 'out' ? '-' : ''}
                      {movement.quantity}
                    </span>
                    <p className="text-xs text-gray-500">قطعة</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* إحصائيات إضافية */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">متوسط الاستهلاك</h4>
          <p className="text-2xl font-bold text-blue-600">15 قطعة/شهر</p>
          <p className="text-xs text-gray-500">آخر 3 أشهر</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">وقت انتهاء المخزون</h4>
          <p className="text-2xl font-bold text-orange-600">
            {currentQuantity > 0 ? Math.floor(currentQuantity / 15) : 0}
          </p>
          <p className="text-xs text-gray-500">شهر تقريباً</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">قيمة المخزون</h4>
          <p className="text-2xl font-bold text-green-600">
            {(currentQuantity * 0).toFixed(2)} ريال
          </p>
          <p className="text-xs text-gray-500">بالسعر الحالي</p>
        </div>
      </div>
    </div>
  );
};

export default ProductInventoryCard;