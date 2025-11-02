"""
نماذج قاعدة البيانات لـ CELIA FASHION
تحدد هيكل الجداول: المستخدمين، المنتجات، الطلبات، الفئات
"""

from sqlalchemy import Column, Integer, String, Text, Float, DateTime, Boolean, ForeignKey, Enum, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum
from datetime import datetime

# جدول ربط المنتجات بالفئات (Many-to-Many)
product_category_association = Table(
    'product_category_association',
    Base.metadata,
    Column('product_id', Integer, ForeignKey('products.id')),
    Column('category_id', Integer, ForeignKey('categories.id'))
)

class User(Base):
    """نموذج المستخدمين"""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(100), nullable=False)
    password_hash = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=True)
    
    # معلومات العنوان
    address_line1 = Column(String(255), nullable=True)
    address_line2 = Column(String(255), nullable=True)
    city = Column(String(100), nullable=True)
    state = Column(String(100), nullable=True)
    postal_code = Column(String(20), nullable=True)
    country = Column(String(100), nullable=True)
    
    # معلومات الملف الشخصي
    profile_image = Column(String(500), nullable=True)
    date_of_birth = Column(DateTime, nullable=True)
    gender = Column(Enum('male', 'female', name='gender'), nullable=True)
    
    # حالات الحساب
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    is_admin = Column(Boolean, default=False)
    newsletter_subscribed = Column(Boolean, default=False)
    
    # معلومات الأدمن
    admin_role = Column(Enum('admin', 'moderator', 'editor', 'viewer', name='admin_role'), nullable=True)
    admin_permissions = Column(Text, nullable=True)  # JSON array من الصلاحيات
    banned_at = Column(DateTime(timezone=True), nullable=True)
    ban_reason = Column(Text, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="user", cascade="all, delete-orphan")
    wishlist_items = relationship("WishlistItem", back_populates="user", cascade="all, delete-orphan")
    articles = relationship("Article", back_populates="author", cascade="all, delete-orphan")
    uploaded_media = relationship("MediaFile", back_populates="uploader", cascade="all, delete-orphan")

class Category(Base):
    """نموذج الفئات"""
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    slug = Column(String(120), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    image = Column(String(500), nullable=True)
    
    # SEO
    meta_title = Column(String(60), nullable=True)
    meta_description = Column(String(160), nullable=True)
    
    # ترتيب العرض
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    products = relationship("Product", secondary=product_category_association, back_populates="categories")

class Product(Base):
    """نموذج المنتجات"""
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    slug = Column(String(220), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=False)
    short_description = Column(String(500), nullable=True)
    
    # الأسعار
    price = Column(Float, nullable=False)
    compare_at_price = Column(Float, nullable=True)  # السعر الأصلي للمقارنة
    cost_price = Column(Float, nullable=True)  # سعر التكلفة
    currency = Column(String(3), default="USD")
    
    # المخزون
    sku = Column(String(100), unique=True, index=True, nullable=False)
    barcode = Column(String(100), nullable=True)
    quantity = Column(Integer, default=0)
    min_stock_level = Column(Integer, default=10)
    
    # خصائص المنتج
    brand = Column(String(100), nullable=True)
    color = Column(String(50), nullable=True)
    size = Column(String(20), nullable=True)
    material = Column(String(100), nullable=True)
    weight = Column(Float, nullable=True)  # بالكيلوجرام
    
    # الصور
    main_image = Column(String(500), nullable=False)
    gallery_images = Column(Text, nullable=True)  # JSON array من الصور الإضافية
    
    # SEO
    meta_title = Column(String(60), nullable=True)
    meta_description = Column(String(160), nullable=True)
    
    # حالات
    is_active = Column(Boolean, default=True)
    is_featured = Column(Boolean, default=False)  # منتج مميز
    is_digital = Column(Boolean, default=False)   # منتج رقمي
    requires_shipping = Column(Boolean, default=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    published_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    categories = relationship("Category", secondary=product_category_association, back_populates="products")
    order_items = relationship("OrderItem", back_populates="product", cascade="all, delete-orphan")
    cart_items = relationship("CartItem", back_populates="product", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")
    wishlist_items = relationship("WishlistItem", back_populates="product", cascade="all, delete-orphan")
    articles = relationship("Article", back_populates="product")

class Order(Base):
    """نموذج الطلبات"""
    __tablename__ = "orders"
    
    id = Column(Integer, primary_key=True, index=True)
    order_number = Column(String(50), unique=True, index=True, nullable=False)
    
    # معلومات العميل
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    guest_email = Column(String(255), nullable=True)  # للطلبات من غير المستخدمين
    
    # معلومات الفواتير
    billing_name = Column(String(100), nullable=False)
    billing_email = Column(String(255), nullable=False)
    billing_phone = Column(String(20), nullable=True)
    billing_address = Column(Text, nullable=False)
    billing_city = Column(String(100), nullable=False)
    billing_state = Column(String(100), nullable=False)
    billing_postal_code = Column(String(20), nullable=False)
    billing_country = Column(String(100), nullable=False)
    
    # معلومات الشحن
    shipping_name = Column(String(100), nullable=True)
    shipping_address = Column(Text, nullable=True)
    shipping_city = Column(String(100), nullable=True)
    shipping_state = Column(String(100), nullable=True)
    shipping_postal_code = Column(String(20), nullable=True)
    shipping_country = Column(String(100), nullable=True)
    
    # المبالغ
    subtotal = Column(Float, nullable=False)
    shipping_cost = Column(Float, default=0)
    tax_amount = Column(Float, default=0)
    discount_amount = Column(Float, default=0)
    total_amount = Column(Float, nullable=False)
    
    # العملة
    currency = Column(String(3), default="USD")
    exchange_rate = Column(Float, default=1.0)
    
    # حالة الطلب
    status = Column(
        Enum('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded', 
             name='order_status'), 
        default='pending'
    )
    
    # معلومات الدفع
    payment_method = Column(String(50), nullable=True)
    payment_status = Column(
        Enum('pending', 'paid', 'failed', 'refunded', name='payment_status'),
        default='pending'
    )
    payment_id = Column(String(255), nullable=True)  # معرف الدفع من المزود
    
    # ملاحظات
    customer_notes = Column(Text, nullable=True)
    admin_notes = Column(Text, nullable=True)
    
    # تواريخ التتبع
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    confirmed_at = Column(DateTime(timezone=True), nullable=True)
    shipped_at = Column(DateTime(timezone=True), nullable=True)
    delivered_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    # shipments = relationship("Shipment", back_populates="order", cascade="all, delete-orphan")  # معطل مؤقتاً

class OrderItem(Base):
    """عناصر الطلبات"""
    __tablename__ = "order_items"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # تفاصيل العنصر وقت الشراء
    product_name = Column(String(200), nullable=False)  # حفظ الاسم وقت الشراء
    product_sku = Column(String(100), nullable=False)   # حفظ SKU وقت الشراء
    product_image = Column(String(500), nullable=True)  # حفظ صورة المنتج
    
    # الكميات والأسعار
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)  # السعر وقت الشراء
    total_price = Column(Float, nullable=False)  # الكمية × السعر
    
    # خصائص المنتج
    color = Column(String(50), nullable=True)
    size = Column(String(20), nullable=True)
    customizations = Column(Text, nullable=True)  # تخصيصات العميل
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")

class CartItem(Base):
    """عناصر سلة التسوق"""
    __tablename__ = "cart_items"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # الكمية
    quantity = Column(Integer, nullable=False, default=1)
    
    # خصائص المنتج في السلة
    color = Column(String(50), nullable=True)
    size = Column(String(20), nullable=True)
    customizations = Column(Text, nullable=True)
    
    # تاريخ الإضافة
    added_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    user = relationship("User", back_populates="cart_items")
    product = relationship("Product", back_populates="cart_items")

class Review(Base):
    """تقييمات المنتجات"""
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # التقييم
    rating = Column(Integer, nullable=False)  # من 1 إلى 5
    title = Column(String(200), nullable=True)
    comment = Column(Text, nullable=True)
    
    # الموافقة
    is_approved = Column(Boolean, default=False)
    is_verified_purchase = Column(Boolean, default=False)
    
    # مفيدة/غير مفيدة
    helpful_count = Column(Integer, default=0)
    unhelpful_count = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    user = relationship("User", back_populates="reviews")
    product = relationship("Product", back_populates="reviews")

class WishlistItem(Base):
    """قائمة الرغبات"""
    __tablename__ = "wishlist_items"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    
    # ملاحظات شخصية
    notes = Column(Text, nullable=True)
    priority = Column(Integer, default=0)  # الأولوية في القائمة
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    user = relationship("User", back_populates="wishlist_items")
    product = relationship("Product", back_populates="wishlist_items")

class Article(Base):
    """نموذج المقالات"""
    __tablename__ = "articles"
    
    # الحقول الأساسية
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False, index=True)
    content = Column(Text, nullable=False)
    excerpt = Column(String(1000), nullable=True)  # مقتطف من المقال
    
    # تحديد المقال والSEO
    slug = Column(String(600), unique=True, index=True, nullable=False)
    featured_image = Column(String(500), nullable=True)
    
    # الكلمات المفتاحية والتصنيفات
    keywords = Column(Text, nullable=True)  # كلمات مفتاحية مفصولة بفواصل
    tags = Column(Text, nullable=True)  # علامات مفصولة بفواصل
    category = Column(String(100), nullable=True)  # تصنيف المقال
    
    # المرجع للمؤلف والمنتج (اختياري)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)  # ربط اختياري بالمنتج
    
    # نوع المحتوى وحالته
    is_ai_generated = Column(Boolean, default=False)  # هل تم إنشاؤه بالذكاء الاصطناعي
    is_published = Column(Boolean, default=False)     # هل هو منشور
    is_featured = Column(Boolean, default=False)      # هل هو مقال مميز
    
    # SEO
    meta_title = Column(String(60), nullable=True)
    meta_description = Column(String(160), nullable=True)
    
    # إحصائيات
    view_count = Column(Integer, default=0)           # عدد المشاهدات
    like_count = Column(Integer, default=0)           # عدد الإعجابات
    comment_count = Column(Integer, default=0)        # عدد التعليقات
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    published_at = Column(DateTime(timezone=True), nullable=True)
    
    # العلاقات
    author = relationship("User", back_populates="articles")
    product = relationship("Product", back_populates="articles")

# ==================== نماذج الوسائط ====================

class MediaFile(Base):
    """نموذج ملفات الوسائط (صور، فيديو، صوت)"""
    __tablename__ = "media_files"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الملف
    filename = Column(String(255), nullable=False, index=True)  # اسم الملف المحفوظ
    original_filename = Column(String(255), nullable=False)     # الاسم الأصلي
    file_path = Column(String(1000), nullable=False)           # مسار الملف
    file_type = Column(Enum('image', 'video', 'audio', 'other', name='file_type'), nullable=False)
    mime_type = Column(String(100), nullable=False)
    file_size = Column(Integer, nullable=False)                # الحجم بالبايت
    file_hash = Column(String(64), nullable=True)              # Hash للتحقق من التكرار
    
    # معلومات العرض
    width = Column(Integer, nullable=True)                     # عرض الصورة/الفيديو
    height = Column(Integer, nullable=True)                    # ارتفاع الصورة/الفيديو
    duration = Column(Float, nullable=True)                    # مدة الفيديو/الصوت بالثواني
    
    # تنظيم الملفات
    folder = Column(String(100), nullable=True, index=True)    # مجلد التخزين
    tags = Column(Text, nullable=True)                         # العلامات (JSON array)
    
    # المحتوى والوصف
    alt_text = Column(String(500), nullable=True)             # النص البديل للصور
    file_metadata = Column(Text, nullable=True)               # بيانات وصفية إضافية (JSON)
    
    # الحالة والتحسين
    is_optimized = Column(Boolean, default=False)             # هل تم تحسينه
    has_thumbnails = Column(Boolean, default=False)           # هل لديه صور مصغرة
    is_public = Column(Boolean, default=False)               # هل هو عام
    
    # التخزين والمعالجة
    processed_path = Column(String(1000), nullable=True)      # مسار النسخة المحسنة
    thumbnail_path = Column(String(1000), nullable=True)      # مسار الصورة المصغرة
    cdn_url = Column(String(1000), nullable=True)            # رابط CDN
    
    # معلومات المستخدم
    uploaded_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    uploader = relationship("User", back_populates="uploaded_media")
    
    # فهارس مفيدة
    __table_args__ = (
        {'mysql_engine': 'InnoDB'},
    )

class MediaFolder(Base):
    """نموذج مجلدات الوسائط"""
    __tablename__ = "media_folders"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات المجلد
    name = Column(String(100), nullable=False)
    path = Column(String(500), nullable=False, unique=True)
    parent_path = Column(String(500), nullable=True)
    
    # إحصائيات
    file_count = Column(Integer, default=0)
    total_size = Column(Integer, default=0)  # الحجم الإجمالي بالبايت
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SavedSearchFilter(Base):
    """نموذج الفلاتر المحفوظة للبحث"""
    __tablename__ = "saved_search_filters"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الفلتر
    name = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=True)
    options = Column(Text, nullable=False)  # JSON string containing filter options
    
    # إعدادات الفلتر
    is_default = Column(Boolean, default=False)
    is_public = Column(Boolean, default=False)
    usage_count = Column(Integer, default=0)
    
    # معلومات المستخدم
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # يمكن أن يكون للعميل أو الأدمن
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_used = Column(DateTime(timezone=True), nullable=True)

class SearchQuery(Base):
    """نموذج استعلامات البحث"""
    __tablename__ = "search_queries"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # نص الاستعلام
    query = Column(String(500), nullable=False, index=True)
    
    # نوع البحث
    search_type = Column(String(50), nullable=False, default='all')  # all, products, articles, users
    
    # الفلاتر المطبقة
    filters = Column(Text, nullable=True)  # JSON string
    
    # نتائج البحث
    results_count = Column(Integer, default=0)
    execution_time = Column(Float, default=0.0)  # وقت التنفيذ بالثواني
    
    # معلومات المستخدم
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    session_id = Column(String(100), nullable=True)
    ip_address = Column(String(45), nullable=True)
    user_agent = Column(Text, nullable=True)
    
    # مصدر البحث
    source = Column(String(50), default='web')  # web, mobile, api
    
    # إحصائيات إضافية
    clicked_results = Column(Integer, default=0)
    saved_results = Column(Boolean, default=False)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # العلاقات
    # user = relationship("User", back_populates="search_queries")  # معطل مؤقتاً

class SearchAnalytics(Base):
    """نموذج تحليلات البحث"""
    __tablename__ = "search_analytics"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات الفترة الزمنية
    period_type = Column(String(20), nullable=False)  # daily, weekly, monthly
    period_date = Column(DateTime(timezone=True), nullable=False)
    
    # إحصائيات عامة
    total_searches = Column(Integer, default=0)
    unique_queries = Column(Integer, default=0)
    avg_results_per_search = Column(Float, default=0.0)
    avg_execution_time = Column(Float, default=0.0)
    
    # إحصائيات حسب النوع
    product_searches = Column(Integer, default=0)
    article_searches = Column(Integer, default=0)
    user_searches = Column(Integer, default=0)
    
    # الأكثر بحثاً
    top_queries = Column(Text, nullable=True)  # JSON array
    
    # أكثر النتائج النقر عليها
    top_clicked_results = Column(Text, nullable=True)  # JSON array
    
    # معدلات التحويل
    search_to_purchase_rate = Column(Float, default=0.0)
    search_to_contact_rate = Column(Float, default=0.0)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SearchSuggestion(Base):
    """نموذج اقتراحات البحث"""
    __tablename__ = "search_suggestions"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # نص الاقتراح
    suggestion = Column(String(200), nullable=False, index=True)
    
    # النوع والفئة
    suggestion_type = Column(String(50), nullable=False)  # product, article, user, category, tag
    category = Column(String(100), nullable=True)
    
    # الإحصائيات
    usage_count = Column(Integer, default=0)
    success_rate = Column(Float, default=0.0)  # نسبة النقرات الناجحة
    
    # الترجيف (الوزن)
    weight = Column(Float, default=1.0)
    
    # الحالة
    is_active = Column(Boolean, default=True)
    is_trending = Column(Boolean, default=False)
    
    # ارتباط المحتوى
    related_id = Column(Integer, nullable=True)  # معرف المحتوى المرتبط
    related_table = Column(String(50), nullable=True)  # اسم الجدول
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class SearchExport(Base):
    """نموذج تصديرات البحث"""
    __tablename__ = "search_exports"
    
    # المعرف الأساسي
    id = Column(Integer, primary_key=True, index=True)
    
    # معلومات التصدير
    query_id = Column(Integer, ForeignKey("search_queries.id"), nullable=True)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_format = Column(String(20), nullable=False)  # csv, json, excel
    
    # إعدادات التصدير
    fields = Column(Text, nullable=True)  # JSON array of fields to export
    
    # معلومات الملف
    file_size = Column(Integer, default=0)  # بالبايت
    record_count = Column(Integer, default=0)
    
    # معلومات المستخدم
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # حالة التصدير
    status = Column(String(20), default='pending')  # pending, processing, completed, failed
    download_count = Column(Integer, default=0)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    expires_at = Column(DateTime(timezone=True), nullable=True)

# ==================== نماذج الطلبات المزدوجة (جملة + قطاعي) ====================

class WholesaleCustomer(Base):
    """نموذج عملاء الجملة"""
    __tablename__ = "wholesale_customers"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # معلومات الشركة
    company_name = Column(String(200), nullable=False)
    company_registration = Column(String(100), nullable=True)  # رقم السجل التجاري
    tax_number = Column(String(100), nullable=True)           # الرقم الضريبي
    business_license = Column(String(255), nullable=True)     # رخصة العمل
    
    # معلومات الاتصال التجاري
    business_phone = Column(String(20), nullable=True)
    business_email = Column(String(255), nullable=True)
    business_address = Column(Text, nullable=True)
    
    # نوع النشاط وحجمه
    business_type = Column(String(100), nullable=True)        # متجر، موزع، etc
    business_size = Column(String(50), nullable=True)         # صغير، متوسط، كبير
    annual_revenue = Column(Float, nullable=True)             # الإيرادات السنوية
    
    # معلومات ائتمانية
    credit_limit = Column(Float, default=0.0)                 # حد الائتمان
    credit_balance = Column(Float, default=0.0)               # الرصيد الحالي
    payment_terms = Column(String(50), default="net_30")      # شروط الدفع
    credit_rating = Column(Enum('A', 'B', 'C', 'D', 'E', name='credit_rating'), default='C')
    
    # حالات التصنيف
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    verification_date = Column(DateTime(timezone=True), nullable=True)
    
    # معلومات إضافية
    notes = Column(Text, nullable=True)                       # ملاحظات إدارية
    referred_by = Column(String(100), nullable=True)          # المحيل
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    # user = relationship("User", back_populates="wholesale_account")  # معطل مؤقتاً
    # orders = relationship("Order", back_populates="wholesale_customer")  # معطل مؤقتاً
    # credit_transactions = relationship("CreditTransaction", back_populates="customer")  # معطل مؤقتاً

class PricingTier(Base):
    """نموذج مستويات التسعير"""
    __tablename__ = "pricing_tiers"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    
    # النطاق الكمي
    min_quantity = Column(Integer, nullable=False)
    max_quantity = Column(Integer, nullable=True)  # null يعني غير محدود
    
    # النسبة المئوية للخصم
    discount_percentage = Column(Float, nullable=False)  # من 0 إلى 100
    
    # نوع العميل المستهدف
    customer_type = Column(Enum('retail', 'wholesale', 'vip', 'all', name='customer_type'), default='all')
    
    # العملة
    currency = Column(String(3), default="USD")
    
    # حالة التفعيل
    is_active = Column(Boolean, default=True)
    priority = Column(Integer, default=0)  # لترتيب الأولوية
    
    # تاريخ النفاذ
    effective_from = Column(DateTime(timezone=True), nullable=True)
    effective_to = Column(DateTime(timezone=True), nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class OrderType(Base):
    """نموذج أنواع الطلبات"""
    __tablename__ = "order_types"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), nullable=False)  # retail, wholesale, bulk
    display_name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    
    # إعدادات خاصة بالنوع
    min_order_amount = Column(Float, default=0.0)
    max_order_amount = Column(Float, nullable=True)
    requires_approval = Column(Boolean, default=False)
    approval_threshold = Column(Float, nullable=True)
    
    # إعدادات الدفع
    payment_methods = Column(Text, nullable=True)  # JSON array
    requires_deposit = Column(Boolean, default=False)
    deposit_percentage = Column(Float, default=0.0)
    
    # إعدادات الشحن
    free_shipping_threshold = Column(Float, nullable=True)
    shipping_methods = Column(Text, nullable=True)  # JSON array
    
    # الحالة
    is_active = Column(Boolean, default=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class OrderApproval(Base):
    """نموذج موافقات الطلبات الكبيرة"""
    __tablename__ = "order_approvals"
    
    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=False)
    
    # معلومات الموافقة
    approval_type = Column(Enum('financial_limit', 'credit_limit', 'bulk_discount', 'custom_terms', name='approval_type'), nullable=False)
    amount = Column(Float, nullable=False)  # المبلغ المطلوب الموافقة عليه
    
    # حالة الموافقة
    status = Column(Enum('pending', 'approved', 'rejected', name='approval_status'), default='pending')
    
    # معلومات الموافق
    requested_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # التوقيتات والملاحظات
    requested_at = Column(DateTime(timezone=True), server_default=func.now())
    approved_at = Column(DateTime(timezone=True), nullable=True)
    approval_notes = Column(Text, nullable=True)
    rejection_reason = Column(Text, nullable=True)

class CreditTransaction(Base):
    """نموذج معاملات الائتمان لعملاء الجملة"""
    __tablename__ = "credit_transactions"
    
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(Integer, ForeignKey("wholesale_customers.id"), nullable=False)
    
    # نوع المعاملة
    transaction_type = Column(Enum('payment', 'charge', 'refund', 'adjustment', name='transaction_type'), nullable=False)
    amount = Column(Float, nullable=False)  # المبلغ (موجب للدفع، سالب للشحن)
    
    # المرجع
    order_id = Column(Integer, ForeignKey("orders.id"), nullable=True)
    reference_number = Column(String(100), nullable=True)  # رقم المرجع
    
    # الوصف والملاحظات
    description = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    processed_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    # العلاقات
    # customer = relationship("WholesaleCustomer", back_populates="credit_transactions")  # معطل مؤقتاً
    # order = relationship("Order")  # معطل مؤقتاً

class Currency(Base):
    """نموذج العملات المدعومة"""
    __tablename__ = "currencies"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(3), unique=True, nullable=False)  # USD, EUR, SAR, AED
    name = Column(String(100), nullable=False)
    symbol = Column(String(10), nullable=False)
    
    # أسعار الصرف
    exchange_rate = Column(Float, nullable=False, default=1.0)  # مقابل الدولار الأمريكي
    last_updated = Column(DateTime(timezone=True), server_default=func.now())
    
    # إعدادات العرض
    decimal_places = Column(Integer, default=2)
    thousand_separator = Column(String(1), default=",")
    decimal_separator = Column(String(1), default=".")
    
    # الحالة
    is_active = Column(Boolean, default=True)
    is_default = Column(Boolean, default=False)  # العملة الافتراضية
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class BulkDiscount(Base):
    """نموذج خصومات الكمية"""
    __tablename__ = "bulk_discounts"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    
    # نطاق الكمية
    min_quantity = Column(Integer, nullable=False)
    max_quantity = Column(Integer, nullable=True)  # null يعني غير محدود
    
    # المنتج أو الفئة المستهدفة
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    category_id = Column(Integer, nullable=True)
    
    # نوع الخصم
    discount_type = Column(Enum('percentage', 'fixed', name='discount_type'), nullable=False)
    discount_value = Column(Float, nullable=False)  # القيمة أو النسبة
    
    # العملة
    currency = Column(String(3), default="USD")
    
    # تاريخ النفاذ
    valid_from = Column(DateTime(timezone=True), nullable=True)
    valid_to = Column(DateTime(timezone=True), nullable=True)
    
    # الحالة
    is_active = Column(Boolean, default=True)
    is_stackable = Column(Boolean, default=False)  # هل يمكن دمجه مع خصومات أخرى
    
    # التواريخ
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # العلاقات
    product = relationship("Product")

# العلاقات المضافة ديناميكياً معطلة مؤقتاً لتجنب مشاكل SQLAlchemy
# User.search_queries = relationship("SearchQuery", back_populates="user", cascade="all, delete-orphan")
# User.wholesale_account = relationship("WholesaleCustomer", back_populates="user", uselist=False, cascade="all, delete-orphan")