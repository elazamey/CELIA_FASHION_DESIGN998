import React, { useState, useEffect } from 'react';
import {
  ShieldCheckIcon,
  QrCodeIcon,
  DevicePhoneMobileIcon,
  KeyIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

interface TwoFactorSetupProps {
  userId?: string;
  onSetupComplete?: () => void;
  onCancel?: () => void;
}

interface TwoFactorSecret {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

const TwoFactorSetup: React.FC<TwoFactorSetupProps> = ({
  userId,
  onSetupComplete,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [secret, setSecret] = useState<TwoFactorSecret | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  useEffect(() => {
    initializeTwoFactor();
  }, []);

  const initializeTwoFactor = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/security/2fa/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();
      if (data.success) {
        setSecret(data.secret);
        setBackupCodes(data.backupCodes || []);
      }
    } catch (error) {
      console.error('Error initializing 2FA:', error);
    } finally {
      setLoading(false);
    }
  };

  const verifyAndEnable = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/security/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          secret: secret?.secret,
          verificationCode,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSetupComplete(true);
        setCurrentStep(3);
        if (onSetupComplete) {
          onSetupComplete();
        }
      } else {
        alert('كود التحقق غير صحيح');
      }
    } catch (error) {
      console.error('Error enabling 2FA:', error);
      alert('حدث خطأ أثناء تفعيل المصادقة الثنائية');
    } finally {
      setLoading(false);
    }
  };

  const regenerateBackupCodes = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/security/2fa/backup-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });

      const data = await response.json();
      if (data.success) {
        setBackupCodes(data.backupCodes);
        setShowBackupCodes(true);
      }
    } catch (error) {
      console.error('Error regenerating backup codes:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert('تم النسخ للحافظة');
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const downloadBackupCodes = () => {
    const content = backupCodes.map(code => `الكود الاحتياطي: ${code}`).join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-codes-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatSecret = (secret: string) => {
    return secret.match(/.{1,4}/g)?.join(' ') || secret;
  };

  if (loading && !secret) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3">
            <ShieldCheckIcon className="h-8 w-8 text-indigo-600" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                إعداد المصادقة الثنائية
              </h3>
              <p className="text-sm text-gray-500">
                حماية إضافية لحسابك باستخدام تطبيق المصادقة
              </p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <nav aria-label="Progress">
            <ol className="flex items-center">
              {[
                { step: 1, label: 'الحصول على الكود', icon: QrCodeIcon },
                { step: 2, label: 'تفعيل التطبيق', icon: KeyIcon },
                { step: 3, label: 'إكمال الإعداد', icon: CheckCircleIcon },
              ].map((item, index) => (
                <li key={item.step} className="relative flex-1">
                  <div className="flex items-center">
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full ${
                        currentStep >= item.step
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div className="mr-4">
                      <span
                        className={`text-sm font-medium ${
                          currentStep >= item.step ? 'text-indigo-600' : 'text-gray-500'
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  </div>
                  {index < 2 && (
                    <div
                      className={`absolute top-4 right-0 w-full h-0.5 ${
                        currentStep > item.step ? 'bg-indigo-600' : 'bg-gray-200'
                      }`}
                      style={{ transform: 'translateX(50%)' }}
                    />
                  )}
                </li>
              ))}
            </ol>
          </nav>
        </div>

        {/* Step 1: Setup Instructions */}
        {currentStep === 1 && secret && (
          <div className="space-y-6">
            <div className="text-center">
              <QrCodeIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h4 className="mt-4 text-lg font-medium text-gray-900">
                قم بمسح QR Code
              </h4>
              <p className="mt-2 text-sm text-gray-600">
                استخدم تطبيق المصادقة الخاص بك لمسح هذا الرمز
              </p>
            </div>

            {/* QR Code */}
            <div className="flex justify-center">
              <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
                <img
                  src={secret.qrCode}
                  alt="Two-Factor Authentication QR Code"
                  className="w-48 h-48"
                />
              </div>
            </div>

            {/* Manual Entry */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h5 className="text-sm font-medium text-gray-900 mb-2">
                أو أدخل هذا الكود يدوياً:
              </h5>
              <div className="bg-white p-3 rounded border font-mono text-center">
                <span className="text-lg tracking-wider">
                  {formatSecret(secret.secret)}
                </span>
              </div>
              <button
                onClick={() => copyToClipboard(secret.secret)}
                className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
              >
                نسخ الكود
              </button>
            </div>

            {/* Apps List */}
            <div>
              <h5 className="text-sm font-medium text-gray-900 mb-3">
                تطبيقات المصادقة المدعومة:
              </h5>
              <div className="grid grid-cols-2 gap-4">
                {[
                  'Google Authenticator',
                  'Microsoft Authenticator',
                  'Authy',
                  '1Password',
                ].map((app) => (
                  <div key={app} className="flex items-center space-x-2 text-sm text-gray-600">
                    <CheckCircleIcon className="h-4 w-4 text-green-500" />
                    <span>{app}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setCurrentStep(2)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
              >
                التالي
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Verification */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <DevicePhoneMobileIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h4 className="mt-4 text-lg font-medium text-gray-900">
                تأكيد الكود
              </h4>
              <p className="mt-2 text-sm text-gray-600">
                أدخل الكود من تطبيق المصادقة الخاص بك
              </p>
            </div>

            <div className="max-w-md mx-auto">
              <label className="block text-sm font-medium text-gray-700">
                كود التحقق
              </label>
              <div className="mt-1">
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="block w-full text-center text-2xl tracking-wider rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                  maxLength={6}
                />
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(1)}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                السابق
              </button>
              <button
                onClick={verifyAndEnable}
                disabled={verificationCode.length !== 6 || loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white ml-2"></div>
                    جاري التحقق...
                  </>
                ) : (
                  'تفعيل المصادقة الثنائية'
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Setup Complete */}
        {currentStep === 3 && setupComplete && (
          <div className="space-y-6">
            <div className="text-center">
              <CheckCircleIcon className="mx-auto h-16 w-16 text-green-500" />
              <h4 className="mt-4 text-xl font-medium text-gray-900">
                تم تفعيل المصادقة الثنائية بنجاح!
              </h4>
              <p className="mt-2 text-sm text-gray-600">
                حسابك محمي الآن بمستوى أمان إضافي
              </p>
            </div>

            {/* Backup Codes */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <KeyIcon className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div className="flex-1">
                  <h5 className="text-sm font-medium text-yellow-800">
                    احفظ رموز الاسترداد
                  </h5>
                  <p className="mt-1 text-sm text-yellow-700">
                    هذه الرموز ستساعدك في الوصول لحسابك في حالة فقدان جهازك
                  </p>
                  
                  {showBackupCodes && (
                    <div className="mt-3 space-y-2">
                      {backupCodes.map((code, index) => (
                        <div key={index} className="bg-white p-2 rounded font-mono text-sm">
                          {code}
                        </div>
                      ))}
                      
                      <div className="flex space-x-2 mt-3">
                        <button
                          onClick={() => copyToClipboard(backupCodes.join('\n'))}
                          className="text-xs text-yellow-800 hover:text-yellow-900"
                        >
                          نسخ الكل
                        </button>
                        <button
                          onClick={downloadBackupCodes}
                          className="text-xs text-yellow-800 hover:text-yellow-900"
                        >
                          تحميل ملف
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="mt-3">
                    {!showBackupCodes ? (
                      <button
                        onClick={() => setShowBackupCodes(true)}
                        className="text-sm text-yellow-800 hover:text-yellow-900 font-medium"
                      >
                        عرض رموز الاسترداد
                      </button>
                    ) : (
                      <button
                        onClick={regenerateBackupCodes}
                        className="text-sm text-yellow-800 hover:text-yellow-900 font-medium"
                      >
                        إنشاء رموز جديدة
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Important Notes */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h5 className="text-sm font-medium text-blue-800 mb-2">
                ملاحظات مهمة:
              </h5>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• ستطلب منك المصادقة الثنائية في كل مرة تسجل دخولك</li>
                <li>• احفظ رموز الاسترداد في مكان آمن</li>
                <li>• لا تشارك كود التحقق مع أي شخص</li>
                <li>• في حالة فقدان جهازك، استخدم رموز الاسترداد</li>
              </ul>
            </div>

            <div className="flex justify-center">
              {onCancel ? (
                <button
                  onClick={onCancel}
                  className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  تم
                </button>
              ) : (
                <button
                  onClick={() => window.location.reload()}
                  className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  إكمال
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TwoFactorSetup;