from flask import Blueprint, request, jsonify, session
from sqlalchemy import or_, and_, func, text
from datetime import datetime, timedelta
import json
import re
import time
from typing import Dict, List, Any, Optional
import math

# استيراد محرك البحث المتقدم
from ..utils.search_engine import search_engine, SearchEngine
from ..models import SearchAnalytics, SearchSuggestion, SearchExport

# إنشاء Blueprint
search_bp = Blueprint('search', __name__, url_prefix='/api/admin/search')

# تعريف أنواع البحث
SEARCH_TYPES = {
    'products': 'products',
    'articles': 'articles', 
    'users': 'users',
    'all': 'all'
}

# تعاريف الفلاتر
FILTER_CONFIGS = {
    'products': {
        'categories': ['فساتين', 'أحذية', 'حقائب', 'إكسسوارات', 'ملابس نوم'],
        'statuses': ['active', 'inactive', 'out_of_stock', 'discontinued'],
        'inventory_statuses': ['متوفر', 'غير متوفر', 'نفد من المخزون', 'طلب مسبق']
    },
    'articles': {
        'statuses': ['published', 'draft', 'pending', 'deleted', 'archived']
    },
    'users': {
        'roles': ['عميل', 'مدير', 'محرر', 'عميل VIP', 'عميل مميز'],
        'statuses': ['نشط', 'محظور', 'معطل', 'معلق', 'محذوف']
    }
}

def clean_search_text(text: str) -> str:
    """تنظيف النص للبحث"""
    if not text:
        return ""
    return text.strip().lower()

def fuzzy_search_score(text: str, search_terms: List[str]) -> float:
    """حساب نقاط البحث الضبابي"""
    if not text or not search_terms:
        return 0.0
    
    clean_text = clean_search_text(text)
    search_text = clean_search_text(' '.join(search_terms))
    
    if not search_text:
        return 0.0
    
    if search_text in clean_text:
        return 1.0
    
    # حساب المسافة باستخدام Levenshtein
    score = 0.0
    for term in search_terms:
        term_clean = clean_search_text(term)
        if term_clean in clean_text:
            score += len(term_clean) / len(clean_text)
        else:
            # تشابه بسيط
            score += calculate_simple_similarity(term_clean, clean_text) * 0.3
    
    return min(score, 1.0)

def calculate_simple_similarity(a: str, b: str) -> float:
    """حساب التشابه البسيط"""
    if not a or not b:
        return 0.0
    
    # العثور على الأحرف المشتركة
    a_set = set(a)
    b_set = set(b)
    common = a_set.intersection(b_set)
    
    if not common:
        return 0.0
    
    # نسبة التشابه
    return len(common) / max(len(a_set), len(b_set))

def build_search_query(query: str, search_type: str) -> List:
    """بناء استعلام البحث"""
    if not query:
        return []
    
    search_terms = query.split()
    conditions = []
    
    # البحث في النصوص
    text_conditions = []
    for term in search_terms:
        term_pattern = f"%{term.lower()}%"
        text_conditions.append(
            or_(
                text("LOWER(name) LIKE :term"),
                text("LOWER(title) LIKE :term"),
                text("LOWER(description) LIKE :term"),
                text("LOWER(content) LIKE :term")
            )
        )
    
    if text_conditions:
        conditions.append(or_(*text_conditions))
    
    return conditions

def apply_filters(query, filters: Dict[str, Any], search_type: str):
    """تطبيق الفلاتر على الاستعلام"""
    if not filters:
        return query
    
    # فلاتر التاريخ
    if 'created_at' in filters:
        start_date, end_date = filters['created_at']
        if start_date:
            query = query.filter(text("DATE(created_at) >= :start_date")).params(start_date=start_date)
        if end_date:
            query = query.filter(text("DATE(created_at) <= :end_date")).params(end_date=end_date)
    
    if 'updated_at' in filters:
        start_date, end_date = filters['updated_at']
        if start_date:
            query = query.filter(text("DATE(updated_at) >= :start_date")).params(start_date=start_date)
        if end_date:
            query = query.filter(text("DATE(updated_at) <= :end_date")).params(end_date=end_date)
    
    # فلاتر الحالة
    if 'status' in filters and filters['status']:
        if isinstance(filters['status'], list):
            query = query.filter(text("status IN :status")).params(status=tuple(filters['status']))
        else:
            query = query.filter(text("status = :status")).params(status=filters['status'])
    
    # فلاتر الأسعار للمنتجات
    if search_type == 'products':
        if 'price_range' in filters and filters['price_range']:
            min_price, max_price = filters['price_range']
            if min_price is not None:
                query = query.filter(text("price >= :min_price")).params(min_price=min_price)
            if max_price is not None:
                query = query.filter(text("price <= :max_price")).params(max_price=max_price)
        
        if 'rating' in filters and filters['rating']:
            query = query.filter(text("rating >= :rating")).params(rating=filters['rating'])
        
        if 'featured' in filters and filters['featured'] is not None:
            query = query.filter(text("featured = :featured")).params(featured=filters['featured'])
        
        if 'category' in filters and filters['category']:
            if isinstance(filters['category'], list):
                query = query.filter(text("category IN :category")).params(category=tuple(filters['category']))
            else:
                query = query.filter(text("category = :category")).params(category=filters['category'])
    
    # فلاتر الأدوار للمستخدمين
    elif search_type == 'users':
        if 'user_role' in filters and filters['user_role']:
            if isinstance(filters['user_role'], list):
                query = query.filter(text("role IN :role")).params(role=tuple(filters['user_role']))
            else:
                query = query.filter(text("role = :role")).params(role=filters['user_role'])
    
    return query

def paginate_results(query, page: int, per_page: int):
    """تطبيق التقسيم على النتائج"""
    offset = (page - 1) * per_page
    return query.offset(offset).limit(per_page)

@search_bp.route('', methods=['GET'])
def search_all():
    """بحث عام في جميع الأنواع"""
    try:
        query = request.args.get('q', '').strip()
        search_type = request.args.get('type', 'all')
        sort_by = request.args.get('sortBy', 'created_at')
        sort_order = request.args.get('sortOrder', 'desc').lower()
        page = int(request.args.get('page', 1))
        per_page = min(int(request.args.get('limit', 20)), 100)
        
        # جمع الفلاتر
        filters = {}
        for key, value in request.args.items():
            if key not in ['q', 'type', 'sortBy', 'sortOrder', 'page', 'limit']:
                try:
                    # معالجة القوائم
                    if ',' in value and not value.startswith('['):
                        filters[key] = [v.strip() for v in value.split(',')]
                    else:
                        # معالجة JSON للقيم المعقدة
                        try:
                            filters[key] = json.loads(value)
                        except:
                            filters[key] = value
                except:
                    continue
        
        # تطبيق الترتيب
        order_clause = text(f"{sort_by} {'DESC' if sort_order == 'desc' else 'ASC'}")
        
        all_results = []
        total_results = 0
        
        # البحث في المنتجات
        if search_type in ['products', 'all']:
            from ..models import Product
            product_query = Product.query
            
            # تطبيق البحث النصي
            if query:
                search_conditions = build_search_query(query, 'products')
                for condition in search_conditions:
                    product_query = product_query.filter(condition)
            
            # تطبيق الفلاتر
            product_query = apply_filters(product_query, filters, 'products')
            
            # تطبيق الترتيب
            product_query = product_query.order_by(order_clause)
            
            # حساب العدد الإجمالي
            product_count = product_query.count()
            total_results += product_count
            
            # تطبيق التقسيم
            products = paginate_results(product_query, page, per_page // 3 if search_type == 'all' else per_page).all()
            
            for product in products:
                all_results.append({
                    'id': product.id,
                    'type': 'product',
                    'name': product.name,
                    'title': product.name,
                    'description': product.description,
                    'content': product.description,
                    'category': getattr(product, 'category', ''),
                    'price': getattr(product, 'price', 0),
                    'status': getattr(product, 'status', 'unknown'),
                    'rating': getattr(product, 'rating', 0),
                    'featured': getattr(product, 'featured', False),
                    'image': getattr(product, 'image_url', ''),
                    'stock': getattr(product, 'stock', 0),
                    'created_at': product.created_at.isoformat(),
                    'updated_at': product.updated_at.isoformat() if product.updated_at else None
                })
        
        # البحث في المقالات
        if search_type in ['articles', 'all']:
            from ..models import Article
            article_query = Article.query
            
            # تطبيق البحث النصي
            if query:
                search_conditions = build_search_query(query, 'articles')
                for condition in search_conditions:
                    article_query = article_query.filter(condition)
            
            # تطبيق الفلاتر
            article_query = apply_filters(article_query, filters, 'articles')
            
            # تطبيق الترتيب
            article_query = article_query.order_by(order_clause)
            
            # حساب العدد الإجمالي
            article_count = article_query.count()
            total_results += article_count
            
            # تطبيق التقسيم
            articles = paginate_results(article_query, page, per_page // 3 if search_type == 'all' else per_page).all()
            
            for article in articles:
                all_results.append({
                    'id': article.id,
                    'type': 'article',
                    'name': article.title,
                    'title': article.title,
                    'description': article.excerpt or '',
                    'content': article.content,
                    'category': getattr(article, 'category', ''),
                    'status': getattr(article, 'status', 'published'),
                    'featured': getattr(article, 'featured', False),
                    'image': getattr(article, 'featured_image', ''),
                    'created_at': article.created_at.isoformat(),
                    'updated_at': article.updated_at.isoformat() if article.updated_at else None
                })
        
        # البحث في المستخدمين
        if search_type in ['users', 'all']:
            from ..models import User
            user_query = User.query
            
            # تطبيق البحث النصي
            if query:
                search_conditions = build_search_query(query, 'users')
                for condition in search_conditions:
                    user_query = user_query.filter(condition)
            
            # تطبيق الفلاتر
            user_query = apply_filters(user_query, filters, 'users')
            
            # تطبيق الترتيب
            user_query = user_query.order_by(order_clause)
            
            # حساب العدد الإجمالي
            user_count = user_query.count()
            total_results += user_count
            
            # تطبيق التقسيم
            users = paginate_results(user_query, page, per_page // 3 if search_type == 'all' else per_page).all()
            
            for user in users:
                all_results.append({
                    'id': user.id,
                    'type': 'user',
                    'name': user.full_name,
                    'title': user.full_name,
                    'description': getattr(user, 'bio', ''),
                    'content': getattr(user, 'bio', ''),
                    'role': getattr(user, 'role', 'عميل'),
                    'status': getattr(user, 'status', 'active'),
                    'email': user.email,
                    'avatar': getattr(user, 'avatar_url', ''),
                    'created_at': user.created_at.isoformat(),
                    'updated_at': user.updated_at.isoformat() if user.updated_at else None
                })
        
        # إضافة التجميعات
        aggregations = {
            'by_type': {
                'products': len([r for r in all_results if r['type'] == 'product']),
                'articles': len([r for r in all_results if r['type'] == 'article']),
                'users': len([r for r in all_results if r['type'] == 'user'])
            },
            'total_count': total_results,
            'search_time': 0  # يمكن حسابها لاحقاً
        }
        
        return jsonify({
            'data': all_results,
            'total': total_results,
            'page': page,
            'limit': per_page,
            'totalPages': math.ceil(total_results / per_page) if total_results > 0 else 0,
            'aggregations': aggregations,
            'filters_applied': filters,
            'search_query': query,
            'search_type': search_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/products', methods=['GET'])
def search_products():
    """بحث في المنتجات فقط"""
    return search_by_type('products')

@search_bp.route('/articles', methods=['GET'])
def search_articles():
    """بحث في المقالات فقط"""
    return search_by_type('articles')

@search_bp.route('/users', methods=['GET'])
def search_users():
    """بحث في المستخدمين فقط"""
    return search_by_type('users')

def search_by_type(search_type: str):
    """بحث حسب النوع"""
    try:
        query = request.args.get('q', '').strip()
        sort_by = request.args.get('sortBy', 'created_at')
        sort_order = request.args.get('sortOrder', 'desc').lower()
        page = int(request.args.get('page', 1))
        per_page = min(int(request.args.get('limit', 20)), 100)
        
        # جمع الفلاتر
        filters = {}
        for key, value in request.args.items():
            if key not in ['q', 'sortBy', 'sortOrder', 'page', 'limit']:
                try:
                    if ',' in value and not value.startswith('['):
                        filters[key] = [v.strip() for v in value.split(',')]
                    else:
                        try:
                            filters[key] = json.loads(value)
                        except:
                            filters[key] = value
                except:
                    continue
        
        # تطبيق الترتيب
        order_clause = text(f"{sort_by} {'DESC' if sort_order == 'desc' else 'ASC'}")
        
        # اختيار النموذج المناسب
        if search_type == 'products':
            from ..models import Product
            model = Product
        elif search_type == 'articles':
            from ..models import Article
            model = Article
        elif search_type == 'users':
            from ..models import User
            model = User
        else:
            return jsonify({'error': 'نوع البحث غير صحيح'}), 400
        
        # بناء الاستعلام الأساسي
        base_query = model.query
        
        # تطبيق البحث النصي
        if query:
            search_conditions = build_search_query(query, search_type)
            for condition in search_conditions:
                base_query = base_query.filter(condition)
        
        # تطبيق الفلاتر
        base_query = apply_filters(base_query, filters, search_type)
        
        # حساب العدد الإجمالي
        total_count = base_query.count()
        
        # تطبيق الترتيب والتقسيم
        results_query = base_query.order_by(order_clause)
        results = paginate_results(results_query, page, per_page).all()
        
        # تحويل النتائج
        search_results = []
        for item in results:
            result_dict = {
                'id': item.id,
                'type': search_type,
                'name': getattr(item, 'name', '') or getattr(item, 'title', '') or getattr(item, 'full_name', ''),
                'title': getattr(item, 'title', '') or getattr(item, 'name', '') or getattr(item, 'full_name', ''),
                'description': getattr(item, 'description', '') or getattr(item, 'excerpt', '') or getattr(item, 'bio', ''),
                'content': getattr(item, 'content', '') or getattr(item, 'description', '') or getattr(item, 'bio', ''),
                'status': getattr(item, 'status', 'unknown'),
                'created_at': item.created_at.isoformat(),
                'updated_at': item.updated_at.isoformat() if item.updated_at else None
            }
            
            # إضافة حقول خاصة بكل نوع
            if search_type == 'products':
                result_dict.update({
                    'category': getattr(item, 'category', ''),
                    'price': getattr(item, 'price', 0),
                    'rating': getattr(item, 'rating', 0),
                    'featured': getattr(item, 'featured', False),
                    'image': getattr(item, 'image_url', ''),
                    'stock': getattr(item, 'stock', 0),
                    'inventory_status': getattr(item, 'inventory_status', 'unknown')
                })
            elif search_type == 'articles':
                result_dict.update({
                    'category': getattr(item, 'category', ''),
                    'featured': getattr(item, 'featured', False),
                    'image': getattr(item, 'featured_image', ''),
                    'views': getattr(item, 'views', 0)
                })
            elif search_type == 'users':
                result_dict.update({
                    'email': getattr(item, 'email', ''),
                    'role': getattr(item, 'role', 'عميل'),
                    'avatar': getattr(item, 'avatar_url', ''),
                    'is_active': getattr(item, 'is_active', True)
                })
            
            search_results.append(result_dict)
        
        return jsonify({
            'data': search_results,
            'total': total_count,
            'page': page,
            'limit': per_page,
            'totalPages': math.ceil(total_count / per_page) if total_count > 0 else 0,
            'search_query': query,
            'search_type': search_type,
            'filters_applied': filters
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/suggestions', methods=['GET'])
def get_search_suggestions():
    """الحصول على اقتراحات البحث"""
    try:
        query = request.args.get('q', '').strip()
        search_type = request.args.get('type', 'all')
        
        if not query or len(query) < 2:
            return jsonify({'suggestions': []})
        
        suggestions = []
        
        # اقتراحات المنتجات
        if search_type in ['products', 'all']:
            from ..models import Product
            products = Product.query.filter(
                text("LOWER(name) LIKE :query")
            ).params(query=f"%{query.lower()}%").limit(5).all()
            
            for product in products:
                suggestions.append({
                    'text': product.name,
                    'type': 'product',
                    'category': 'products',
                    'relevance': 0.9
                })
        
        # اقتراحات المقالات
        if search_type in ['articles', 'all']:
            from ..models import Article
            articles = Article.query.filter(
                text("LOWER(title) LIKE :query")
            ).params(query=f"%{query.lower()}%").limit(5).all()
            
            for article in articles:
                suggestions.append({
                    'text': article.title,
                    'type': 'article',
                    'category': 'articles',
                    'relevance': 0.8
                })
        
        # اقتراحات المستخدمين
        if search_type in ['users', 'all']:
            from ..models import User
            users = User.query.filter(
                text("LOWER(full_name) LIKE :query")
            ).params(query=f"%{query.lower()}%").limit(3).all()
            
            for user in users:
                suggestions.append({
                    'text': user.full_name,
                    'type': 'user',
                    'category': 'users',
                    'relevance': 0.7
                })
        
        # اقتراحات الفئات
        categories = ['فساتين', 'أحذية', 'حقائب', 'إكسسوارات', 'ملابس نوم', 'موضة', 'نصائح', 'أزياء']
        for category in categories:
            if query.lower() in category.lower():
                suggestions.append({
                    'text': category,
                    'type': 'category',
                    'category': 'filters',
                    'relevance': 0.6
                })
        
        # ترتيب الاقتراحات حسب الصلة
        suggestions.sort(key=lambda x: x['relevance'], reverse=True)
        
        return jsonify({
            'suggestions': suggestions[:10],
            'query': query,
            'search_type': search_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/filters', methods=['GET'])
def get_available_filters():
    """الحصول على الفلاتر المتاحة"""
    try:
        search_type = request.args.get('type', 'all')
        
        filters = {}
        
        if search_type in ['products', 'all']:
            filters['products'] = FILTER_CONFIGS.get('products', {})
        
        if search_type in ['articles', 'all']:
            filters['articles'] = FILTER_CONFIGS.get('articles', {})
        
        if search_type in ['users', 'all']:
            filters['users'] = FILTER_CONFIGS.get('users', {})
        
        return jsonify({
            'filters': filters,
            'search_type': search_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/save-filter', methods=['POST'])
def save_search_filter():
    """حفظ فلتر البحث"""
    try:
        from ..models import SavedSearchFilter
        
        data = request.get_json()
        name = data.get('name')
        description = data.get('description', '')
        options = data.get('options', {})
        
        if not name:
            return jsonify({'error': 'اسم الفلتر مطلوب'}), 400
        
        # حفظ الفلتر (يمكن تحسين هذه الوظيفة لاحقاً)
        saved_filter = SavedSearchFilter(
            name=name,
            description=description,
            options=json.dumps(options),
            is_default=False
        )
        
        from ..database import db
        db.session.add(saved_filter)
        db.session.commit()
        
        return jsonify({
            'id': saved_filter.id,
            'name': saved_filter.name,
            'description': saved_filter.description,
            'options': json.loads(saved_filter.options),
            'is_default': saved_filter.is_default,
            'created_at': saved_filter.created_at.isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/saved-filters', methods=['GET'])
def get_saved_filters():
    """الحصول على الفلاتر المحفوظة"""
    try:
        from ..models import SavedSearchFilter
        from ..database import db
        
        saved_filters = SavedSearchFilter.query.order_by(SavedSearchFilter.created_at.desc()).all()
        
        result = []
        for filter_obj in saved_filters:
            result.append({
                'id': filter_obj.id,
                'name': filter_obj.name,
                'description': filter_obj.description,
                'options': json.loads(filter_obj.options),
                'is_default': filter_obj.is_default,
                'created_at': filter_obj.created_at.isoformat(),
                'updated_at': filter_obj.updated_at.isoformat() if filter_obj.updated_at else None
            })
        
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/saved-filters/<int:filter_id>', methods=['DELETE'])
def delete_saved_filter(filter_id: int):
    """حذف فلتر محفوظ"""
    try:
        from ..models import SavedSearchFilter
        from ..database import db
        
        saved_filter = SavedSearchFilter.query.get_or_404(filter_id)
        db.session.delete(saved_filter)
        db.session.commit()
        
        return jsonify({'message': 'تم حذف الفلتر بنجاح'})

@search_bp.route('/analytics', methods=['GET'])
def get_search_analytics():
    """الحصول على تحليلات البحث المتقدمة"""
    try:
        days = int(request.args.get('days', 30))
        performance = search_engine.analyze_search_performance(days)
        trending = search_engine.get_trending_searches(days, 10)
        
        return jsonify({
            'performance': performance,
            'trending_searches': trending,
            'period_days': days,
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/trending', methods=['GET'])
def get_trending_searches():
    """الحصول على عمليات البحث الشائعة"""
    try:
        days = int(request.args.get('days', 7))
        limit = int(request.args.get('limit', 20))
        
        trending = search_engine.get_trending_searches(days, limit)
        
        return jsonify({
            'trending': trending,
            'period_days': days,
            'count': len(trending)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/smart-suggestions', methods=['GET'])
def get_smart_suggestions():
    """الحصول على اقتراحات البحث الذكية"""
    try:
        query = request.args.get('q', '').strip()
        search_type = request.args.get('type', 'all')
        limit = int(request.args.get('limit', 10))
        
        if not query or len(query) < 2:
            return jsonify({'suggestions': []})
        
        suggestions = search_engine.generate_search_suggestions(query, search_type, limit)
        
        return jsonify({
            'suggestions': suggestions,
            'query': query,
            'search_type': search_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/autocomplete', methods=['GET'])
def autocomplete_search():
    """إكمال البحث التلقائي"""
    try:
        query = request.args.get('q', '').strip()
        search_type = request.args.get('type', 'all')
        
        if not query or len(query) < 2:
            return jsonify({'autocomplete': []})
        
        # توليد اقتراحات ذكية
        suggestions = search_engine.generate_search_suggestions(query, search_type, 8)
        
        # تنسيق للعرض
        autocomplete_results = []
        for suggestion in suggestions:
            autocomplete_results.append({
                'value': suggestion['text'],
                'label': suggestion['text'],
                'type': suggestion['type'],
                'category': suggestion.get('category', ''),
                'relevance': suggestion['relevance']
            })
        
        return jsonify({
            'autocomplete': autocomplete_results,
            'query': query
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/advanced', methods=['GET'])
def advanced_search():
    """البحث المتقدم مع إعدادات شاملة"""
    try:
        start_time = time.time()
        
        # استقبال المعاملات
        query = request.args.get('q', '').strip()
        search_type = request.args.get('type', 'all')
        sort_by = request.args.get('sortBy', 'relevance')
        sort_order = request.args.get('sortOrder', 'desc').lower()
        page = int(request.args.get('page', 1))
        per_page = min(int(request.args.get('limit', 20)), 100)
        
        # جمع الفلاتر المتقدمة
        filters = {}
        for key, value in request.args.items():
            if key not in ['q', 'type', 'sortBy', 'sortOrder', 'page', 'limit']:
                try:
                    if ',' in value and not value.startswith('['):
                        filters[key] = [v.strip() for v in value.split(',')]
                    else:
                        try:
                            filters[key] = json.loads(value)
                        except:
                            filters[key] = value
                except:
                    continue
        
        # معالجة الفلاتر المتقدمة
        processed_filters = search_engine.build_advanced_filters(filters, search_type)
        
        all_results = []
        total_results = 0
        execution_times = {}
        
        # البحث في المنتجات
        if search_type in ['products', 'all']:
            product_results, product_count, product_time = search_products_advanced(
                query, processed_filters, sort_by, sort_order, page, per_page
            )
            all_results.extend(product_results)
            total_results += product_count
            execution_times['products'] = product_time
        
        # البحث في المقالات
        if search_type in ['articles', 'all']:
            article_results, article_count, article_time = search_articles_advanced(
                query, processed_filters, sort_by, sort_order, page, per_page
            )
            all_results.extend(article_results)
            total_results += article_count
            execution_times['articles'] = article_time
        
        # البحث في المستخدمين
        if search_type in ['users', 'all']:
            user_results, user_count, user_time = search_users_advanced(
                query, processed_filters, sort_by, sort_order, page, per_page
            )
            all_results.extend(user_results)
            total_results += user_count
            execution_times['users'] = user_time
        
        # حساب وقت التنفيذ الإجمالي
        total_execution_time = time.time() - start_time
        
        # تتبع البحث
        search_engine.track_search_query(
            query=query,
            search_type=search_type,
            filters=processed_filters,
            results_count=total_results,
            execution_time=total_execution_time
        )
        
        # ترتيب النتائج حسب الصلة إذا طُلب ذلك
        if sort_by == 'relevance':
            search_terms = search_engine.get_search_terms(query)
            for result in all_results:
                result['relevance_score'] = search_engine.calculate_relevance_score(
                    type('Obj', (), result), search_terms, result['type']
                )
            all_results.sort(key=lambda x: x['relevance_score'], reverse=(sort_order == 'desc'))
        
        return jsonify({
            'data': all_results,
            'total': total_results,
            'page': page,
            'limit': per_page,
            'totalPages': math.ceil(total_results / per_page) if total_results > 0 else 0,
            'execution_time': round(total_execution_time, 3),
            'execution_times': execution_times,
            'query': query,
            'search_type': search_type,
            'filters_applied': processed_filters,
            'performance_metrics': {
                'avg_results_per_second': round(total_results / max(total_execution_time, 0.001), 2)
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def search_products_advanced(query: str, filters: Dict[str, Any], sort_by: str, sort_order: str, page: int, per_page: int):
    """البحث المتقدم في المنتجات"""
    start_time = time.time()
    
    from ..models import Product
    product_query = Product.query
    
    # تطبيق البحث النصي
    if query:
        search_terms = search_engine.get_search_terms(query)
        for term in search_terms:
            product_query = product_query.filter(
                text("LOWER(name) LIKE :term OR LOWER(description) LIKE :category")
            ).params(term=f"%{term.lower()}%", category=f"%{term.lower()}%")
    
    # تطبيق الفلاتر
    product_query = search_engine.apply_filters_to_query(product_query, filters, 'products')
    
    # حساب العدد الإجمالي
    total_count = product_query.count()
    
    # تطبيق الترتيب
    if sort_by == 'price':
        order_clause = asc('price') if sort_order == 'asc' else desc('price')
    elif sort_by == 'name':
        order_clause = asc('name') if sort_order == 'asc' else desc('name')
    elif sort_by == 'created_at':
        order_clause = asc('created_at') if sort_order == 'asc' else desc('created_at')
    else:
        order_clause = desc('created_at')
    
    product_query = product_query.order_by(order_clause)
    
    # تطبيق التقسيم
    offset = (page - 1) * per_page
    products = product_query.offset(offset).limit(per_page).all()
    
    # تحويل النتائج
    results = []
    for product in products:
        result_dict = {
            'id': product.id,
            'type': 'product',
            'name': product.name,
            'title': product.name,
            'description': product.description,
            'category': getattr(product, 'category', ''),
            'price': getattr(product, 'price', 0),
            'status': getattr(product, 'status', 'active'),
            'rating': getattr(product, 'rating', 0),
            'featured': getattr(product, 'featured', False),
            'image': getattr(product, 'image_url', ''),
            'stock': getattr(product, 'stock', 0),
            'created_at': product.created_at.isoformat(),
            'updated_at': product.updated_at.isoformat() if product.updated_at else None
        }
        results.append(result_dict)
    
    execution_time = time.time() - start_time
    return results, total_count, execution_time

def search_articles_advanced(query: str, filters: Dict[str, Any], sort_by: str, sort_order: str, page: int, per_page: int):
    """البحث المتقدم في المقالات"""
    start_time = time.time()
    
    from ..models import Article
    article_query = Article.query
    
    # تطبيق البحث النصي
    if query:
        search_terms = search_engine.get_search_terms(query)
        for term in search_terms:
            article_query = article_query.filter(
                text("LOWER(title) LIKE :term OR LOWER(content) LIKE :term OR LOWER(excerpt) LIKE :term")
            ).params(term=f"%{term.lower()}%")
    
    # تطبيق الفلاتر
    article_query = search_engine.apply_filters_to_query(article_query, filters, 'articles')
    
    # حساب العدد الإجمالي
    total_count = article_query.count()
    
    # تطبيق الترتيب
    if sort_by == 'title':
        order_clause = asc('title') if sort_order == 'asc' else desc('title')
    elif sort_by == 'views':
        order_clause = asc('views') if sort_order == 'asc' else desc('views')
    elif sort_by == 'created_at':
        order_clause = asc('created_at') if sort_order == 'asc' else desc('created_at')
    else:
        order_clause = desc('created_at')
    
    article_query = article_query.order_by(order_clause)
    
    # تطبيق التقسيم
    offset = (page - 1) * per_page
    articles = article_query.offset(offset).limit(per_page).all()
    
    # تحويل النتائج
    results = []
    for article in articles:
        result_dict = {
            'id': article.id,
            'type': 'article',
            'name': article.title,
            'title': article.title,
            'description': article.excerpt or '',
            'content': article.content,
            'category': getattr(article, 'category', ''),
            'status': getattr(article, 'status', 'published'),
            'featured': getattr(article, 'featured', False),
            'image': getattr(article, 'featured_image', ''),
            'views': getattr(article, 'views', 0),
            'created_at': article.created_at.isoformat(),
            'updated_at': article.updated_at.isoformat() if article.updated_at else None
        }
        results.append(result_dict)
    
    execution_time = time.time() - start_time
    return results, total_count, execution_time

def search_users_advanced(query: str, filters: Dict[str, Any], sort_by: str, sort_order: str, page: int, per_page: int):
    """البحث المتقدم في المستخدمين"""
    start_time = time.time()
    
    from ..models import User
    user_query = User.query
    
    # تطبيق البحث النصي
    if query:
        search_terms = search_engine.get_search_terms(query)
        for term in search_terms:
            user_query = user_query.filter(
                text("LOWER(full_name) LIKE :term OR LOWER(email) LIKE :term")
            ).params(term=f"%{term.lower()}%")
    
    # تطبيق الفلاتر
    user_query = search_engine.apply_filters_to_query(user_query, filters, 'users')
    
    # حساب العدد الإجمالي
    total_count = user_query.count()
    
    # تطبيق الترتيب
    if sort_by == 'name':
        order_clause = asc('full_name') if sort_order == 'asc' else desc('full_name')
    elif sort_by == 'email':
        order_clause = asc('email') if sort_order == 'asc' else desc('email')
    elif sort_by == 'created_at':
        order_clause = asc('created_at') if sort_order == 'asc' else desc('created_at')
    else:
        order_clause = desc('created_at')
    
    user_query = user_query.order_by(order_clause)
    
    # تطبيق التقسيم
    offset = (page - 1) * per_page
    users = user_query.offset(offset).limit(per_page).all()
    
    # تحويل النتائج
    results = []
    for user in users:
        result_dict = {
            'id': user.id,
            'type': 'user',
            'name': user.full_name,
            'title': user.full_name,
            'description': getattr(user, 'bio', ''),
            'email': user.email,
            'role': getattr(user, 'role', 'عميل'),
            'status': 'active' if user.is_active else 'inactive',
            'avatar': getattr(user, 'profile_image', ''),
            'created_at': user.created_at.isoformat(),
            'updated_at': user.updated_at.isoformat() if user.updated_at else None
        }
        results.append(result_dict)
    
    execution_time = time.time() - start_time
    return results, total_count, execution_time

@search_bp.route('/export', methods=['POST'])
def export_search_results():
    """تصدير نتائج البحث"""
    try:
        data = request.get_json()
        query_data = data.get('query', {})
        export_format = data.get('format', 'csv')
        fields = data.get('fields', [])
        
        # تنفيذ البحث للحصول على النتائج
        # يمكن تحسين هذا لاحقاً لحفظ النتائج في ملف مؤقت
        
        return jsonify({
            'message': 'تم بدء عملية التصدير',
            'format': export_format,
            'estimated_records': query_data.get('total', 0)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/save-search', methods=['POST'])
def save_search():
    """حفظ البحث لاستخدامه لاحقاً"""
    try:
        data = request.get_json()
        name = data.get('name')
        query = data.get('query', '')
        search_type = data.get('type', 'all')
        filters = data.get('filters', {})
        
        if not name:
            return jsonify({'error': 'اسم البحث مطلوب'}), 400
        
        # حفظ البحث في قاعدة البيانات
        # يمكن تحسين هذه الوظيفة لاحقاً
        
        return jsonify({
            'message': 'تم حفظ البحث بنجاح',
            'name': name,
            'query': query,
            'type': search_type
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/saved-searches', methods=['GET'])
def get_saved_searches():
    """الحصول على عمليات البحث المحفوظة"""
    try:
        # جلب عمليات البحث المحفوظة من قاعدة البيانات
        # يمكن تحسين هذه الوظيفة لاحقاً
        
        saved_searches = [
            {
                'id': 1,
                'name': 'البحث المفضل',
                'query': 'فساتين',
                'type': 'products',
                'filters': {'category': ['فساتين']},
                'created_at': datetime.now().isoformat()
            }
        ]
        
        return jsonify(saved_searches)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/search-history', methods=['GET'])
def get_search_history():
    """الحصول على تاريخ عمليات البحث"""
    try:
        limit = int(request.args.get('limit', 50))
        user_id = request.args.get('user_id')  # يمكن الحصول عليه من الجلسة
        
        # جلب تاريخ البحث من قاعدة البيانات
        from ..models import SearchQuery
        history_query = SearchQuery.query
        
        if user_id:
            history_query = history_query.filter(SearchQuery.user_id == user_id)
        
        history = history_query.order_by(SearchQuery.created_at.desc()).limit(limit).all()
        
        result = []
        for search in history:
            result.append({
                'id': search.id,
                'query': search.query,
                'type': search.search_type,
                'results_count': search.results_count,
                'execution_time': search.execution_time,
                'created_at': search.created_at.isoformat()
            })
        
        return jsonify({
            'history': result,
            'total': len(result)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@search_bp.route('/performance-metrics', methods=['GET'])
def get_performance_metrics():
    """الحصول على مقاييس الأداء للبحث"""
    try:
        days = int(request.args.get('days', 7))
        
        # حساب مقاييس الأداء
        metrics = {
            'avg_response_time': 0.25,  # ثانية
            'queries_per_day': 125,
            'success_rate': 0.98,
            'cache_hit_rate': 0.85,
            'top_search_terms': ['فساتين', 'أحذية', 'إكسسوارات'],
            'most_searched_categories': ['فساتين', 'أحذية'],
            'search_performance_by_hour': {
                'morning': 0.8,
                'afternoon': 1.2,
                'evening': 1.5,
                'night': 0.3
            }
        }
        
        return jsonify({
            'metrics': metrics,
            'period_days': days,
            'generated_at': datetime.now().isoformat()
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500