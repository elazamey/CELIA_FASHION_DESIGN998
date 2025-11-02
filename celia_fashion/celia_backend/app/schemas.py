"""
نماذج Pydantic للتحقق من البيانات وإرسالها
تحكم في شكل البيانات المدخلة والمخرجة من الـ API
"""

from pydantic import BaseModel, EmailStr, validator, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from decimal import Decimal
import uuid

# ==================== نماذج المستخدمين ====================

class UserBase(BaseModel):
    """الخصائص الأساسية للمستخدم"""
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    
    # معلومات العنوان
    address_line1: Optional[str] = Field(None, max_length=255)
    address_line2: Optional[str] = Field(None, max_length=255)
    city: Optional[str] = Field(None, max_length=100)
    state: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    country: Optional[str] = Field(None, max_length=100)
    
    # معلومات الملف الشخصي
    profile_image: Optional[str] = None
    date_of_birth: Optional[datetime] = None
    gender: Optional[str] = Field(None, pattern="^(male|female)$")
    newsletter_subscribed: Optional[bool] = False

class UserCreate(UserBase):
    """تسجيل مستخدم جديد"""
    password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'password' in values and v != values['password']:
            raise ValueError('كلمات المرور غير متطابقة')
        return v

class UserLogin(BaseModel):
    """تسجيل الدخول"""
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    """تحديث بيانات المستخدم"""
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, max_length=20)
    address_line1: Optional[str] = Field(None, max_length=255)
    address_line2: Optional[str] = Field(None, max_length=255)
    city: Optional[str] = Field(None, max_length=100)
    state: Optional[str] = Field(None, max_length=100)
    postal_code: Optional[str] = Field(None, max_length=20)
    country: Optional[str] = Field(None, max_length=100)
    profile_image: Optional[str] = None
    date_of_birth: Optional[datetime] = None
    gender: Optional[str] = Field(None, pattern="^(male|female)$")
    newsletter_subscribed: Optional[bool] = None

class UserResponse(UserBase):
    """استجابة بيانات المستخدم"""
    id: int
    is_active: bool
    is_verified: bool
    is_admin: bool
    created_at: datetime
    last_login: Optional[datetime]
    
    class Config:
        from_attributes = True

class UserProfile(UserResponse):
    """ملف المستخدم الشخصي"""
    order_count: int = 0
    total_spent: float = 0.0

# ==================== نماذج الفئات ====================

class CategoryBase(BaseModel):
    """الخصائص الأساسية للفئة"""
    name: str = Field(..., min_length=2, max_length=100)
    description: Optional[str] = None
    image: Optional[str] = None
    is_active: Optional[bool] = True

class CategoryCreate(CategoryBase):
    """إنشاء فئة جديدة"""
    slug: str = Field(..., min_length=2, max_length=120)
    
    @validator('slug')
    def slug_format(cls, v):
        import re
        if not re.match(r'^[a-z0-9-]+$', v):
            raise ValueError('الـ slug يجب أن يحتوي على أحرف صغيرة وأرقام وشرطات فقط')
        return v

class CategoryUpdate(BaseModel):
    """تحديث الفئة"""
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    description: Optional[str] = None
    image: Optional[str] = None
    is_active: Optional[bool] = None

class CategoryResponse(CategoryBase):
    """استجابة بيانات الفئة"""
    id: int
    slug: str
    product_count: int = 0
    
    class Config:
        from_attributes = True

# ==================== نماذج المنتجات ====================

class ProductBase(BaseModel):
    """الخصائص الأساسية للمنتج"""
    name: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=10)
    short_description: Optional[str] = Field(None, max_length=500)
    
    # الأسعار
    price: float = Field(..., gt=0)
    compare_at_price: Optional[float] = Field(None, gt=0)
    currency: Optional[str] = Field("USD", max_length=3)
    
    # المخزون
    sku: str = Field(..., min_length=3, max_length=100)
    quantity: int = Field(..., ge=0)
    min_stock_level: Optional[int] = Field(10, ge=0)
    
    # خصائص المنتج
    brand: Optional[str] = Field(None, max_length=100)
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)
    material: Optional[str] = Field(None, max_length=100)
    weight: Optional[float] = Field(None, gt=0)
    
    # الصور
    main_image: str
    gallery_images: Optional[List[str]] = None
    
    # حالات
    is_active: Optional[bool] = True
    is_featured: Optional[bool] = False

class ProductCreate(ProductBase):
    """إنشاء منتج جديد"""
    slug: str = Field(..., min_length=2, max_length=220)
    category_ids: Optional[List[int]] = []
    
    @validator('slug')
    def slug_format(cls, v):
        import re
        if not re.match(r'^[a-z0-9-]+$', v):
            raise ValueError('الـ slug يجب أن يحتوي على أحرف صغيرة وأرقام وشرطات فقط')
        return v
    
    @validator('gallery_images', pre=True)
    def parse_gallery_images(cls, v):
        if isinstance(v, str):
            # تحويل من JSON string إلى list
            import json
            try:
                return json.loads(v)
            except:
                return []
        return v if v else []

class ProductUpdate(BaseModel):
    """تحديث المنتج"""
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    description: Optional[str] = Field(None, min_length=10)
    short_description: Optional[str] = Field(None, max_length=500)
    price: Optional[float] = Field(None, gt=0)
    compare_at_price: Optional[float] = Field(None, gt=0)
    sku: Optional[str] = Field(None, min_length=3, max_length=100)
    quantity: Optional[int] = Field(None, ge=0)
    brand: Optional[str] = Field(None, max_length=100)
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)
    material: Optional[str] = Field(None, max_length=100)
    weight: Optional[float] = Field(None, gt=0)
    main_image: Optional[str] = None
    gallery_images: Optional[List[str]] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None
    category_ids: Optional[List[int]] = None

class ProductResponse(ProductBase):
    """استجابة بيانات المنتج"""
    id: int
    slug: str
    avg_rating: float = 0.0
    review_count: int = 0
    is_in_stock: bool = True
    discount_percentage: float = 0.0
    created_at: datetime
    updated_at: datetime
    categories: List[CategoryResponse] = []
    
    class Config:
        from_attributes = True

class ProductListResponse(BaseModel):
    """استجابة قائمة المنتجات"""
    products: List[ProductResponse]
    total: int
    page: int
    per_page: int
    total_pages: int

# ==================== نماذج الطلبات ====================

class OrderItemBase(BaseModel):
    """عنصر الطلب"""
    product_id: int
    quantity: int = Field(..., gt=0)
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)
    customizations: Optional[str] = None

class OrderItemCreate(OrderItemBase):
    """إنشاء عنصر طلب"""

class OrderItemResponse(BaseModel):
    """استجابة عنصر الطلب"""
    id: int
    product_name: str
    product_sku: str
    product_image: Optional[str]
    quantity: int
    unit_price: float
    total_price: float
    color: Optional[str]
    size: Optional[str]
    
    class Config:
        from_attributes = True

class OrderBase(BaseModel):
    """الخصائص الأساسية للطلب"""
    # معلومات الفوترة
    billing_name: str = Field(..., min_length=2, max_length=100)
    billing_email: EmailStr
    billing_phone: Optional[str] = Field(None, max_length=20)
    billing_address: str = Field(..., min_length=5)
    billing_city: str = Field(..., min_length=2, max_length=100)
    billing_state: str = Field(..., min_length=2, max_length=100)
    billing_postal_code: str = Field(..., min_length=2, max_length=20)
    billing_country: str = Field(..., min_length=2, max_length=100)
    
    # معلومات الشحن
    shipping_name: Optional[str] = Field(None, min_length=2, max_length=100)
    shipping_address: Optional[str] = None
    shipping_city: Optional[str] = Field(None, min_length=2, max_length=100)
    shipping_state: Optional[str] = Field(None, min_length=2, max_length=100)
    shipping_postal_code: Optional[str] = Field(None, min_length=2, max_length=20)
    shipping_country: Optional[str] = Field(None, min_length=2, max_length=100)
    
    # ملاحظات
    customer_notes: Optional[str] = None

class OrderCreate(OrderBase):
    """إنشاء طلب جديد"""
    items: List[OrderItemCreate]
    
    @validator('shipping_name')
    def validate_shipping(cls, v, values):
        # إذا لم يتم توفير معلومات الشحن، استخدم معلومات الفوترة
        if not v:
            return values.get('billing_name')
        return v

class OrderUpdate(BaseModel):
    """تحديث الطلب"""
    status: Optional[str] = Field(None, pattern="^(pending|confirmed|processing|shipped|delivered|cancelled|refunded)$")
    admin_notes: Optional[str] = None
    payment_status: Optional[str] = Field(None, pattern="^(pending|paid|failed|refunded)$")

class OrderResponse(OrderBase):
    """استجابة بيانات الطلب"""
    id: int
    order_number: str
    subtotal: float
    shipping_cost: float
    tax_amount: float
    discount_amount: float
    total_amount: float
    currency: str
    status: str
    payment_status: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemResponse] = []
    
    class Config:
        from_attributes = True

class OrderListResponse(BaseModel):
    """استجابة قائمة الطلبات"""
    orders: List[OrderResponse]
    total: int
    page: int
    per_page: int
    total_pages: int

# ==================== نماذج سلة التسوق ====================

class CartItemBase(BaseModel):
    """عنصر السلة"""
    product_id: int
    quantity: int = Field(1, gt=0)
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)
    customizations: Optional[str] = None

class CartItemCreate(CartItemBase):
    """إضافة عنصر للسلة"""

class CartItemUpdate(BaseModel):
    """تحديث عنصر السلة"""
    quantity: Optional[int] = Field(None, gt=0)
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)
    customizations: Optional[str] = None

class CartItemResponse(BaseModel):
    """استجابة عنصر السلة"""
    id: int
    quantity: int
    added_at: datetime
    updated_at: datetime
    product: ProductResponse
    
    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    """استجابة السلة كاملة"""
    items: List[CartItemResponse]
    total_items: int
    subtotal: float
    total: float

# ==================== نماذج التقييمات ====================

class ReviewBase(BaseModel):
    """التقييمات"""
    product_id: int
    rating: int = Field(..., ge=1, le=5)
    title: Optional[str] = Field(None, max_length=200)
    comment: Optional[str] = None

class ReviewCreate(ReviewBase):
    """إنشاء تقييم"""

class ReviewResponse(BaseModel):
    """استجابة التقييم"""
    id: int
    rating: int
    title: Optional[str]
    comment: Optional[str]
    is_approved: bool
    is_verified_purchase: bool
    helpful_count: int
    unhelpful_count: int
    created_at: datetime
    user: UserResponse
    
    class Config:
        from_attributes = True

# ==================== نماذج عامة ====================

class Token(BaseModel):
    """رمز المصادقة"""
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class TokenData(BaseModel):
    """بيانات الرمز"""
    email: Optional[str] = None
    user_id: Optional[int] = None

class PasswordChange(BaseModel):
    """تغيير كلمة المرور"""
    current_password: str
    new_password: str = Field(..., min_length=8)
    confirm_password: str
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('كلمات المرور الجديدة غير متطابقة')
        return v

class PasswordReset(BaseModel):
    """إعادة تعيين كلمة المرور"""
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    """تأكيد إعادة تعيين كلمة المرور"""
    token: str
    new_password: str = Field(..., min_length=8)
    confirm_password: str
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('كلمات المرور غير متطابقة')
        return v

class SearchResponse(BaseModel):
    """استجابة البحث"""
    products: List[ProductResponse] = []
    categories: List[CategoryResponse] = []
    total: int

# ==================== نماذج الذكاء الاصطناعي ====================

class AIRecommendation(BaseModel):
    """توصية الذكاء الاصطناعي"""
    product_id: int
    score: float
    reason: str

class AIRecommendationResponse(BaseModel):
    """استجابة توصيات الذكاء الاصطناعي"""
    recommendations: List[AIRecommendation]
    total: int

class AIAnalysisRequest(BaseModel):
    """طلب تحليل الذكاء الاصطناعي"""
    text: Optional[str] = None
    image_url: Optional[str] = None
    analysis_type: str = Field(..., pattern="^(style|color|trend|recommendation)$")

# ==================== نماذج المقالات ====================

class ArticleBase(BaseModel):
    """الخصائص الأساسية للمقال"""
    title: str = Field(..., min_length=3, max_length=200)
    slug: Optional[str] = Field(None, max_length=220)
    content: str = Field(..., min_length=10)
    excerpt: Optional[str] = Field(None, max_length=500)
    
    # معلومات المقال
    author_id: int
    category_id: Optional[int] = None
    tags: Optional[List[str]] = []
    
    # حالة المقال
    is_published: Optional[bool] = False
    is_featured: Optional[bool] = False
    status: Optional[str] = Field("draft", pattern="^(draft|published|archived)$")
    
    # SEO metadata
    meta_title: Optional[str] = Field(None, max_length=200)
    meta_description: Optional[str] = Field(None, max_length=500)
    meta_keywords: Optional[List[str]] = []
    
    # المحتوى المولد بالذكاء الاصطناعي
    ai_generated_summary: Optional[str] = None
    ai_generated_tags: Optional[List[str]] = []
    ai_sentiment_score: Optional[float] = Field(None, ge=-1.0, le=1.0)
    ai_reading_time: Optional[int] = Field(None, ge=0)
    
    # الوسائط
    featured_image: Optional[str] = None
    gallery_images: Optional[List[str]] = []
    
    # إحصائيات
    view_count: Optional[int] = Field(0, ge=0)
    like_count: Optional[int] = Field(0, ge=0)
    share_count: Optional[int] = Field(0, ge=0)

class ArticleCreate(ArticleBase):
    """إنشاء مقال جديد"""
    
    @validator('slug', pre=True, always=True)
    def generate_slug(cls, v, values):
        """توليد slug تلقائياً من العنوان إذا لم يتم توفيره"""
        if not v and 'title' in values:
            import re
            # تحويل العنوان إلى slug
            title = values['title']
            slug = re.sub(r'[^\w\s-]', '', title).strip().lower()
            slug = re.sub(r'[-\s]+', '-', slug)
            return slug
        return v

class ArticleUpdate(BaseModel):
    """تحديث المقال"""
    title: Optional[str] = Field(None, min_length=3, max_length=200)
    slug: Optional[str] = Field(None, max_length=220)
    content: Optional[str] = Field(None, min_length=10)
    excerpt: Optional[str] = Field(None, max_length=500)
    
    # معلومات المقال
    category_id: Optional[int] = None
    tags: Optional[List[str]] = None
    
    # حالة المقال
    is_published: Optional[bool] = None
    is_featured: Optional[bool] = None
    status: Optional[str] = Field(None, pattern="^(draft|published|archived)$")
    
    # SEO metadata
    meta_title: Optional[str] = Field(None, max_length=200)
    meta_description: Optional[str] = Field(None, max_length=500)
    meta_keywords: Optional[List[str]] = None
    
    # المحتوى المولد بالذكاء الاصطناعي
    ai_generated_summary: Optional[str] = None
    ai_generated_tags: Optional[List[str]] = None
    ai_sentiment_score: Optional[float] = Field(None, ge=-1.0, le=1.0)
    ai_reading_time: Optional[int] = Field(None, ge=0)
    
    # الوسائط
    featured_image: Optional[str] = None
    gallery_images: Optional[List[str]] = None
    
    # إحصائيات
    view_count: Optional[int] = Field(None, ge=0)
    like_count: Optional[int] = Field(None, ge=0)
    share_count: Optional[int] = Field(None, ge=0)

class Article(ArticleBase):
    """استجابة بيانات المقال الكاملة"""
    id: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime] = None
    
    # معلومات إضافية من قاعدة البيانات
    word_count: int = 0
    comment_count: int = 0
    
    # بيانات الكاتب
    author: Optional[UserResponse] = None
    
    # بيانات الفئة
    category: Optional[CategoryResponse] = None
    
    # إشعارات وتوصيات الذكاء الاصطناعي
    ai_insights: Optional[Dict[str, Any]] = None
    ai_recommendations: Optional[List[str]] = []
    ai_content_suggestions: Optional[List[str]] = []
    
    # محتوى مولد بالذكاء الاصطناعي إضافي
    ai_generated_content: Optional[str] = None
    ai_key_points: Optional[List[str]] = []
    ai_related_articles: Optional[List[int]] = []
    
    # تحليل المحتوى
    content_analysis: Optional[Dict[str, Any]] = None
    readability_score: Optional[float] = None
    seo_score: Optional[float] = None
    
    class Config:
        from_attributes = True

class ArticleList(BaseModel):
    """استجابة قائمة المقالات مع الترقيم"""
    articles: List[Article]
    total: int
    page: int
    per_page: int
    total_pages: int
    
    # إحصائيات إضافية
    total_views: int = 0
    total_likes: int = 0
    featured_count: int = 0
    published_count: int = 0
    
    # الفلاتر المطبقة
    filters_applied: Optional[Dict[str, Any]] = None

class ArticleSummary(BaseModel):
    """ملخص المقال للاستخدام في القوائم"""
    id: int
    title: str
    slug: str
    excerpt: Optional[str]
    featured_image: Optional[str]
    is_published: bool
    is_featured: bool
    
    # الكاتب
    author_name: str
    author_id: int
    
    # الفئة
    category_name: Optional[str] = None
    category_id: Optional[int] = None
    
    # التواريخ
    created_at: datetime
    published_at: Optional[datetime] = None
    
    # الإحصائيات
    view_count: int = 0
    like_count: int = 0
    comment_count: int = 0
    word_count: int = 0
    
    # المحتوى المولد بالذكاء الاصطناعي
    ai_reading_time: Optional[int] = None
    ai_generated_tags: Optional[List[str]] = []
    ai_sentiment_score: Optional[float] = None
    
    class Config:
        from_attributes = True

class ArticleListResponse(BaseModel):
    """استجابة قائمة المقالات المبسطة"""
    articles: List[ArticleSummary]
    total: int
    page: int
    per_page: int
    total_pages: int
    
    # فلاتر وتصفية
    categories: Optional[List[CategoryResponse]] = []
    tags: Optional[List[str]] = []
    authors: Optional[List[UserResponse]] = []
    
    # إحصائيات عامة
    most_viewed: Optional[List[ArticleSummary]] = []
    most_liked: Optional[List[ArticleSummary]] = []
    featured_articles: Optional[List[ArticleSummary]] = []

class ArticleAnalytics(BaseModel):
    """تحليلات المقال"""
    article_id: int
    total_views: int
    total_likes: int
    total_shares: int
    total_comments: int
    average_reading_time: float
    bounce_rate: float
    conversion_rate: float
    
    # تحليلات الذكاء الاصطناعي
    ai_engagement_score: float
    ai_content_quality_score: float
    ai_seo_optimization_score: float
    ai_sentiment_trend: float
    
    # تحليلات زمنية
    views_by_day: Optional[Dict[str, int]] = None
    views_by_hour: Optional[Dict[str, int]] = None
    top_traffic_sources: Optional[List[Dict[str, Any]]] = None
    
    # مقارنات
    previous_period_views: Optional[int] = None
    growth_rate: Optional[float] = None
    performance_vs_average: Optional[float] = None

# ==================== نماذج إشعارات الذكاء الاصطناعي للمقالات ====================

class ArticleAINotification(BaseModel):
    """إشعار ذكاء اصطناعي للمقال"""
    type: str = Field(..., pattern="^(performance|content|seo|engagement|trend)$")
    title: str
    message: str
    priority: str = Field("medium", pattern="^(low|medium|high|critical)$")
    action_required: bool = False
    suggested_action: Optional[str] = None
    impact_score: float = Field(..., ge=0.0, le=10.0)
    created_at: datetime

class ArticleNotificationResponse(BaseModel):
    """استجابة إشعارات الذكاء الاصطناعي"""
    notifications: List[ArticleAINotification]
    total_unread: int
    high_priority_count: int
    last_updated: datetime
    
    class Config:
        from_attributes = True

# ==================== نماذج الأدمن ====================

class AdminUser(BaseModel):
    """نموذج بيانات الأدمن"""
    id: int
    email: EmailStr
    full_name: str
    admin_role: Optional[str] = Field(None, pattern="^(admin|moderator|editor|viewer)$")
    admin_permissions: Optional[List[str]] = []
    is_active: bool
    is_verified: bool
    is_admin: bool
    created_at: datetime
    last_login: Optional[datetime]
    banned_at: Optional[datetime]
    ban_reason: Optional[str]
    order_count: int = 0
    total_spent: float = 0.0
    
    class Config:
        from_attributes = True

class AdminUserUpdate(BaseModel):
    """تحديث بيانات الأدمن"""
    admin_role: Optional[str] = Field(None, pattern="^(admin|moderator|editor|viewer)$")
    admin_permissions: Optional[List[str]] = []
    is_active: Optional[bool] = None
    is_admin: Optional[bool] = None
    ban_reason: Optional[str] = Field(None, max_length=500)

class UserManagement(BaseModel):
    """إدارة المستخدمين"""
    id: int
    email: str
    full_name: str
    admin_role: Optional[str]
    is_active: bool
    is_verified: bool
    is_admin: bool
    created_at: datetime
    last_login: Optional[datetime]
    banned_at: Optional[datetime]
    ban_reason: Optional[str]
    order_count: int
    total_spent: float
    recent_orders: int = 0
    last_order_date: Optional[datetime]
    
    class Config:
        from_attributes = True

class AdminStats(BaseModel):
    """إحصائيات الأدمن"""
    total_users: int
    active_users: int
    banned_users: int
    total_products: int
    low_stock_products: int
    out_of_stock_products: int
    total_orders: int
    pending_orders: int
    processing_orders: int
    shipped_orders: int
    delivered_orders: int
    cancelled_orders: int
    total_revenue: float
    monthly_revenue: float
    daily_revenue: float
    total_articles: int
    published_articles: int
    draft_articles: int
    average_order_value: float
    conversion_rate: float
    top_selling_products: List[Dict[str, Any]] = []
    recent_activities: List[Dict[str, Any]] = []
    user_growth_rate: float
    revenue_growth_rate: float

class AdminDashboard(BaseModel):
    """لوحة تحكم الأدمن"""
    stats: AdminStats
    quick_actions: List[Dict[str, Any]] = []
    recent_orders: List[OrderResponse] = []
    low_stock_alerts: List[ProductResponse] = []
    recent_users: List[UserManagement] = []
    recent_articles: List[Dict[str, Any]] = []
    system_health: Dict[str, Any] = {}

class ProductManagement(BaseModel):
    """إدارة المنتجات للأدمن"""
    id: int
    name: str
    sku: str
    price: float
    quantity: int
    is_active: bool
    is_featured: bool
    created_at: datetime
    updated_at: datetime
    sales_count: int
    revenue: float
    view_count: int
    avg_rating: float
    review_count: int
    low_stock: bool
    out_of_stock: bool
    
    class Config:
        from_attributes = True

class ProductManagementCreate(BaseModel):
    """إنشاء منتج جديد - نسخة الأدمن"""
    name: str = Field(..., min_length=2, max_length=200)
    slug: str = Field(..., min_length=2, max_length=220)
    description: str = Field(..., min_length=10)
    short_description: Optional[str] = Field(None, max_length=500)
    price: float = Field(..., gt=0)
    compare_at_price: Optional[float] = Field(None, gt=0)
    cost_price: Optional[float] = Field(None, gt=0)
    sku: str = Field(..., min_length=3, max_length=100)
    quantity: int = Field(..., ge=0)
    min_stock_level: Optional[int] = Field(10, ge=0)
    brand: Optional[str] = Field(None, max_length=100)
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)
    material: Optional[str] = Field(None, max_length=100)
    weight: Optional[float] = Field(None, gt=0)
    main_image: str
    gallery_images: Optional[List[str]] = []
    category_ids: List[int] = []
    is_active: Optional[bool] = True
    is_featured: Optional[bool] = False
    requires_shipping: Optional[bool] = True
    meta_title: Optional[str] = Field(None, max_length=60)
    meta_description: Optional[str] = Field(None, max_length=160)

class ProductManagementUpdate(BaseModel):
    """تحديث المنتج - نسخة الأدمن"""
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    slug: Optional[str] = Field(None, min_length=2, max_length=220)
    description: Optional[str] = Field(None, min_length=10)
    short_description: Optional[str] = Field(None, max_length=500)
    price: Optional[float] = Field(None, gt=0)
    compare_at_price: Optional[float] = Field(None, gt=0)
    cost_price: Optional[float] = Field(None, gt=0)
    sku: Optional[str] = Field(None, min_length=3, max_length=100)
    quantity: Optional[int] = Field(None, ge=0)
    min_stock_level: Optional[int] = Field(None, ge=0)
    brand: Optional[str] = Field(None, max_length=100)
    color: Optional[str] = Field(None, max_length=50)
    size: Optional[str] = Field(None, max_length=20)
    material: Optional[str] = Field(None, max_length=100)
    weight: Optional[float] = Field(None, gt=0)
    main_image: Optional[str]
    gallery_images: Optional[List[str]] = []
    category_ids: Optional[List[int]] = []
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None
    requires_shipping: Optional[bool] = None
    meta_title: Optional[str] = Field(None, max_length=60)
    meta_description: Optional[str] = Field(None, max_length=160)

class ArticleManagement(BaseModel):
    """إدارة المقالات للأدمن"""
    id: int
    title: str
    slug: str
    is_published: bool
    is_featured: bool
    is_ai_generated: bool
    author_id: int
    author_name: str
    view_count: int
    like_count: int
    comment_count: int
    created_at: datetime
    updated_at: datetime
    published_at: Optional[datetime]
    word_count: int
    ai_sentiment_score: Optional[float]
    ai_reading_time: Optional[int]
    
    class Config:
        from_attributes = True

class ArticleManagementCreate(BaseModel):
    """إنشاء مقال جديد - نسخة الأدمن"""
    title: str = Field(..., min_length=3, max_length=500)
    slug: Optional[str] = Field(None, max_length=600)
    content: str = Field(..., min_length=10)
    excerpt: Optional[str] = Field(None, max_length=1000)
    author_id: int
    product_id: Optional[int] = None
    featured_image: Optional[str] = None
    keywords: Optional[List[str]] = []
    tags: Optional[List[str]] = []
    category: Optional[str] = None
    is_ai_generated: Optional[bool] = False
    is_published: Optional[bool] = False
    is_featured: Optional[bool] = False
    meta_title: Optional[str] = Field(None, max_length=60)
    meta_description: Optional[str] = Field(None, max_length=160)

class ArticleManagementUpdate(BaseModel):
    """تحديث المقال - نسخة الأدمن"""
    title: Optional[str] = Field(None, min_length=3, max_length=500)
    slug: Optional[str] = Field(None, max_length=600)
    content: Optional[str] = Field(None, min_length=10)
    excerpt: Optional[str] = Field(None, max_length=1000)
    product_id: Optional[int] = None
    featured_image: Optional[str] = None
    keywords: Optional[List[str]] = None
    tags: Optional[List[str]] = None
    category: Optional[str] = None
    is_ai_generated: Optional[bool] = None
    is_published: Optional[bool] = None
    is_featured: Optional[bool] = None
    meta_title: Optional[str] = Field(None, max_length=60)
    meta_description: Optional[str] = Field(None, max_length=160)

class BanUserRequest(BaseModel):
    """طلب حظر مستخدم"""
    reason: str = Field(..., min_length=5, max_length=500)
    duration_days: Optional[int] = Field(None, ge=1, le=365)  # فترة الحظر بالأيام

class UnbanUserRequest(BaseModel):
    """طلب إلغاء حظر مستخدم"""
    reason: Optional[str] = Field(None, max_length=500)

class RoleUpdateRequest(BaseModel):
    """طلب تحديث الدور"""
    admin_role: str = Field(..., pattern="^(admin|moderator|editor|viewer)$")
    permissions: Optional[List[str]] = []

# ==================== نماذج الخطأ ====================

class ErrorResponse(BaseModel):
    """استجابة الخطأ"""
    error: bool = True
    message: str
    status_code: int
    details: Optional[Dict[str, Any]] = None

class ValidationError(BaseModel):
    """خطأ التحقق"""
    field: str
    message: str

class ValidationErrorResponse(BaseModel):
    """استجابة خطأ التحقق"""
    error: bool = True
    message: str
    status_code: int = 422
    validation_errors: List[ValidationError]

# ==================== نماذج الوسائط ====================

class MediaFileBase(BaseModel):
    """الخصائص الأساسية للملف"""
    filename: str = Field(..., max_length=255)
    original_filename: str = Field(..., max_length=255)
    file_type: str = Field(..., pattern="^(image|video|audio|other)$")
    mime_type: str = Field(..., max_length=100)
    file_size: int = Field(..., ge=0)
    file_hash: Optional[str] = Field(None, max_length=64)
    folder: Optional[str] = Field(None, max_length=100)
    alt_text: Optional[str] = Field(None, max_length=500)
    tags: Optional[List[str]] = []
    is_public: Optional[bool] = False
    is_optimized: Optional[bool] = False
    has_thumbnails: Optional[bool] = False

class MediaFileCreate(MediaFileBase):
    """إنشاء ملف جديد"""
    file_path: str = Field(..., max_length=1000)
    processed_path: Optional[str] = Field(None, max_length=1000)
    thumbnail_path: Optional[str] = Field(None, max_length=1000)

class MediaFileUpdate(BaseModel):
    """تحديث بيانات الملف"""
    alt_text: Optional[str] = Field(None, max_length=500)
    tags: Optional[List[str]] = None
    folder: Optional[str] = Field(None, max_length=100)
    is_public: Optional[bool] = None
    processed_path: Optional[str] = Field(None, max_length=1000)
    thumbnail_path: Optional[str] = Field(None, max_length=1000)

class MediaFile(MediaFileBase):
    """نموذج الملف الكامل"""
    id: int
    file_path: str
    processed_path: Optional[str]
    thumbnail_path: Optional[str]
    cdn_url: Optional[str]
    uploaded_by: Optional[int]
    created_at: datetime
    updated_at: datetime
    width: Optional[int] = None
    height: Optional[int] = None
    duration: Optional[float] = None  # للفيديو والصوت
    metadata: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True

class MediaFileList(BaseModel):
    """قائمة الملفات"""
    files: List[MediaFile]

class MediaFileListResponse(BaseModel):
    """استجابة قائمة الملفات مع الترقيم"""
    files: List[MediaFile]
    total: int
    page: int
    per_page: int
    pages: int
    has_next: bool
    has_prev: bool

class MediaOptimizationRequest(BaseModel):
    """طلب تحسين الوسائط"""
    file_ids: List[int] = Field(..., min_items=1)
    optimization_type: str = Field(..., pattern="^(image_compression|image_resize|format_conversion|video_compression)$")
    quality: Optional[int] = Field(75, ge=10, le=100)
    width: Optional[int] = Field(None, ge=1)
    height: Optional[int] = Field(None, ge=1)
    target_format: Optional[str] = Field(None, pattern="^(jpeg|png|webp|gif|mp4|webm)$")

class BulkMediaOperation(BaseModel):
    """عملية مجمعة على الوسائط"""
    file_ids: List[int] = Field(..., min_items=1)
    operation_type: str = Field(..., pattern="^(compress|resize|watermark|format_convert)$")
    parameters: Dict[str, Any] = Field(default_factory=dict)

class MediaSearchRequest(BaseModel):
    """طلب بحث في الوسائط"""
    query: str = Field(..., min_length=1)
    media_type: Optional[str] = Field(None, pattern="^(image|video|audio)$")
    folder: Optional[str] = None
    tags: Optional[List[str]] = None
    date_range: Optional[Dict[str, str]] = None
    size_range: Optional[str] = Field(None, pattern="^(small|medium|large)$")
    limit: int = Field(50, ge=1, le=200)

class MediaStats(BaseModel):
    """إحصائيات الوسائط"""
    total_files: int
    total_size_mb: float
    type_stats: Dict[str, int]
    size_stats: Dict[str, int]
    recent_files_30_days: int

class MediaUsage(BaseModel):
    """استخدام الوسائط"""
    period: str
    upload_count: int
    total_size_mb: float
    most_used_types: List[Dict[str, Any]]
    folders_stats: List[Dict[str, Any]]

class MediaFolder(BaseModel):
    """مجلد الوسائط"""
    name: str
    path: str
    file_count: int
    total_size_mb: float
    created_at: datetime
    updated_at: datetime

class MediaOptimizationSuggestion(BaseModel):
    """اقتراح تحسين"""
    file_id: int
    suggestion_type: str
    title: str
    description: str
    potential_savings: Optional[float] = None
    estimated_time: Optional[str] = None
    priority: str = Field(..., pattern="^(low|medium|high)$")

class MediaCDNUrls(BaseModel):
    """روابط CDN"""
    original: str
    optimized: Optional[str] = None
    thumbnail: Optional[str] = None
    medium_thumb: Optional[str] = None
    large_thumb: Optional[str] = None

class MediaPreview(BaseModel):
    """معاينة الملف"""
    preview_url: str
    thumbnail_url: str
    dimensions: Optional[Dict[str, int]] = None
    file_info: Dict[str, Any]

class MediaDownloadInfo(BaseModel):
    """معلومات التحميل"""
    download_url: str
    filename: str
    file_size: int
    content_type: str
    expires_at: datetime

class MediaBatchOperationResult(BaseModel):
    """نتيجة العملية المجمعة"""
    operation_id: str
    total_files: int
    successful: int
    failed: int
    results: List[Dict[str, Any]]
    download_url: Optional[str] = None