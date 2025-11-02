"""
Utils package for CELIA Fashion Backend
حزمة الأدوات المساعدة لخادم CELIA للأزياء

هذا الحزمة تحتوي على:
- أدوات الذكاء الاصطناعي لتوليد المقالات
- معالجة البيانات والتحليل
- أدوات تحسين محركات البحث
- وظائف مساعدة أخرى
"""

from .ai_articles import (
    generate_article_content,
    extract_keywords_from_product,
    get_fashion_trends,
    optimize_content_for_seo,
    generate_article_keywords,
    analyze_seo_content,
    analyze_readability,
    calculate_keyword_density,
    calculate_seo_score,
    generate_seo_suggestions,
    generate_optimized_title,
    save_article_to_file,
    batch_generate_articles
)

from .media_handler import (
    MediaHandler,
    ImageProcessor,
    VideoProcessor,
    CDNManager,
    validate_media_file,
    optimize_image,
    create_thumbnails,
    get_media_metadata,
    bulk_process_images
)

__all__ = [
    "generate_article_content",
    "extract_keywords_from_product", 
    "get_fashion_trends",
    "optimize_content_for_seo",
    "generate_article_keywords",
    "analyze_seo_content",
    "analyze_readability",
    "calculate_keyword_density",
    "calculate_seo_score",
    "generate_seo_suggestions",
    "generate_optimized_title",
    "save_article_to_file",
    "batch_generate_articles",
    "MediaHandler",
    "ImageProcessor",
    "VideoProcessor", 
    "CDNManager",
    "validate_media_file",
    "optimize_image",
    "create_thumbnails",
    "get_media_metadata",
    "bulk_process_images"
]

__version__ = "1.0.0"
__author__ = "CELIA Fashion Team"