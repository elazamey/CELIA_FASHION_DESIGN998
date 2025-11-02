"""
محرك البحث الذكي المتقدم لـ CELIA FASHION
يدعم البحث النصي الكامل والفلترة المتقدمة والتوصيات الذكية
"""

import re
import json
import time
from typing import Dict, List, Any, Optional, Tuple, Union
from datetime import datetime, timedelta
from sqlalchemy import text, func, desc, asc, case
from sqlalchemy.orm import Session
import math
import logging
from ..models import Product, Article, User, SearchQuery, SearchAnalytics, SearchSuggestion
from ..database import db

# إعداد التسجيل
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SearchEngine:
    """محرك البحث الذكي المتقدم"""
    
    def __init__(self):
        self.min_search_length = 2
        self.max_results_limit = 100
        self.cache_ttl = 300  # 5 دقائق
        
        # إعدادات البحث
        self.search_weights = {
            'name': 3.0,
            'title': 3.0,
            'description': 2.0,
            'content': 1.5,
            'tags': 2.5,
            'category': 2.0
        }
        
        # الفئات المتاحة
        self.available_categories = {
            'products': ['فساتين', 'أحذية', 'حقائب', 'إكسسوارات', 'ملابس نوم', 'ملابس نسائية'],
            'articles': ['موضة', 'نصائح', 'اتجاهات', 'أزياء', 'تصميم', 'مجلات'],
            'tags': ['جديد', 'عرض', 'موضة', 'أنيق', 'كاجوال', 'رسم']
        }
    
    def clean_search_query(self, query: str) -> str:
        """تنظيف نص البحث"""
        if not query:
            return ""
        
        # إزالة المسافات الزائدة
        cleaned = query.strip()
        
        # إزالة الرموز الخاصة غير المفيدة
        cleaned = re.sub(r'[^\w\s\u0600-\u06FF]', ' ', cleaned)
        
        # تنظيف المسافات
        cleaned = re.sub(r'\s+', ' ', cleaned)
        
        return cleaned.lower()
    
    def get_search_terms(self, query: str) -> List[str]:
        """استخراج شروط البحث"""
        cleaned_query = self.clean_search_query(query)
        if not cleaned_query:
            return []
        
        # تقسيم النص إلى كلمات
        terms = cleaned_query.split()
        
        # إزالة الكلمات القصيرة
        terms = [term for term in terms if len(term) >= self.min_search_length]
        
        return terms
    
    def calculate_relevance_score(self, item: Any, search_terms: List[str], search_type: str) -> float:
        """حساب نقاط الصلة للعنصر"""
        if not search_terms:
            return 0.0
        
        score = 0.0
        
        # حقول البحث الأساسية
        text_fields = {
            'name': getattr(item, 'name', ''),
            'title': getattr(item, 'title', ''),
            'description': getattr(item, 'description', ''),
            'content': getattr(item, 'content', ''),
            'category': getattr(item, 'category', ''),
            'tags': getattr(item, 'tags', '') if hasattr(item, 'tags') else ''
        }
        
        for field, content in text_fields.items():
            if not content:
                continue
            
            field_score = 0.0
            field_weight = self.search_weights.get(field, 1.0)
            
            content_lower = str(content).lower()
            
            # البحث عن كل كلمة في الحقل
            for term in search_terms:
                term_matches = content_lower.count(term.lower())
                if term_matches > 0:
                    field_score += term_matches * field_weight
            
            # البحث عن العبارات الكاملة
            full_query = ' '.join(search_terms)
            if full_query in content_lower:
                field_score += len(full_query) * field_weight * 2
            
            score += field_score
        
        # تعديل النقاط بناءً على خصائص العنصر
        if hasattr(item, 'featured') and item.featured:
            score *= 1.5
        
        if hasattr(item, 'rating') and item.rating:
            score *= (1 + item.rating / 5.0)
        
        if hasattr(item, 'views') and item.views:
            # إضافة نقاط بناءً على عدد المشاهدات
            view_score = min(math.log(item.views + 1) / 10, 0.5)
            score += view_score
        
        return score
    
    def build_advanced_filters(self, filters: Dict[str, Any], search_type: str) -> Dict[str, Any]:
        """بناء فلاتر البحث المتقدمة"""
        processed_filters = {}
        
        for key, value in filters.items():
            if not value:
                continue
            
            # معالجة النطاقات الزمنية
            if key in ['createdAt', 'updatedAt'] and isinstance(value, list):
                start_date, end_date = value[0], value[1]
                if start_date or end_date:
                    processed_filters[key] = [start_date, end_date]
            
            # معالجة فلاتر الأسعار
            elif key == 'priceRange' and isinstance(value, list):
                min_price, max_price = value[0], value[1]
                if min_price is not None or max_price is not None:
                    processed_filters['price'] = [min_price, max_price]
            
            # معالجة فلاتر التقييم
            elif key == 'rating':
                min_rating = value
                if min_rating and min_rating > 0:
                    processed_filters['rating'] = [min_rating, 5.0]
            
            # معالجة القوائم المتعددة
            elif isinstance(value, list) and len(value) > 0:
                if search_type == 'products':
                    if key == 'category':
                        processed_filters['category'] = value
                    elif key == 'status':
                        processed_filters['status'] = value
                elif search_type == 'articles':
                    if key == 'articleStatus':
                        processed_filters['status'] = value
                elif search_type == 'users':
                    if key == 'userRole':
                        processed_filters['role'] = value
                    elif key == 'userStatus':
                        processed_filters['status'] = value
            
            # القيم المفردة
            elif value is not None:
                processed_filters[key] = value
        
        return processed_filters
    
    def apply_filters_to_query(self, query, filters: Dict[str, Any], search_type: str):
        """تطبيق الفلاتر على الاستعلام"""
        for field, filter_value in filters.items():
            if field in ['createdAt', 'updatedAt'] and isinstance(filter_value, list):
                start_date, end_date = filter_value
                if start_date:
                    query = query.filter(text(f"DATE({field}) >= :start_date")).params(start_date=start_date)
                if end_date:
                    query = query.filter(text(f"DATE({field}) <= :end_date")).params(end_date=end_date)
            
            elif field == 'price' and isinstance(filter_value, list):
                min_price, max_price = filter_value
                if min_price is not None:
                    query = query.filter(text("price >= :min_price")).params(min_price=min_price)
                if max_price is not None:
                    query = query.filter(text("price <= :max_price")).params(max_price=max_price)
            
            elif field == 'rating' and isinstance(filter_value, list):
                min_rating, max_rating = filter_value
                if min_rating is not None:
                    query = query.filter(text("rating >= :min_rating")).params(min_rating=min_rating)
                if max_rating is not None:
                    query = query.filter(text("rating <= :max_rating")).params(max_rating=max_rating)
            
            elif field in ['category', 'status', 'role'] and isinstance(filter_value, list):
                query = query.filter(text(f"{field} IN :values")).params(values=tuple(filter_value))
            
            elif isinstance(filter_value, bool):
                query = query.filter(text(f"{field} = :value")).params(value=filter_value)
            
            elif filter_value:
                query = query.filter(text(f"{field} = :value")).params(value=filter_value)
        
        return query
    
    def generate_search_suggestions(self, query: str, search_type: str, limit: int = 10) -> List[Dict[str, Any]]:
        """توليد اقتراحات البحث الذكية"""
        suggestions = []
        search_terms = self.get_search_terms(query)
        
        if not search_terms:
            return suggestions
        
        # اقتراحات من المحتوى الموجود
        if search_type in ['products', 'all']:
            suggestions.extend(self._get_product_suggestions(search_terms, limit // 3))
        
        if search_type in ['articles', 'all']:
            suggestions.extend(self._get_article_suggestions(search_terms, limit // 3))
        
        if search_type in ['users', 'all']:
            suggestions.extend(self._get_user_suggestions(search_terms, limit // 3))
        
        # اقتراحات الفئات
        suggestions.extend(self._get_category_suggestions(search_terms, limit // 4))
        
        # ترتيب الاقتراحات
        suggestions.sort(key=lambda x: x['relevance'], reverse=True)
        
        return suggestions[:limit]
    
    def _get_product_suggestions(self, search_terms: List[str], limit: int) -> List[Dict[str, Any]]:
        """اقتراحات المنتجات"""
        suggestions = []
        
        # البحث في أسماء المنتجات
        products = Product.query.filter(
            text("LOWER(name) LIKE :query")
        ).params(query=f"%{' '.join(search_terms)}%").limit(limit).all()
        
        for product in products:
            suggestions.append({
                'text': product.name,
                'type': 'product',
                'category': 'products',
                'relevance': 0.9,
                'id': product.id,
                'image': getattr(product, 'image_url', ''),
                'price': getattr(product, 'price', 0)
            })
        
        return suggestions
    
    def _get_article_suggestions(self, search_terms: List[str], limit: int) -> List[Dict[str, Any]]:
        """اقتراحات المقالات"""
        suggestions = []
        
        articles = Article.query.filter(
            text("LOWER(title) LIKE :query")
        ).params(query=f"%{' '.join(search_terms)}%").limit(limit).all()
        
        for article in articles:
            suggestions.append({
                'text': article.title,
                'type': 'article',
                'category': 'articles',
                'relevance': 0.8,
                'id': article.id,
                'image': getattr(article, 'featured_image', ''),
                'excerpt': getattr(article, 'excerpt', '')
            })
        
        return suggestions
    
    def _get_user_suggestions(self, search_terms: List[str], limit: int) -> List[Dict[str, Any]]:
        """اقتراحات المستخدمين"""
        suggestions = []
        
        users = User.query.filter(
            text("LOWER(full_name) LIKE :query")
        ).params(query=f"%{' '.join(search_terms)}%").limit(limit).all()
        
        for user in users:
            suggestions.append({
                'text': user.full_name,
                'type': 'user',
                'category': 'users',
                'relevance': 0.7,
                'id': user.id,
                'email': user.email,
                'avatar': getattr(user, 'profile_image', '')
            })
        
        return suggestions
    
    def _get_category_suggestions(self, search_terms: List[str], limit: int) -> List[Dict[str, Any]]:
        """اقتراحات الفئات"""
        suggestions = []
        
        all_categories = []
        for categories in self.available_categories.values():
            all_categories.extend(categories)
        
        for category in all_categories:
            if any(term in category.lower() for term in search_terms):
                suggestions.append({
                    'text': category,
                    'type': 'category',
                    'category': 'filters',
                    'relevance': 0.6
                })
        
        return suggestions
    
    def track_search_query(self, query: str, search_type: str, filters: Dict[str, Any], 
                          results_count: int, execution_time: float, user_id: Optional[int] = None):
        """تتبع استعلامات البحث لتحليلها"""
        try:
            search_query = SearchQuery(
                query=query,
                search_type=search_type,
                filters=json.dumps(filters) if filters else None,
                results_count=results_count,
                execution_time=execution_time,
                user_id=user_id
            )
            
            db.session.add(search_query)
            db.session.commit()
            
            logger.info(f"تم تتبع استعلام البحث: {query}")
            
        except Exception as e:
            logger.error(f"خطأ في تتبع استعلام البحث: {e}")
            db.session.rollback()
    
    def get_trending_searches(self, days: int = 7, limit: int = 20) -> List[Dict[str, Any]]:
        """الحصول على عمليات البحث الشائعة"""
        try:
            since_date = datetime.now() - timedelta(days=days)
            
            trending = db.session.query(
                SearchQuery.query,
                func.count(SearchQuery.id).label('count'),
                func.avg(SearchQuery.execution_time).label('avg_time')
            ).filter(
                SearchQuery.created_at >= since_date
            ).group_by(
                SearchQuery.query
            ).order_by(
                desc('count')
            ).limit(limit).all()
            
            return [
                {
                    'query': item.query,
                    'count': item.count,
                    'avg_time': float(item.avg_time) if item.avg_time else 0.0
                }
                for item in trending
            ]
            
        except Exception as e:
            logger.error(f"خطأ في الحصول على عمليات البحث الشائعة: {e}")
            return []
    
    def analyze_search_performance(self, days: int = 30) -> Dict[str, Any]:
        """تحليل أداء البحث"""
        try:
            since_date = datetime.now() - timedelta(days=days)
            
            # إحصائيات عامة
            stats = db.session.query(
                func.count(SearchQuery.id).label('total_searches'),
                func.count(func.distinct(SearchQuery.query)).label('unique_queries'),
                func.avg(SearchQuery.results_count).label('avg_results'),
                func.avg(SearchQuery.execution_time).label('avg_execution_time')
            ).filter(
                SearchQuery.created_at >= since_date
            ).first()
            
            # إحصائيات حسب النوع
            type_stats = db.session.query(
                SearchQuery.search_type,
                func.count(SearchQuery.id).label('count')
            ).filter(
                SearchQuery.created_at >= since_date
            ).group_by(SearchQuery.search_type).all()
            
            # أكثر الاستعلامات استخداماً
            top_queries = db.session.query(
                SearchQuery.query,
                func.count(SearchQuery.id).label('count')
            ).filter(
                SearchQuery.created_at >= since_date
            ).group_by(SearchQuery.query).order_by(desc('count')).limit(10).all()
            
            return {
                'period_days': days,
                'total_searches': stats.total_searches or 0,
                'unique_queries': stats.unique_queries or 0,
                'avg_results_per_search': float(stats.avg_results) if stats.avg_results else 0.0,
                'avg_execution_time': float(stats.avg_execution_time) if stats.avg_execution_time else 0.0,
                'search_type_breakdown': {stat.search_type: stat.count for stat in type_stats},
                'top_queries': [{'query': q.query, 'count': q.count} for q in top_queries]
            }
            
        except Exception as e:
            logger.error(f"خطأ في تحليل أداء البحث: {e}")
            return {}

# إنشاء مثيل محرك البحث العام
search_engine = SearchEngine()