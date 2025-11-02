"""
نماذج البيانات API - schemas/pydantic
"""

from typing import Optional, List, Any, Dict
from pydantic import BaseModel
from datetime import datetime

# ===== نماذج المستخدمين =====
class UserCreate(BaseModel):
    email: str
    full_name: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None

class UserProfile(BaseModel):
    full_name: str
    phone: Optional[str] = None
    address_line1: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    postal_code: Optional[str] = None
    country: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

class PasswordReset(BaseModel):
    email: str

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[int] = None

# ===== نماذج المنتجات =====
class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category_id: int

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None

class ProductResponse(BaseModel):
    id: int
    name: str
    description: str
    price: float
    category_id: int
    created_at: str

# ===== نماذج المقالات =====
class ArticleCreate(BaseModel):
    title: str
    content: str
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    is_published: bool = False

class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    is_published: Optional[bool] = None

class ArticleAnalytics(BaseModel):
    views: int = 0
    likes: int = 0
    shares: int = 0
    engagement_rate: float = 0.0

class ArticleResponse(BaseModel):
    id: int
    title: str
    content: str
    slug: str
    excerpt: Optional[str] = None
    is_published: bool
    created_at: str
    updated_at: str

class Article(BaseModel):
    id: int
    title: str
    content: str
    slug: str
    excerpt: Optional[str] = None
    is_published: bool
    created_at: str
    updated_at: str
    analytics: Optional[ArticleAnalytics] = None

class ArticleSummary(BaseModel):
    id: int
    title: str
    slug: str
    excerpt: Optional[str] = None
    is_published: bool
    created_at: str

class ArticleList(BaseModel):
    articles: List[ArticleResponse]
    total: int
    page: int
    limit: int

class ArticleListResponse(BaseModel):
    articles: List[ArticleSummary]
    total: int
    page: int
    limit: int

# ===== نماذج الوسائط =====
class MediaFileCreate(BaseModel):
    filename: str
    alt_text: Optional[str] = None
    
class MediaFileUpdate(BaseModel):
    alt_text: Optional[str] = None

class MediaFile(BaseModel):
    id: int
    filename: str
    alt_text: Optional[str] = None
    created_at: str
    
class MediaFileListResponse(BaseModel):
    files: List[MediaFileCreate]
    total: int

class MediaOptimizationRequest(BaseModel):
    width: Optional[int] = None
    height: Optional[int] = None
    quality: Optional[int] = 80
    format: Optional[str] = None

class MediaOptimizationResponse(BaseModel):
    original_size: int
    optimized_size: int
    savings_percent: float
    optimized_url: str

class BulkMediaOperation(BaseModel):
    operation: str
    file_ids: List[int]
    parameters: Optional[Dict[str, Any]] = None

class BulkMediaResponse(BaseModel):
    success_count: int
    failed_count: int
    results: List[Dict[str, Any]]

# ===== نماذج البحث =====
class SearchRequest(BaseModel):
    query: str
    filters: Optional[Dict[str, Any]] = None
    sort: Optional[str] = None
    page: int = 1
    limit: int = 20

class SearchResult(BaseModel):
    id: int
    title: str
    type: str
    score: float
    highlight: Optional[str] = None

class SearchResponse(BaseModel):
    results: List[SearchResult]
    total: int
    page: int
    limit: int
    took: float

# ===== نماذج عامة =====
class ErrorResponse(BaseModel):
    detail: str

class ValidationErrorResponse(BaseModel):
    detail: List[dict]

class SuccessResponse(BaseModel):
    message: str
    data: Optional[Any] = None

# ===== نماذج التحليلات =====
class AnalyticsData(BaseModel):
    metric: str
    value: float
    period: str
    change_percent: Optional[float] = None

class AnalyticsResponse(BaseModel):
    data: List[AnalyticsData]
    summary: Dict[str, Any]
    period: str

# ===== نماذج الطلبات =====
class OrderCreate(BaseModel):
    user_id: int
    items: List[Dict[str, Any]]
    total_amount: float

class OrderResponse(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: str
    created_at: str

class OrderUpdate(BaseModel):
    status: Optional[str] = None

# ===== نماذج المدفوعات =====
class PaymentCreate(BaseModel):
    order_id: int
    amount: float
    method: str

class PaymentResponse(BaseModel):
    id: int
    order_id: int
    amount: float
    method: str
    status: str
    created_at: str

# ===== نماذج الشحن =====
class ShippingCreate(BaseModel):
    order_id: int
    address: str
    method: str

class ShippingResponse(BaseModel):
    id: int
    order_id: int
    address: str
    method: str
    status: str
    tracking_number: Optional[str] = None
    created_at: str

# ===== نماذج التقارير =====
class ReportRequest(BaseModel):
    type: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    filters: Optional[Dict[str, Any]] = None

class ReportResponse(BaseModel):
    type: str
    data: Dict[str, Any]
    generated_at: str