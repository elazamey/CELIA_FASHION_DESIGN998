"""
نظام التوصيات الذكي - CELIA FASHION
ML-based Product Recommendation System باستخدام خوارزميات التعلم الآلي
"""

import logging
import numpy as np
import pandas as pd
from typing import List, Dict, Any, Optional, Tuple
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_
from collections import defaultdict, Counter
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
import json

from ..models import Product, Order, OrderItem, User, Review
from ..models.ml_models import ProductRecommendation, UserInteraction

logger = logging.getLogger(__name__)


class RecommendationEngine:
    """محرك التوصيات الذكي"""
    
    def __init__(self, db: Session):
        """تهيئة محرك التوصيات"""
        self.db = db
        self.scaler = MinMaxScaler()
        self.model_version = "1.0.0"
    
    def get_recommendations(
        self,
        user_id: Optional[int] = None,
        product_id: Optional[int] = None,
        recommendation_type: str = "hybrid",
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """
        الحصول على توصيات المنتجات
        
        Args:
            user_id: معرف المستخدم (للتوصيات الشخصية)
            product_id: معرف المنتج (للمنتجات المشابهة)
            recommendation_type: نوع التوصية ('collaborative', 'content_based', 'hybrid', 'trending')
            limit: عدد التوصيات المطلوبة
        
        Returns:
            قائمة بالمنتجات الموصى بها مع النقاط
        """
        try:
            if recommendation_type == "collaborative" and user_id:
                recommendations = self._collaborative_filtering(user_id, limit)
            
            elif recommendation_type == "content_based" and product_id:
                recommendations = self._content_based_filtering(product_id, limit)
            
            elif recommendation_type == "trending":
                recommendations = self._get_trending_products(limit)
            
            elif recommendation_type == "hybrid":
                if user_id and product_id:
                    # دمج التصفية التعاونية والمحتوى
                    collab_recs = self._collaborative_filtering(user_id, limit // 2)
                    content_recs = self._content_based_filtering(product_id, limit // 2)
                    recommendations = self._merge_recommendations([collab_recs, content_recs], limit)
                
                elif user_id:
                    # توصيات شخصية + ترند
                    personal_recs = self._collaborative_filtering(user_id, limit * 2 // 3)
                    trending_recs = self._get_trending_products(limit // 3)
                    recommendations = self._merge_recommendations([personal_recs, trending_recs], limit)
                
                elif product_id:
                    # منتجات مشابهة + ترند
                    similar_recs = self._content_based_filtering(product_id, limit * 2 // 3)
                    trending_recs = self._get_trending_products(limit // 3)
                    recommendations = self._merge_recommendations([similar_recs, trending_recs], limit)
                
                else:
                    # فقط المنتجات الرائجة
                    recommendations = self._get_trending_products(limit)
            
            else:
                logger.warning(f"نوع توصية غير معروف: {recommendation_type}")
                recommendations = self._get_trending_products(limit)
            
            # حفظ التوصيات في قاعدة البيانات
            self._save_recommendations(user_id, recommendations, recommendation_type)
            
            return recommendations
        
        except Exception as e:
            logger.error(f"خطأ في الحصول على التوصيات: {e}")
            # إرجاع توصيات افتراضية
            return self._get_trending_products(limit)
    
    def _collaborative_filtering(self, user_id: int, limit: int = 10) -> List[Dict[str, Any]]:
        """
        التصفية التعاونية - بناءً على سلوك المستخدمين المشابهين
        """
        try:
            # الحصول على منتجات المستخدم الحالي
            user_products = self.db.query(Product.id).join(
                OrderItem, Product.id == OrderItem.product_id
            ).join(
                Order, OrderItem.order_id == Order.id
            ).filter(
                Order.user_id == user_id,
                Order.status != 'cancelled'
            ).distinct().all()
            
            user_product_ids = [p.id for p in user_products]
            
            if not user_product_ids:
                # المستخدم الجديد - إرجاع المنتجات الشائعة
                return self._get_popular_products(limit)
            
            # العثور على مستخدمين مشابهين (اشتروا نفس المنتجات)
            similar_users = self.db.query(Order.user_id).join(
                OrderItem, Order.id == OrderItem.order_id
            ).filter(
                OrderItem.product_id.in_(user_product_ids),
                Order.user_id != user_id,
                Order.status != 'cancelled'
            ).group_by(Order.user_id).having(
                func.count(OrderItem.product_id) >= 2  # على الأقل منتجان مشتركان
            ).limit(50).all()
            
            similar_user_ids = [u.user_id for u in similar_users]
            
            if not similar_user_ids:
                return self._get_popular_products(limit)
            
            # الحصول على منتجات المستخدمين المشابهين
            recommended_products = self.db.query(
                Product,
                func.count(OrderItem.id).label('purchase_count'),
                func.avg(Review.rating).label('avg_rating')
            ).join(
                OrderItem, Product.id == OrderItem.product_id
            ).join(
                Order, OrderItem.order_id == Order.id
            ).outerjoin(
                Review, Product.id == Review.product_id
            ).filter(
                Order.user_id.in_(similar_user_ids),
                Product.id.notin_(user_product_ids),  # استثناء المنتجات المشتراة
                Product.is_active == True,
                Product.quantity > 0
            ).group_by(
                Product.id
            ).order_by(
                desc('purchase_count'),
                desc('avg_rating')
            ).limit(limit * 2).all()
            
            # تحويل إلى قائمة توصيات مع حساب النقاط
            recommendations = []
            for product, purchase_count, avg_rating in recommended_products:
                # حساب نقاط التوصية
                score = self._calculate_recommendation_score(
                    product=product,
                    purchase_count=purchase_count,
                    avg_rating=avg_rating or 0,
                    recommendation_type='collaborative'
                )
                
                recommendations.append({
                    'product_id': product.id,
                    'product': product,
                    'score': score,
                    'confidence': 0.85,
                    'reasoning': {
                        'type': 'collaborative',
                        'purchase_count': purchase_count,
                        'avg_rating': avg_rating,
                        'similar_users_count': len(similar_user_ids)
                    }
                })
            
            # ترتيب حسب النقاط
            recommendations.sort(key=lambda x: x['score'], reverse=True)
            
            return recommendations[:limit]
        
        except Exception as e:
            logger.error(f"خطأ في التصفية التعاونية: {e}")
            return []
    
    def _content_based_filtering(self, product_id: int, limit: int = 10) -> List[Dict[str, Any]]:
        """
        التصفية بالمحتوى - بناءً على خصائص المنتج
        """
        try:
            # الحصول على المنتج الأساسي
            base_product = self.db.query(Product).filter(Product.id == product_id).first()
            
            if not base_product:
                return []
            
            # البحث عن منتجات مشابهة
            query = self.db.query(Product).filter(
                Product.id != product_id,
                Product.is_active == True,
                Product.quantity > 0
            )
            
            # التشابه في الفئات
            if base_product.categories:
                category_ids = [c.id for c in base_product.categories]
                query = query.filter(
                    Product.categories.any(Category.id.in_(category_ids))
                )
            
            # الحصول على المنتجات المرشحة
            candidate_products = query.limit(100).all()
            
            if not candidate_products:
                return []
            
            # حساب التشابه لكل منتج
            similarities = []
            for product in candidate_products:
                similarity_score = self._calculate_product_similarity(base_product, product)
                
                similarities.append({
                    'product_id': product.id,
                    'product': product,
                    'score': similarity_score,
                    'confidence': 0.80,
                    'reasoning': {
                        'type': 'content_based',
                        'similarity_score': similarity_score,
                        'base_product_id': product_id
                    }
                })
            
            # ترتيب حسب التشابه
            similarities.sort(key=lambda x: x['score'], reverse=True)
            
            return similarities[:limit]
        
        except Exception as e:
            logger.error(f"خطأ في التصفية بالمحتوى: {e}")
            return []
    
    def _get_trending_products(self, limit: int = 10) -> List[Dict[str, Any]]:
        """الحصول على المنتجات الرائجة"""
        try:
            # حساب تاريخ البداية (آخر 7 أيام)
            start_date = datetime.utcnow() - timedelta(days=7)
            
            # استعلام المنتجات الأكثر مبيعاً مؤخراً
            trending_products = self.db.query(
                Product,
                func.count(OrderItem.id).label('recent_sales'),
                func.sum(OrderItem.quantity).label('total_quantity'),
                func.avg(Review.rating).label('avg_rating')
            ).join(
                OrderItem, Product.id == OrderItem.product_id
            ).join(
                Order, OrderItem.order_id == Order.id
            ).outerjoin(
                Review, Product.id == Review.product_id
            ).filter(
                Order.created_at >= start_date,
                Order.status != 'cancelled',
                Product.is_active == True,
                Product.quantity > 0
            ).group_by(
                Product.id
            ).order_by(
                desc('recent_sales'),
                desc('avg_rating')
            ).limit(limit).all()
            
            # تحويل إلى قائمة توصيات
            recommendations = []
            for product, recent_sales, total_quantity, avg_rating in trending_products:
                score = self._calculate_trending_score(
                    recent_sales=recent_sales,
                    total_quantity=total_quantity,
                    avg_rating=avg_rating or 0
                )
                
                recommendations.append({
                    'product_id': product.id,
                    'product': product,
                    'score': score,
                    'confidence': 0.90,
                    'reasoning': {
                        'type': 'trending',
                        'recent_sales': recent_sales,
                        'total_quantity': total_quantity,
                        'avg_rating': avg_rating
                    }
                })
            
            return recommendations
        
        except Exception as e:
            logger.error(f"خطأ في الحصول على المنتجات الرائجة: {e}")
            return []
    
    def _get_popular_products(self, limit: int = 10) -> List[Dict[str, Any]]:
        """الحصول على المنتجات الشائعة (للمستخدمين الجدد)"""
        try:
            popular_products = self.db.query(
                Product,
                func.count(OrderItem.id).label('total_orders'),
                func.avg(Review.rating).label('avg_rating')
            ).join(
                OrderItem, Product.id == OrderItem.product_id
            ).join(
                Order, OrderItem.order_id == Order.id
            ).outerjoin(
                Review, Product.id == Review.product_id
            ).filter(
                Order.status != 'cancelled',
                Product.is_active == True,
                Product.quantity > 0
            ).group_by(
                Product.id
            ).order_by(
                desc('total_orders'),
                desc('avg_rating')
            ).limit(limit).all()
            
            recommendations = []
            for product, total_orders, avg_rating in popular_products:
                recommendations.append({
                    'product_id': product.id,
                    'product': product,
                    'score': 0.75,  # نقاط متوسطة
                    'confidence': 0.70,
                    'reasoning': {
                        'type': 'popular',
                        'total_orders': total_orders,
                        'avg_rating': avg_rating
                    }
                })
            
            return recommendations
        
        except Exception as e:
            logger.error(f"خطأ في الحصول على المنتجات الشائعة: {e}")
            return []
    
    def _calculate_product_similarity(self, product1: Product, product2: Product) -> float:
        """حساب التشابه بين منتجين"""
        similarity_score = 0.0
        
        # التشابه في الفئات (أهم عامل)
        if product1.categories and product2.categories:
            cat1_ids = set(c.id for c in product1.categories)
            cat2_ids = set(c.id for c in product2.categories)
            category_similarity = len(cat1_ids & cat2_ids) / len(cat1_ids | cat2_ids) if cat1_ids | cat2_ids else 0
            similarity_score += category_similarity * 0.40
        
        # التشابه في السعر
        if product1.price and product2.price:
            price_diff = abs(product1.price - product2.price)
            max_price = max(product1.price, product2.price)
            price_similarity = 1 - (price_diff / max_price) if max_price > 0 else 0
            similarity_score += price_similarity * 0.20
        
        # التشابه في العلامة التجارية
        if product1.brand and product2.brand and product1.brand == product2.brand:
            similarity_score += 0.15
        
        # التشابه في اللون
        if product1.color and product2.color and product1.color == product2.color:
            similarity_score += 0.10
        
        # التشابه في المادة
        if product1.material and product2.material and product1.material == product2.material:
            similarity_score += 0.10
        
        # التشابه في الحجم
        if product1.size and product2.size and product1.size == product2.size:
            similarity_score += 0.05
        
        return min(1.0, similarity_score)
    
    def _calculate_recommendation_score(
        self,
        product: Product,
        purchase_count: int = 0,
        avg_rating: float = 0,
        recommendation_type: str = 'hybrid'
    ) -> float:
        """حساب نقاط التوصية للمنتج"""
        score = 0.0
        
        # نقاط المبيعات (0-0.40)
        normalized_sales = min(1.0, purchase_count / 50.0)  # تطبيع حتى 50 عملية شراء
        score += normalized_sales * 0.40
        
        # نقاط التقييم (0-0.30)
        if avg_rating > 0:
            normalized_rating = avg_rating / 5.0
            score += normalized_rating * 0.30
        
        # نقاط التوفر (0-0.15)
        if product.quantity > 0:
            stock_score = min(1.0, product.quantity / 20.0)  # تطبيع حتى 20 وحدة
            score += stock_score * 0.15
        
        # نقاط المنتج المميز (0-0.10)
        if product.is_featured:
            score += 0.10
        
        # نقاط السعر (0-0.05)
        # المنتجات ذات الأسعار المعقولة تحصل على نقاط أعلى
        if product.price:
            if 20 <= product.price <= 100:
                score += 0.05
            elif 100 < product.price <= 200:
                score += 0.03
            elif product.price < 20:
                score += 0.02
        
        return min(1.0, score)
    
    def _calculate_trending_score(
        self,
        recent_sales: int,
        total_quantity: int,
        avg_rating: float
    ) -> float:
        """حساب نقاط الترند"""
        score = 0.0
        
        # نقاط المبيعات الأخيرة (أهم عامل)
        normalized_sales = min(1.0, recent_sales / 30.0)
        score += normalized_sales * 0.60
        
        # نقاط الكمية المباعة
        normalized_quantity = min(1.0, total_quantity / 100.0)
        score += normalized_quantity * 0.25
        
        # نقاط التقييم
        if avg_rating > 0:
            normalized_rating = avg_rating / 5.0
            score += normalized_rating * 0.15
        
        return min(1.0, score)
    
    def _merge_recommendations(
        self,
        recommendation_lists: List[List[Dict[str, Any]]],
        limit: int
    ) -> List[Dict[str, Any]]:
        """دمج قوائم التوصيات المتعددة"""
        merged = {}
        
        for recs in recommendation_lists:
            for rec in recs:
                product_id = rec['product_id']
                
                if product_id in merged:
                    # زيادة النقاط إذا كان المنتج موجود في أكثر من قائمة
                    merged[product_id]['score'] = (merged[product_id]['score'] + rec['score']) / 2
                    merged[product_id]['confidence'] = max(merged[product_id]['confidence'], rec['confidence'])
                else:
                    merged[product_id] = rec
        
        # تحويل إلى قائمة وترتيب
        result = list(merged.values())
        result.sort(key=lambda x: x['score'], reverse=True)
        
        return result[:limit]
    
    def _save_recommendations(
        self,
        user_id: Optional[int],
        recommendations: List[Dict[str, Any]],
        recommendation_type: str
    ):
        """حفظ التوصيات في قاعدة البيانات"""
        try:
            for rec in recommendations:
                # حذف التوصيات القديمة لنفس المنتج والمستخدم
                if user_id:
                    self.db.query(ProductRecommendation).filter(
                        ProductRecommendation.user_id == user_id,
                        ProductRecommendation.product_id == rec['product_id']
                    ).delete()
                
                # إنشاء توصية جديدة
                new_recommendation = ProductRecommendation(
                    user_id=user_id,
                    product_id=rec['product_id'],
                    recommendation_type=recommendation_type,
                    score=rec['score'],
                    confidence=rec['confidence'],
                    reasoning=rec.get('reasoning'),
                    model_version=self.model_version,
                    model_type='ml_hybrid',
                    expires_at=datetime.utcnow() + timedelta(days=7)  # صلاحية 7 أيام
                )
                
                self.db.add(new_recommendation)
            
            self.db.commit()
            
        except Exception as e:
            logger.error(f"خطأ في حفظ التوصيات: {e}")
            self.db.rollback()
    
    def record_interaction(
        self,
        user_id: Optional[int],
        product_id: int,
        interaction_type: str,
        session_id: Optional[str] = None,
        additional_data: Optional[Dict[str, Any]] = None
    ):
        """تسجيل تفاعل المستخدم"""
        try:
            interaction = UserInteraction(
                user_id=user_id,
                session_id=session_id,
                interaction_type=interaction_type,
                product_id=product_id,
                interaction_data=additional_data,
                created_at=datetime.utcnow()
            )
            
            self.db.add(interaction)
            self.db.commit()
            
            # تحديث إحصائيات التوصية إذا كانت موجودة
            if user_id:
                recommendation = self.db.query(ProductRecommendation).filter(
                    ProductRecommendation.user_id == user_id,
                    ProductRecommendation.product_id == product_id
                ).first()
                
                if recommendation:
                    if interaction_type == 'view':
                        recommendation.shown_count += 1
                        recommendation.last_shown_at = datetime.utcnow()
                    
                    elif interaction_type == 'click':
                        recommendation.click_count += 1
                    
                    elif interaction_type == 'purchase':
                        recommendation.conversion_count += 1
                    
                    self.db.commit()
        
        except Exception as e:
            logger.error(f"خطأ في تسجيل التفاعل: {e}")
            self.db.rollback()


# وظائف مساعدة

def get_recommendation_engine(db: Session) -> RecommendationEngine:
    """الحصول على instance من محرك التوصيات"""
    return RecommendationEngine(db)


def get_personalized_recommendations(
    db: Session,
    user_id: int,
    limit: int = 10
) -> List[Dict[str, Any]]:
    """الحصول على توصيات شخصية للمستخدم"""
    engine = get_recommendation_engine(db)
    return engine.get_recommendations(
        user_id=user_id,
        recommendation_type="hybrid",
        limit=limit
    )


def get_similar_products(
    db: Session,
    product_id: int,
    limit: int = 6
) -> List[Dict[str, Any]]:
    """الحصول على منتجات مشابهة"""
    engine = get_recommendation_engine(db)
    return engine.get_recommendations(
        product_id=product_id,
        recommendation_type="content_based",
        limit=limit
    )


def get_trending_products(db: Session, limit: int = 10) -> List[Dict[str, Any]]:
    """الحصول على المنتجات الرائجة"""
    engine = get_recommendation_engine(db)
    return engine.get_recommendations(
        recommendation_type="trending",
        limit=limit
    )
