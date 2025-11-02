"""
Migration Script - المرحلة 4: AI و Smart Features
إضافة جداول ML و Marketing Automation
"""

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import os
from pathlib import Path

# قراءة معلومات الاتصال بقاعدة البيانات
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./celia_fashion.db")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def run_migration():
    """تنفيذ التهجير"""
    
    db = SessionLocal()
    
    try:
        print("بدء تنفيذ Migration للمرحلة 4...")
        
        # 1. جدول ProductRecommendation
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS product_recommendations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                product_id INTEGER NOT NULL,
                recommendation_type VARCHAR(50) NOT NULL,
                score FLOAT NOT NULL,
                confidence FLOAT NOT NULL,
                reasoning TEXT,
                model_version VARCHAR(20),
                model_type VARCHAR(50),
                shown_count INTEGER DEFAULT 0,
                click_count INTEGER DEFAULT 0,
                conversion_count INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expires_at TIMESTAMP,
                last_shown_at TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (product_id) REFERENCES products(id)
            )
        """))
        print("✅ جدول product_recommendations")
        
        # 2. جدول UserInteraction
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS user_interactions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                session_id VARCHAR(100),
                interaction_type VARCHAR(50) NOT NULL,
                product_id INTEGER,
                category_id INTEGER,
                interaction_data TEXT,
                duration_seconds INTEGER,
                page_url VARCHAR(500),
                referrer_url VARCHAR(500),
                device_type VARCHAR(20),
                browser VARCHAR(50),
                ip_address VARCHAR(45),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (product_id) REFERENCES products(id),
                FOREIGN KEY (category_id) REFERENCES categories(id)
            )
        """))
        print("✅ جدول user_interactions")
        
        # 3. جدول SalesPrediction
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS sales_predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                prediction_period VARCHAR(20) NOT NULL,
                prediction_date TIMESTAMP NOT NULL,
                predicted_sales FLOAT NOT NULL,
                predicted_revenue FLOAT NOT NULL,
                confidence_interval_low FLOAT,
                confidence_interval_high FLOAT,
                actual_sales FLOAT,
                actual_revenue FLOAT,
                model_version VARCHAR(20),
                model_accuracy FLOAT,
                factors TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id)
            )
        """))
        print("✅ جدول sales_predictions")
        
        # 4. جدول InventoryPrediction
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS inventory_predictions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                current_stock INTEGER NOT NULL,
                days_until_stockout INTEGER,
                recommended_reorder_quantity INTEGER,
                recommended_reorder_date TIMESTAMP,
                avg_daily_sales FLOAT NOT NULL,
                sales_velocity FLOAT NOT NULL,
                risk_level VARCHAR(20) NOT NULL,
                stock_status VARCHAR(30) NOT NULL,
                seasonality_factor FLOAT,
                trend_factor FLOAT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id)
            )
        """))
        print("✅ جدول inventory_predictions")
        
        # 5. جدول PriceOptimization
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS price_optimizations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                current_price FLOAT NOT NULL,
                recommended_price FLOAT NOT NULL,
                min_price FLOAT,
                max_price FLOAT,
                expected_demand_change FLOAT,
                expected_revenue_change FLOAT,
                expected_profit_change FLOAT,
                competition_factor FLOAT,
                demand_factor FLOAT,
                inventory_factor FLOAT,
                seasonality_factor FLOAT,
                optimization_strategy VARCHAR(50),
                reasoning TEXT,
                is_applied BOOLEAN DEFAULT 0,
                applied_at TIMESTAMP,
                actual_impact TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expires_at TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id)
            )
        """))
        print("✅ جدول price_optimizations")
        
        # 6. جدول MLModel
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS ml_models (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model_name VARCHAR(100) NOT NULL,
                model_type VARCHAR(50) NOT NULL,
                model_version VARCHAR(20) NOT NULL,
                training_data_size INTEGER,
                features TEXT,
                accuracy FLOAT,
                precision_score FLOAT,
                recall_score FLOAT,
                f1_score FLOAT,
                trained_at TIMESTAMP,
                training_duration_seconds INTEGER,
                is_active BOOLEAN DEFAULT 0,
                is_production BOOLEAN DEFAULT 0,
                hyperparameters TEXT,
                metrics TEXT,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP
            )
        """))
        print("✅ جدول ml_models")
        
        # 7. جدول ABTest
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS ab_tests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                test_name VARCHAR(100) NOT NULL,
                test_type VARCHAR(50) NOT NULL,
                description TEXT,
                variant_a TEXT NOT NULL,
                variant_b TEXT NOT NULL,
                variant_c TEXT,
                status VARCHAR(20) DEFAULT 'draft',
                variant_a_views INTEGER DEFAULT 0,
                variant_a_conversions INTEGER DEFAULT 0,
                variant_b_views INTEGER DEFAULT 0,
                variant_b_conversions INTEGER DEFAULT 0,
                variant_c_views INTEGER DEFAULT 0,
                variant_c_conversions INTEGER DEFAULT 0,
                winner_variant VARCHAR(10),
                confidence_level FLOAT,
                statistical_significance BOOLEAN DEFAULT 0,
                start_date TIMESTAMP,
                end_date TIMESTAMP,
                duration_days INTEGER,
                target_segment TEXT,
                traffic_split FLOAT DEFAULT 0.5,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP
            )
        """))
        print("✅ جدول ab_tests")
        
        # 8. جدول UserSegment
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS user_segments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                segment_name VARCHAR(100) NOT NULL,
                segment_type VARCHAR(50) NOT NULL,
                description TEXT,
                criteria TEXT NOT NULL,
                user_count INTEGER DEFAULT 0,
                avg_order_value FLOAT,
                avg_lifetime_value FLOAT,
                conversion_rate FLOAT,
                segment_value VARCHAR(20),
                engagement_level VARCHAR(20),
                is_active BOOLEAN DEFAULT 1,
                is_dynamic BOOLEAN DEFAULT 1,
                tags TEXT,
                notes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP,
                last_calculated_at TIMESTAMP
            )
        """))
        print("✅ جدول user_segments")
        
        # 9. جدول MarketingCampaign
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS marketing_campaigns (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                campaign_name VARCHAR(200) NOT NULL,
                campaign_type VARCHAR(50) NOT NULL,
                description TEXT,
                subject VARCHAR(200),
                title VARCHAR(100),
                content TEXT NOT NULL,
                html_content TEXT,
                target_segment_id INTEGER,
                target_criteria TEXT,
                status VARCHAR(20) DEFAULT 'draft',
                schedule_type VARCHAR(30) DEFAULT 'immediate',
                scheduled_at TIMESTAMP,
                recurring_pattern VARCHAR(50),
                total_recipients INTEGER DEFAULT 0,
                sent_count INTEGER DEFAULT 0,
                delivered_count INTEGER DEFAULT 0,
                opened_count INTEGER DEFAULT 0,
                clicked_count INTEGER DEFAULT 0,
                converted_count INTEGER DEFAULT 0,
                failed_count INTEGER DEFAULT 0,
                open_rate FLOAT DEFAULT 0.0,
                click_rate FLOAT DEFAULT 0.0,
                conversion_rate FLOAT DEFAULT 0.0,
                revenue_generated FLOAT DEFAULT 0.0,
                roi FLOAT DEFAULT 0.0,
                send_time_optimization BOOLEAN DEFAULT 0,
                personalization_enabled BOOLEAN DEFAULT 1,
                ab_test_enabled BOOLEAN DEFAULT 0,
                tags TEXT,
                metadata TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP,
                started_at TIMESTAMP,
                completed_at TIMESTAMP,
                FOREIGN KEY (target_segment_id) REFERENCES user_segments(id)
            )
        """))
        print("✅ جدول marketing_campaigns")
        
        # 10. جدول Notification
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                campaign_id INTEGER,
                user_id INTEGER NOT NULL,
                notification_type VARCHAR(30) NOT NULL,
                priority VARCHAR(20) DEFAULT 'normal',
                title VARCHAR(200),
                message TEXT NOT NULL,
                html_content TEXT,
                action_url VARCHAR(500),
                action_text VARCHAR(50),
                icon_url VARCHAR(500),
                image_url VARCHAR(500),
                status VARCHAR(20) DEFAULT 'pending',
                sent_at TIMESTAMP,
                delivered_at TIMESTAMP,
                opened_at TIMESTAMP,
                clicked_at TIMESTAMP,
                provider VARCHAR(50),
                provider_message_id VARCHAR(200),
                error_message TEXT,
                retry_count INTEGER DEFAULT 0,
                metadata TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expires_at TIMESTAMP,
                FOREIGN KEY (campaign_id) REFERENCES marketing_campaigns(id),
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        """))
        print("✅ جدول notifications")
        
        # 11. جدول AutomationRule
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS automation_rules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                rule_name VARCHAR(100) NOT NULL,
                rule_type VARCHAR(50) NOT NULL,
                description TEXT,
                trigger_event VARCHAR(50) NOT NULL,
                trigger_conditions TEXT,
                delay_type VARCHAR(20),
                delay_value INTEGER,
                action_type VARCHAR(50) NOT NULL,
                action_config TEXT NOT NULL,
                target_segment_id INTEGER,
                target_conditions TEXT,
                is_active BOOLEAN DEFAULT 1,
                priority INTEGER DEFAULT 0,
                triggered_count INTEGER DEFAULT 0,
                success_count INTEGER DEFAULT 0,
                failed_count INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP,
                last_triggered_at TIMESTAMP,
                FOREIGN KEY (target_segment_id) REFERENCES user_segments(id)
            )
        """))
        print("✅ جدول automation_rules")
        
        # 12. جدول PromotionalOffer
        db.execute(text("""
            CREATE TABLE IF NOT EXISTS promotional_offers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                offer_name VARCHAR(100) NOT NULL,
                offer_type VARCHAR(30) NOT NULL,
                description TEXT,
                discount_type VARCHAR(20),
                discount_value FLOAT,
                min_purchase_amount FLOAT,
                max_discount_amount FLOAT,
                promo_code VARCHAR(50) UNIQUE,
                is_public BOOLEAN DEFAULT 1,
                target_segment_id INTEGER,
                target_products TEXT,
                target_categories TEXT,
                usage_limit_per_user INTEGER,
                total_usage_limit INTEGER,
                current_usage_count INTEGER DEFAULT 0,
                start_date TIMESTAMP NOT NULL,
                end_date TIMESTAMP NOT NULL,
                is_active BOOLEAN DEFAULT 1,
                is_automated BOOLEAN DEFAULT 0,
                view_count INTEGER DEFAULT 0,
                applied_count INTEGER DEFAULT 0,
                conversion_count INTEGER DEFAULT 0,
                revenue_generated FLOAT DEFAULT 0.0,
                revenue_lost FLOAT DEFAULT 0.0,
                tags TEXT,
                metadata TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP,
                FOREIGN KEY (target_segment_id) REFERENCES user_segments(id)
            )
        """))
        print("✅ جدول promotional_offers")
        
        db.commit()
        print("\n✅ تم تنفيذ Migration بنجاح!")
        
    except Exception as e:
        print(f"\n❌ خطأ في التنفيذ: {e}")
        db.rollback()
        raise
    
    finally:
        db.close()


if __name__ == "__main__":
    run_migration()
