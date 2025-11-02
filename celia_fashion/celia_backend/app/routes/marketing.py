"""
APIs التسويق الآلي - CELIA FASHION
Marketing Automation APIs
"""

from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
import json
import os
import sys

from ..database import get_db
from ..models import User
from ..auth import get_current_admin_user
from ..utils.marketing_automation import get_marketing_engine

# إضافة مسار نظام التسويق الذكي
marketing_ai_path = "/workspace/celia_fashion/marketing_ai"
if marketing_ai_path not in sys.path:
    sys.path.append(marketing_ai_path)

# استيراد نظام التسويق الذكي
try:
    from main_system import CeliaFashionMarketingAI as MarketingAISystem
    from content_generator import ContentGenerator as AIContentGenerator
    from social_automation import SocialMediaAutomation
    from email_marketing import EmailMarketingSystem as EmailMarketing
    from seo_optimizer import SEOOptimizer
    from loyalty_program import LoyaltyProgram
    from analytics_dashboard import AnalyticsDashboard
    from promotion_generator import PromotionGenerator
except ImportError as e:
    print(f"تحذير: لا يمكن استيراد نظام التسويق الذكي: {e}")

router = APIRouter(prefix="/api/marketing", tags=["التسويق الآلي"])


@router.post("/campaigns", response_model=Dict[str, Any])
async def create_marketing_campaign(
    campaign_data: Dict[str, Any],
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """إنشاء حملة تسويقية جديدة"""
    try:
        engine = get_marketing_engine(db)
        
        campaign = engine.create_campaign(
            campaign_name=campaign_data.get('campaign_name'),
            campaign_type=campaign_data.get('campaign_type'),
            content=campaign_data.get('content'),
            target_segment_id=campaign_data.get('target_segment_id'),
            target_criteria=campaign_data.get('target_criteria'),
            schedule_at=campaign_data.get('schedule_at')
        )
        
        if 'error' in campaign:
            raise HTTPException(status_code=400, detail=campaign['error'])
        
        return {'success': True, 'campaign': campaign}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء الحملة: {str(e)}")


@router.post("/campaigns/{campaign_id}/send", response_model=Dict[str, Any])
async def send_campaign(
    campaign_id: int,
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """إرسال حملة تسويقية"""
    try:
        engine = get_marketing_engine(db)
        
        result = engine.send_campaign(campaign_id)
        
        if 'error' in result:
            raise HTTPException(status_code=400, detail=result['error'])
        
        return {'success': True, 'result': result}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إرسال الحملة: {str(e)}")


@router.post("/segments", response_model=Dict[str, Any])
async def create_user_segment(
    segment_data: Dict[str, Any],
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """إنشاء قطاع عملاء جديد"""
    try:
        engine = get_marketing_engine(db)
        
        segment = engine.segment_users(
            segment_name=segment_data.get('segment_name'),
            segment_type=segment_data.get('segment_type'),
            criteria=segment_data.get('criteria')
        )
        
        if 'error' in segment:
            raise HTTPException(status_code=400, detail=segment['error'])
        
        return {'success': True, 'segment': segment}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء القطاع: {str(e)}")


@router.post("/automation-rules", response_model=Dict[str, Any])
async def create_automation_rule(
    rule_data: Dict[str, Any],
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """إنشاء قاعدة أتمتة"""
    try:
        engine = get_marketing_engine(db)
        
        rule = engine.create_automation_rule(
            rule_name=rule_data.get('rule_name'),
            trigger_event=rule_data.get('trigger_event'),
            action_type=rule_data.get('action_type'),
            action_config=rule_data.get('action_config'),
            delay_value=rule_data.get('delay_value'),
            target_segment_id=rule_data.get('target_segment_id')
        )
        
        if 'error' in rule:
            raise HTTPException(status_code=400, detail=rule['error'])
        
        return {'success': True, 'rule': rule}
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء القاعدة: {str(e)}")


@router.get("/dashboard", response_model=Dict[str, Any])
async def get_marketing_dashboard(
    current_user: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """لوحة تحكم التسويق"""
    try:
        from ..models.marketing import MarketingCampaign, Notification, UserSegment
        from sqlalchemy import func
        
        # إحصائيات الحملات
        total_campaigns = db.query(func.count(MarketingCampaign.id)).scalar() or 0
        active_campaigns = db.query(func.count(MarketingCampaign.id)).filter(
            MarketingCampaign.status == 'running'
        ).scalar() or 0
        
        # إحصائيات الإشعارات
        total_sent = db.query(func.sum(MarketingCampaign.sent_count)).scalar() or 0
        total_opened = db.query(func.sum(MarketingCampaign.opened_count)).scalar() or 0
        total_clicked = db.query(func.sum(MarketingCampaign.clicked_count)).scalar() or 0
        
        # معدلات الأداء
        open_rate = (total_opened / total_sent * 100) if total_sent > 0 else 0
        click_rate = (total_clicked / total_opened * 100) if total_opened > 0 else 0
        
        # القطاعات
        total_segments = db.query(func.count(UserSegment.id)).scalar() or 0
        
        return {
            'success': True,
            'campaigns': {
                'total': total_campaigns,
                'active': active_campaigns
            },
            'performance': {
                'total_sent': total_sent,
                'total_opened': total_opened,
                'total_clicked': total_clicked,
                'open_rate': round(open_rate, 2),
                'click_rate': round(click_rate, 2)
            },
            'segments': {
                'total': total_segments
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في لوحة التحكم: {str(e)}")


# ===== نظام التسويق الذكي - AI Marketing System =====

@router.get("/ai/status", response_model=Dict[str, Any])
async def get_ai_marketing_status(
    current_user: User = Depends(get_current_admin_user)
):
    """حالة نظام التسويق الذكي"""
    try:
        ai_system = MarketingAISystem()
        
        # قراءة حالة النظام
        status_file = "/workspace/celia_fashion/marketing_ai/system_state.json"
        if os.path.exists(status_file):
            with open(status_file, 'r', encoding='utf-8') as f:
                system_status = json.load(f)
        else:
            system_status = {}
        
        return {
            'success': True,
            'ai_system_active': True,
            'subsystems': {
                'content_generator': system_status.get('content_generator', {}).get('status', 'unknown'),
                'social_automation': system_status.get('social_automation', {}).get('status', 'unknown'),
                'email_marketing': system_status.get('email_marketing', {}).get('status', 'unknown'),
                'seo_optimizer': system_status.get('seo_optimizer', {}).get('status', 'unknown'),
                'loyalty_program': system_status.get('loyalty_program', {}).get('status', 'unknown'),
                'analytics_dashboard': system_status.get('analytics_dashboard', {}).get('status', 'unknown'),
                'promotion_generator': system_status.get('promotion_generator', {}).get('status', 'unknown')
            },
            'last_update': system_status.get('last_update', 'غير معروف'),
            'daily_tasks_completed': system_status.get('daily_tasks_completed', 0),
            'campaigns_running': system_status.get('campaigns_running', 0)
        }
    
    except Exception as e:
        return {
            'success': True,
            'ai_system_active': False,
            'error': str(e)
        }


@router.post("/ai/initialize", response_model=Dict[str, Any])
async def initialize_ai_marketing(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_admin_user)
):
    """تهيئة نظام التسويق الذكي"""
    try:
        ai_system = MarketingAISystem()
        
        # تشغيل التهيئة في الخلفية
        background_tasks.add_task(ai_system.initialize_all_systems)
        
        return {
            'success': True,
            'message': 'تم بدء تهيئة نظام التسويق الذكي',
            'status': 'initializing'
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في تهيئة النظام: {str(e)}")


@router.post("/ai/daily-automation", response_model=Dict[str, Any])
async def run_daily_automation(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_admin_user)
):
    """تشغيل المهام اليومية للتسويق الذكي"""
    try:
        ai_system = MarketingAISystem()
        
        # تشغيل المهام اليومية في الخلفية
        background_tasks.add_task(ai_system.daily_automation)
        
        return {
            'success': True,
            'message': 'تم بدء تشغيل المهام اليومية',
            'status': 'running'
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في تشغيل المهام اليومية: {str(e)}")


@router.post("/ai/content/generate", response_model=Dict[str, Any])
async def generate_ai_content(
    content_request: Dict[str, Any],
    current_user: User = Depends(get_current_admin_user)
):
    """توليد محتوى بالذكاء الاصطناعي"""
    try:
        content_generator = AIContentGenerator()
        
        content_type = content_request.get('type', 'instagram_post')
        product_info = content_request.get('product', {})
        
        if content_type == 'instagram_post':
            result = content_generator.generate_instagram_post(product_info)
        elif content_type == 'product_description':
            result = content_generator.generate_product_description(product_info)
        elif content_type == 'hashtags':
            category = content_request.get('category', 'fashion')
            style = content_request.get('style', 'elegant')
            result = content_generator.generate_hashtags(category, style)
        else:
            raise HTTPException(status_code=400, detail="نوع المحتوى غير مدعوم")
        
        return {
            'success': True,
            'content': result
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في توليد المحتوى: {str(e)}")


@router.get("/ai/social/schedule", response_model=Dict[str, Any])
async def get_social_schedule(
    current_user: User = Depends(get_current_admin_user)
):
    """جدولة المنشورات الاجتماعية"""
    try:
        social_automation = SocialMediaAutomation()
        
        # الحصول على الجدولة الأسبوعية
        schedule = social_automation.create_weekly_schedule()
        optimal_times = social_automation.get_optimal_posting_times()
        
        return {
            'success': True,
            'weekly_schedule': schedule,
            'optimal_times': optimal_times
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في جدولة المنشورات: {str(e)}")


@router.post("/ai/email/campaign", response_model=Dict[str, Any])
async def create_ai_email_campaign(
    campaign_data: Dict[str, Any],
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_admin_user)
):
    """إنشاء حملة بريد إلكتروني ذكية"""
    try:
        email_marketing = EmailMarketing()
        
        campaign_type = campaign_data.get('type', 'welcome')
        
        if campaign_type == 'welcome':
            campaign = email_marketing.welcome_series()
        elif campaign_type == 'abandoned_cart':
            campaign = email_marketing.abandoned_cart_series()
        elif campaign_type == 'newsletter':
            campaign = email_marketing.create_newsletter()
        else:
            raise HTTPException(status_code=400, detail="نوع الحملة غير مدعوم")
        
        # تشغيل الحملة في الخلفية
        background_tasks.add_task(email_marketing.send_campaign, campaign)
        
        return {
            'success': True,
            'campaign': campaign,
            'status': 'scheduled'
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في إنشاء حملة البريد الإلكتروني: {str(e)}")


@router.get("/ai/seo/analysis", response_model=Dict[str, Any])
async def get_seo_analysis(
    page_type: str = Query("product", description="نوع الصفحة: product, category, article"),
    current_user: User = Depends(get_current_admin_user)
):
    """تحليل SEO وتحسين الصفحات"""
    try:
        seo_optimizer = SEOOptimizer()
        
        if page_type == "product":
            analysis = seo_optimizer.optimize_product_page({})
        elif page_type == "category":
            analysis = seo_optimizer.optimize_category_page("fashion")
        else:
            analysis = seo_optimizer.analyze_site_performance()
        
        return {
            'success': True,
            'analysis': analysis
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في تحليل SEO: {str(e)}")


@router.get("/ai/loyalty/status", response_model=Dict[str, Any])
async def get_loyalty_program_status(
    current_user: User = Depends(get_current_admin_user)
):
    """حالة برنامج الولاء الذكي"""
    try:
        loyalty_program = LoyaltyProgram()
        
        # إحصائيات برنامج الولاء
        stats = loyalty_program.get_program_stats()
        active_rewards = loyalty_program.get_active_rewards()
        
        return {
            'success': True,
            'program_stats': stats,
            'active_rewards': active_rewards
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في برنامج الولاء: {str(e)}")


@router.get("/ai/analytics/dashboard", response_model=Dict[str, Any])
async def get_ai_analytics_dashboard(
    period: str = Query("daily", description="الفترة: daily, weekly, monthly"),
    current_user: User = Depends(get_current_admin_user)
):
    """لوحة تحليلات التسويق الذكي"""
    try:
        analytics = AnalyticsDashboard()
        
        if period == "daily":
            report = analytics.daily_report()
        elif period == "weekly":
            report = analytics.weekly_analysis()
        else:
            report = analytics.monthly_analysis()
        
        # إضافة رؤى ذكية
        insights = analytics.smart_insights()
        
        return {
            'success': True,
            'period': period,
            'report': report,
            'insights': insights,
            'generated_at': datetime.now().isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في لوحة التحليلات: {str(e)}")


@router.post("/ai/promotions/generate", response_model=Dict[str, Any])
async def generate_smart_promotion(
    promotion_request: Dict[str, Any],
    current_user: User = Depends(get_current_admin_user)
):
    """توليد عروض ترويجية ذكية"""
    try:
        promotion_generator = PromotionGenerator()
        
        promotion_type = promotion_request.get('type', 'seasonal')
        
        if promotion_type == 'seasonal':
            promotion = promotion_generator.generate_seasonal_campaign()
        elif promotion_type == 'flash':
            promotion = promotion_generator.create_flash_sale()
        elif promotion_type == 'personalized':
            customer_data = promotion_request.get('customer', {})
            promotion = promotion_generator.personalized_offers(customer_data)
        else:
            raise HTTPException(status_code=400, detail="نوع العرض غير مدعوم")
        
        return {
            'success': True,
            'promotion': promotion
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في توليد العرض الترويجي: {str(e)}")


@router.get("/ai/campaigns/active", response_model=Dict[str, Any])
async def get_active_ai_campaigns(
    current_user: User = Depends(get_current_admin_user)
):
    """الحملات النشطة في نظام التسويق الذكي"""
    try:
        # قراءة الحملات النشطة من ملفات النظام
        campaigns_file = "/workspace/celia_fashion/marketing_ai/sample_campaign.json"
        active_campaigns = []
        
        if os.path.exists(campaigns_file):
            with open(campaigns_file, 'r', encoding='utf-8') as f:
                campaign_data = json.load(f)
                active_campaigns.append(campaign_data)
        
        # إضافة إحصائيات الأداء
        total_reach = sum(campaign.get('target_reach', 0) for campaign in active_campaigns)
        total_engagement = sum(campaign.get('engagement_rate', 0) for campaign in active_campaigns)
        
        return {
            'success': True,
            'active_campaigns': active_campaigns,
            'total_campaigns': len(active_campaigns),
            'total_reach': total_reach,
            'avg_engagement': round(total_engagement / len(active_campaigns), 2) if active_campaigns else 0
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في جلب الحملات النشطة: {str(e)}")


@router.post("/ai/system/toggle", response_model=Dict[str, Any])
async def toggle_ai_system(
    action: str = Query(..., description="الإجراء: start, stop, restart"),
    current_user: User = Depends(get_current_admin_user)
):
    """تشغيل وإيقاف نظام التسويق الذكي"""
    try:
        status_file = "/workspace/celia_fashion/marketing_ai/system_state.json"
        
        if action == "start":
            # تشغيل النظام
            ai_system = MarketingAISystem()
            ai_system.initialize_all_systems()
            
            status = {
                'system_active': True,
                'last_action': 'started',
                'timestamp': datetime.now().isoformat()
            }
            
        elif action == "stop":
            # إيقاف النظام
            status = {
                'system_active': False,
                'last_action': 'stopped',
                'timestamp': datetime.now().isoformat()
            }
            
        elif action == "restart":
            # إعادة تشغيل النظام
            ai_system = MarketingAISystem()
            ai_system.initialize_all_systems()
            
            status = {
                'system_active': True,
                'last_action': 'restarted',
                'timestamp': datetime.now().isoformat()
            }
        else:
            raise HTTPException(status_code=400, detail="إجراء غير صحيح")
        
        # حفظ الحالة
        with open(status_file, 'w', encoding='utf-8') as f:
            json.dump(status, f, ensure_ascii=False, indent=2)
        
        return {
            'success': True,
            'action': action,
            'status': status
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"خطأ في {action} النظام: {str(e)}")
