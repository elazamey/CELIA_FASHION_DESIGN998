"""
أداة المسح الضوئي للباركود و QR Code
تدعم مسح الرموز وتحويلها لمعلومات مخزون
"""

import logging
import base64
import hashlib
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime
from io import BytesIO
from PIL import Image
import cv2
import numpy as np
from pyzbar import pyzbar
import qrcode
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers import RoundedModuleDrawer
from qrcode.image.styles.colorfills import SolidFillColorMask

logger = logging.getLogger(__name__)

class BarcodeFormat(str):
    """تنسيقات الباركود المدعومة"""
    QR_CODE = "QRCODE"
    CODE_128 = "CODE128"
    CODE_39 = "CODE39"
    EAN_13 = "EAN13"
    EAN_8 = "EAN8"
    UPC_A = "UPC_A"
    UPC_E = "UPC_E"
    DATA_MATRIX = "DATAMATRIX"
    PDF417 = "PDF417"

class ScanResult:
    """نتيجة المسح الضوئي"""
    def __init__(
        self,
        data: str,
        format: str,
        confidence: float = 1.0,
        product_id: Optional[int] = None,
        warehouse_id: Optional[int] = None,
        quantity: Optional[float] = None,
        batch_number: Optional[str] = None,
        expiry_date: Optional[datetime] = None,
        location: Optional[str] = None,
        is_valid: bool = True,
        error_message: Optional[str] = None
    ):
        self.data = data
        self.format = format
        self.confidence = confidence
        self.product_id = product_id
        self.warehouse_id = warehouse_id
        self.quantity = quantity
        self.batch_number = batch_number
        self.expiry_date = expiry_date
        self.location = location
        self.is_valid = is_valid
        self.error_message = error_message
        self.scanned_at = datetime.utcnow()

class BarcodeScanner:
    """ماسح الباركود المتقدم"""
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.supported_formats = [
            BarcodeFormat.QR_CODE,
            BarcodeFormat.CODE_128,
            BarcodeFormat.CODE_39,
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.DATA_MATRIX,
            BarcodeFormat.PDF417
        ]
    
    def scan_from_image(self, image_data: bytes) -> List[ScanResult]:
        """مسح الباركود من صورة"""
        try:
            # تحويل البيانات لصورة
            image = Image.open(BytesIO(image_data))
            
            # تحسين الصورة للمسح
            enhanced_image = self._enhance_image(image)
            
            # تحويل لصيغة OpenCV
            cv_image = cv2.cvtColor(np.array(enhanced_image), cv2.COLOR_RGB2BGR)
            
            # البحث عن الرموز
            results = self._detect_barcodes(cv_image)
            
            # تحليل النتائج
            scan_results = []
            for result in results:
                scan_result = self._analyze_barcode_result(result)
                scan_results.append(scan_result)
            
            return scan_results
            
        except Exception as e:
            self.logger.error(f"خطأ في مسح الباركود من الصورة: {str(e)}")
            return [ScanResult("", "", 0, is_valid=False, error_message=str(e))]
    
    def scan_from_camera(self, camera_frame: np.ndarray) -> List[ScanResult]:
        """مسح الباركود من كاميرا مباشرة"""
        try:
            # تحسين الإطار
            enhanced_frame = self._enhance_frame(camera_frame)
            
            # البحث عن الرموز
            results = self._detect_barcodes(enhanced_frame)
            
            # تحليل النتائج
            scan_results = []
            for result in results:
                scan_result = self._analyze_barcode_result(result)
                scan_results.append(scan_result)
            
            return scan_results
            
        except Exception as e:
            self.logger.error(f"خطأ في مسح الباركود من الكاميرا: {str(e)}")
            return [ScanResult("", "", 0, is_valid=False, error_message=str(e))]
    
    def decode_barcode_data(self, raw_data: str, format: str) -> Dict[str, Any]:
        """فك تشفير بيانات الباركود"""
        try:
            parsed_data = {
                "raw_data": raw_data,
                "format": format,
                "parsed_fields": {},
                "is_valid": True,
                "error": None
            }
            
            # تحديد نوع التنسيق وتحليل البيانات
            if format == BarcodeFormat.QR_CODE:
                parsed_data["parsed_fields"] = self._parse_qr_data(raw_data)
            elif format.startswith("EAN") or format.startswith("UPC"):
                parsed_data["parsed_fields"] = self._parse_product_code(raw_data, format)
            elif format == BarcodeFormat.CODE_128 or format == BarcodeFormat.CODE_39:
                parsed_data["parsed_fields"] = self._parse_code128_data(raw_data)
            else:
                parsed_data["parsed_fields"] = {"content": raw_data}
            
            # التحقق من صحة البيانات
            if not self._validate_barcode_data(parsed_data):
                parsed_data["is_valid"] = False
                parsed_data["error"] = "بيانات غير صحيحة"
            
            return parsed_data
            
        except Exception as e:
            self.logger.error(f"خطأ في فك تشفير الباركود: {str(e)}")
            return {
                "raw_data": raw_data,
                "format": format,
                "parsed_fields": {},
                "is_valid": False,
                "error": str(e)
            }
    
    def generate_inventory_qr_code(
        self,
        product_id: int,
        warehouse_id: int,
        batch_number: Optional[str] = None,
        expiry_date: Optional[datetime] = None,
        quantity: Optional[float] = None,
        location: Optional[str] = None
    ) -> bytes:
        """إنشاء QR Code لمعلومات المخزون"""
        try:
            # بناء البيانات
            inventory_data = {
                "type": "inventory",
                "product_id": product_id,
                "warehouse_id": warehouse_id,
                "timestamp": datetime.utcnow().isoformat(),
                "version": "1.0"
            }
            
            if batch_number:
                inventory_data["batch"] = batch_number
            if expiry_date:
                inventory_data["expiry"] = expiry_date.isoformat()
            if quantity:
                inventory_data["quantity"] = quantity
            if location:
                inventory_data["location"] = location
            
            # تحويل لJSON
            import json
            qr_data = json.dumps(inventory_data)
            
            # إنشاء QR Code
            qr = qrcode.QRCode(
                version=1,
                error_correction=qrcode.constants.ERROR_CORRECT_L,
                box_size=10,
                border=4,
            )
            qr.add_data(qr_data)
            qr.make(fit=True)
            
            # إنشاء الصورة
            img = qr.make_image(
                image_factory=StyledPilImage,
                module_drawer=RoundedModuleDrawer(),
                color_mask=SolidFillColorMask(back_color=(255, 255, 255), front_color=(0, 0, 0))
            )
            
            # تحويل لصيغة bytes
            buffer = BytesIO()
            img.save(buffer, format='PNG')
            return buffer.getvalue()
            
        except Exception as e:
            self.logger.error(f"خطأ في إنشاء QR Code: {str(e)}")
            raise
    
    def generate_product_barcode(
        self,
        product_sku: str,
        product_name: str,
        format: str = BarcodeFormat.CODE_128
    ) -> bytes:
        """إنشاء باركود للمنتج"""
        try:
            if format == BarcodeFormat.CODE_128:
                # استخدام مكتبة barcode
                import barcode
                
                # إنشاء CODE128
                code = barcode.get_barcode_class('code128')
                barcode_instance = code(product_sku)
                
                # إضافة معلومات إضافية
                from barcode.writer import ImageWriter
                
                writer = ImageWriter()
                options = {
                    'module_width': 0.2,
                    'module_height': 15.0,
                    'quiet_zone': 6.5,
                    'font_size': 10,
                    'text_distance': 5.0
                }
                
                # إنشاء الصورة
                img = barcode_instance.render(writer, options=options)
                
                # تحويل لصيغة bytes
                buffer = BytesIO()
                img.save(buffer, format='PNG')
                return buffer.getvalue()
            
            else:
                # استخدام QR Code بدلاً من ذلك
                product_data = {
                    "type": "product",
                    "sku": product_sku,
                    "name": product_name,
                    "timestamp": datetime.utcnow().isoformat()
                }
                
                import json
                qr_data = json.dumps(product_data)
                
                qr = qrcode.QRCode(
                    version=1,
                    error_correction=qrcode.constants.ERROR_CORRECT_L,
                    box_size=10,
                    border=4,
                )
                qr.add_data(qr_data)
                qr.make(fit=True)
                
                img = qr.make_image()
                
                buffer = BytesIO()
                img.save(buffer, format='PNG')
                return buffer.getvalue()
            
        except Exception as e:
            self.logger.error(f"خطأ في إنشاء الباركود: {str(e)}")
            raise
    
    def batch_scan_images(self, image_files: List[bytes]) -> List[ScanResult]:
        """مسح مجموعة من الصور"""
        all_results = []
        
        for i, image_data in enumerate(image_files):
            try:
                results = self.scan_from_image(image_data)
                for result in results:
                    result.data = f"Batch_{i+1}_{result.data}"
                all_results.extend(results)
            except Exception as e:
                self.logger.error(f"خطأ في مسح الصورة {i+1}: {str(e)}")
                all_results.append(ScanResult(
                    f"batch_{i+1}_error", "", 0, is_valid=False, error_message=str(e)
                ))
        
        return all_results
    
    def validate_barcode_format(self, barcode_data: str, expected_format: str) -> Tuple[bool, str]:
        """التحقق من صحة تنسيق الباركود"""
        try:
            # قواعد التحقق لكل تنسيق
            validation_rules = {
                BarcodeFormat.EAN_13: lambda x: len(x) == 13 and x.isdigit(),
                BarcodeFormat.EAN_8: lambda x: len(x) == 8 and x.isdigit(),
                BarcodeFormat.UPC_A: lambda x: len(x) == 12 and x.isdigit(),
                BarcodeFormat.UPC_E: lambda x: len(x) == 8 and x.isdigit(),
                BarcodeFormat.QR_CODE: lambda x: len(x) > 0 and self._is_valid_json(x),
                BarcodeFormat.CODE_128: lambda x: len(x) <= 80 and self._is_printable_ascii(x),
                BarcodeFormat.CODE_39: lambda x: all(c in "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%" for c in x) and len(x) > 0
            }
            
            if expected_format not in validation_rules:
                return False, f"تنسيق غير مدعوم: {expected_format}"
            
            is_valid = validation_rules[expected_format](barcode_data)
            
            if not is_valid:
                return False, f"بيانات غير صحيحة للتنسيق {expected_format}"
            
            return True, "صحيحة"
            
        except Exception as e:
            return False, f"خطأ في التحقق: {str(e)}"
    
    # === الوظائف المساعدة ===
    
    def _enhance_image(self, image: Image.Image) -> Image.Image:
        """تحسين الصورة للمسح الضوئي"""
        try:
            # تحويل لصيغة grayscale
            if image.mode != 'L':
                image = image.convert('L')
            
            # تحسين التباين
            from PIL import ImageEnhance
            enhancer = ImageEnhance.Contrast(image)
            image = enhancer.enhance(1.5)
            
            # تحسين الحدة
            enhancer = ImageEnhance.Sharpness(image)
            image = enhancer.enhance(1.2)
            
            return image
            
        except Exception:
            return image
    
    def _enhance_frame(self, frame: np.ndarray) -> np.ndarray:
        """تحسين إطار الكاميرا"""
        try:
            # تحويل لـgrayscale
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            
            # تطبيق Gaussian blur
            blurred = cv2.GaussianBlur(gray, (5, 5), 0)
            
            # تحسين التباين باستخدام CLAHE
            clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
            enhanced = clahe.apply(blurred)
            
            # تحويل للRGB
            return cv2.cvtColor(enhanced, cv2.COLOR_GRAY2BGR)
            
        except Exception:
            return frame
    
    def _detect_barcodes(self, image: np.ndarray) -> List[Dict[str, Any]]:
        """الكشف عن الرموز في الصورة"""
        try:
            results = []
            
            # استخدام pyzbar للمسح
            barcodes = pyzbar.decode(image)
            
            for barcode in barcodes:
                result = {
                    "data": barcode.data.decode('utf-8'),
                    "type": barcode.type,
                    "rect": {
                        "left": barcode.rect.left,
                        "top": barcode.rect.top,
                        "width": barcode.rect.width,
                        "height": barcode.rect.height
                    },
                    "confidence": 1.0  # pyzbar لا يعطي مستوى ثقة
                }
                results.append(result)
            
            # استخدام OpenCV لتحسين الكشف
            opencv_results = self._opencv_barcode_detection(image)
            results.extend(opencv_results)
            
            return results
            
        except Exception as e:
            self.logger.error(f"خطأ في الكشف عن الرموز: {str(e)}")
            return []
    
    def _opencv_barcode_detection(self, image: np.ndarray) -> List[Dict[str, Any]]:
        """الكشف المتقدم باستخدام OpenCV"""
        try:
            results = []
            
            # تحويل لـgrayscale
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
            
            # تطبيق Gaussian blur
            blurred = cv2.GaussianBlur(gray, (9, 9), 2)
            
            # تطبيق HoughCircles لكشف الدوائر (للـ QR codes)
            circles = cv2.HoughCircles(
                blurred,
                cv2.HOUGH_GRADIENT,
                dp=1,
                minDist=30,
                param1=50,
                param2=30,
                minRadius=10,
                maxRadius=100
            )
            
            if circles is not None:
                circles = np.round(circles[0, :]).astype("int")
                for (x, y, r) in circles:
                    results.append({
                        "data": f"detected_circle_{x}_{y}",
                        "type": "QRCODE",
                        "rect": {"left": x-r, "top": y-r, "width": 2*r, "height": 2*r},
                        "confidence": 0.8
                    })
            
            return results
            
        except Exception:
            return []
    
    def _analyze_barcode_result(self, raw_result: Dict[str, Any]) -> ScanResult:
        """تحليل نتيجة المسح الضوئي"""
        try:
            data = raw_result["data"]
            format_type = raw_result.get("type", "UNKNOWN").upper()
            confidence = raw_result.get("confidence", 1.0)
            
            # فك تشفير البيانات
            decoded_data = self.decode_barcode_data(data, format_type)
            
            # استخراج معلومات المخزون
            parsed_fields = decoded_data["parsed_fields"]
            
            product_id = parsed_fields.get("product_id")
            warehouse_id = parsed_fields.get("warehouse_id")
            quantity = parsed_fields.get("quantity")
            batch_number = parsed_fields.get("batch")
            expiry_date = parsed_fields.get("expiry")
            location = parsed_fields.get("location")
            
            # تحويل تاريخ الانتهاء
            if expiry_date and isinstance(expiry_date, str):
                try:
                    expiry_date = datetime.fromisoformat(expiry_date.replace('Z', '+00:00'))
                except:
                    expiry_date = None
            
            return ScanResult(
                data=data,
                format=format_type,
                confidence=confidence,
                product_id=product_id,
                warehouse_id=warehouse_id,
                quantity=quantity,
                batch_number=batch_number,
                expiry_date=expiry_date,
                location=location,
                is_valid=decoded_data["is_valid"],
                error_message=decoded_data["error"]
            )
            
        except Exception as e:
            return ScanResult(
                raw_result.get("data", ""),
                raw_result.get("type", "UNKNOWN"),
                raw_result.get("confidence", 0),
                is_valid=False,
                error_message=str(e)
            )
    
    def _parse_qr_data(self, data: str) -> Dict[str, Any]:
        """فك تشفير بيانات QR Code"""
        try:
            import json
            return json.loads(data)
        except:
            return {"content": data}
    
    def _parse_product_code(self, data: str, format: str) -> Dict[str, Any]:
        """فك تشفير أكواد المنتجات (EAN/UPC)"""
        try:
            parsed = {"code": data, "format": format}
            
            # استخراج معلومات إضافية من الكود
            if len(data) >= 13:  # EAN-13
                # التحقق من رقم المراجعة
                check_digit = self._calculate_ean13_check_digit(data[:-1])
                parsed["is_valid"] = (check_digit == int(data[-1]))
                parsed["manufacturer_code"] = data[1:7]
                parsed["product_code"] = data[7:12]
                parsed["check_digit"] = int(data[-1])
            
            return parsed
        except:
            return {"code": data, "format": format}
    
    def _parse_code128_data(self, data: str) -> Dict[str, Any]:
        """فك تشفير بيانات CODE128"""
        try:
            # تحليل البيانات المهيأة
            # مثال: PRODUCT:123|WAREHOUSE:456|QUANTITY:10|BATCH:ABC123
            
            parsed = {"content": data}
            
            if "|" in data:
                for part in data.split("|"):
                    if ":" in part:
                        key, value = part.split(":", 1)
                        parsed[key.lower()] = value
            
            return parsed
        except:
            return {"content": data}
    
    def _validate_barcode_data(self, parsed_data: Dict[str, Any]) -> bool:
        """التحقق من صحة البيانات المفكوكة"""
        try:
            if not parsed_data.get("is_valid", True):
                return False
            
            format_type = parsed_data.get("format", "")
            parsed_fields = parsed_data.get("parsed_fields", {})
            
            # قواعد تحقق إضافية
            if format_type in [BarcodeFormat.EAN_13, BarcodeFormat.UPC_A]:
                # التحقق من صحة رقم المراجعة
                check_digit = parsed_fields.get("check_digit")
                if check_digit is not None:
                    return True
            
            if format_type == BarcodeFormat.QR_CODE:
                # التحقق من وجود البيانات المطلوبة
                return "type" in parsed_fields
            
            return True
            
        except Exception:
            return False
    
    def _calculate_ean13_check_digit(self, code_without_check: str) -> int:
        """حساب رقم المراجعة لـ EAN-13"""
        try:
            if len(code_without_check) != 12:
                return 0
            
            # حساب مجموع الأرقام في مواضع فردية
            odd_sum = sum(int(code_without_check[i]) for i in range(0, 12, 2))
            
            # حساب مجموع الأرقام في مواضع زوجية
            even_sum = sum(int(code_without_check[i]) for i in range(1, 12, 2))
            
            # حساب رقم المراجعة
            total = odd_sum + even_sum * 3
            check_digit = (10 - (total % 10)) % 10
            
            return check_digit
        except:
            return 0
    
    def _is_valid_json(self, data: str) -> bool:
        """التحقق من صحة JSON"""
        try:
            import json
            json.loads(data)
            return True
        except:
            return False
    
    def _is_printable_ascii(self, data: str) -> bool:
        """التحقق من قابلية الطباعة"""
        try:
            return all(32 <= ord(c) <= 126 for c in data)
        except:
            return False

# إنشاء مثيل عام من الماسح
barcode_scanner = BarcodeScanner()