"""
إعداد قاعدة البيانات لـ CELIA FASHION
يدعم SQLite للتطوير و PostgreSQL للإنتاج
"""

from sqlalchemy import create_engine, MetaData
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from decouple import config
import os

# إعداد قاعدة البيانات
DATABASE_URL = config('DATABASE_URL', default='sqlite:///./celia_fashion.db')

# إنشاء محرك قاعدة البيانات
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False}  # للـ SQLite فقط
    )
else:
    engine = create_engine(DATABASE_URL)

# إنشاء SessionLocal
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# إنشاء Base للموديلات
Base = declarative_base()

# MetaData لتحديد الجداول
metadata = MetaData()

def get_db():
    """
    وظيفة مساعدة للحصول على جلسة قاعدة البيانات
    تُستخدم مع FastAPI Depends
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_tables():
    """
    إنشاء جميع الجداول في قاعدة البيانات
    """
    Base.metadata.create_all(bind=engine)

def drop_tables():
    """
    حذف جميع الجداول (للاختبار فقط)
    """
    Base.metadata.drop_all(bind=engine)

# Environment variables مطلوبة:
# DATABASE_URL=sqlite:///./celia_fashion.db  # للتطوير
# DATABASE_URL=postgresql://user:pass@host:port/db  # للإنتاج