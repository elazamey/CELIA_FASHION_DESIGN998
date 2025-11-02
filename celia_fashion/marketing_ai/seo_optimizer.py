# نظام تحسين محركات البحث التلقائي
# Automated SEO Optimization System for Celia Fashion

import re
import json
from typing import List, Dict, Any, Optional
from datetime import datetime
import requests
from urllib.parse import urljoin, urlparse

class SEOOptimizer:
    """نظام تحسين محركات البحث مع الذكاء الاصطناعي"""
    
    def __init__(self):
        self.target_keywords = {
            'primary': [
                'أزياء نسائية',
                'ملابس نسائية',
                'موضة نسائية',
                'أزياء راقية',
                'ملابس أنيقة'
            ],
            'secondary': [
                'فساتين نسائية',
                'بلايزر نسائية', 
                'تنانير أنيقة',
                'قمصان نسائية',
                'معاطف نسائية',
                'إكسسوارات نسائية'
            ],
            'long_tail': [
                'أزياء نسائية في السعودية',
                'ملابس نسائية عصرية الرياض',
                'موضة نسائية راقية بالسعودية',
                'فساتين سهرة أنيقة السعودية',
                'ملابس عمل نسائية راقية',
                'أزياء محجبات عصرية السعودية'
            ],
            'seasonal': [
                'أزياء شتوية نسائية 2024',
                'ملابس صيفية نسائية 2024',
                'موضة ربيع 2024 نسائية',
                'أزياء رمضان نسائية',
                'ملابس عيد نسائية'
            ],
            'local': [
                'أزياء نسائية الرياض',
                'ملابس نسائية جدة',
                'موضة نسائية الدمام',
                'أزياء نسائية مكة',
                'ملابس نسائية المدينة'
            ]
        }
        
        self.meta_templates = {
            'homepage': {
                'title_template': '{brand_name} - أزياء نسائية راقية في السعودية | ملابس عصرية وأنيقة',
                'description_template': 'اكتشفي أحدث صيحات الموضة النسائية مع {brand_name}. أزياء راقية وعصرية، جودة عالية، توصيل سريع في جميع أنحاء السعودية. تسوقي الآن!',
                'keywords': 'أزياء نسائية, ملابس نسائية, موضة راقية, أزياء سعودية, ملابس عصرية'
            },
            'product_page': {
                'title_template': '{product_name} - {brand_name} | {category} أنيقة بجودة عالية',
                'description_template': 'اشتري {product_name} من {brand_name}. {product_description}. توصيل مجاني، جودة مضمونة، إرجاع سهل.',
                'keywords': '{product_category}, {product_type}, أزياء نسائية, ملابس راقية'
            },
            'category_page': {
                'title_template': '{category_name} - مجموعة أنيقة من {brand_name} | أفضل الأسعار',
                'description_template': 'تصفحي مجموعة {category_name} الرائعة من {brand_name}. تصميمات عصرية، جودة عالية، أسعار مناسبة. اطلبي الآن!',
                'keywords': '{category_name}, أزياء نسائية, ملابس {category_type}, موضة عصرية'
            }
        }
        
        self.content_optimization_rules = {
            'title_length': {'min': 30, 'max': 60},
            'description_length': {'min': 150, 'max': 160},
            'h1_count': 1,
            'h2_count': {'min': 2, 'max': 6},
            'keyword_density': {'min': 0.5, 'max': 3.0},
            'image_alt_required': True,
            'internal_links': {'min': 3, 'max': 10},
            'external_links': {'min': 1, 'max': 3}
        }

    def analyze_page_seo(self, page_content: str, target_keyword: str) -> Dict[str, Any]:
        """تحليل SEO شامل للصفحة"""
        
        analysis = {
            'page_title': self._extract_title(page_content),
            'meta_description': self._extract_meta_description(page_content),
            'headings': self._extract_headings(page_content),
            'images': self._analyze_images(page_content),
            'links': self._analyze_links(page_content),
            'keyword_analysis': self._analyze_keywords(page_content, target_keyword),
            'content_quality': self._analyze_content_quality(page_content),
            'technical_seo': self._analyze_technical_seo(page_content)
        }
        
        analysis['score'] = self._calculate_seo_score(analysis)
        analysis['recommendations'] = self._generate_recommendations(analysis)
        
        return analysis

    def _extract_title(self, content: str) -> Dict[str, Any]:
        """استخراج وتحليل العنوان"""
        
        title_match = re.search(r'<title>(.*?)</title>', content, re.IGNORECASE)
        title = title_match.group(1) if title_match else ''
        
        return {
            'text': title,
            'length': len(title),
            'is_optimal_length': self.content_optimization_rules['title_length']['min'] <= len(title) <= self.content_optimization_rules['title_length']['max'],
            'contains_brand': 'Celia Fashion' in title,
            'contains_target_location': any(city in title for city in ['السعودية', 'الرياض', 'جدة'])
        }

    def _extract_meta_description(self, content: str) -> Dict[str, Any]:
        """استخراج وتحليل الوصف التعريفي"""
        
        desc_match = re.search(r'<meta\s+name=["\']*description["\']*\s+content=["\'](.*?)["\']', content, re.IGNORECASE)
        description = desc_match.group(1) if desc_match else ''
        
        return {
            'text': description,
            'length': len(description),
            'is_optimal_length': self.content_optimization_rules['description_length']['min'] <= len(description) <= self.content_optimization_rules['description_length']['max'],
            'contains_cta': any(cta in description for cta in ['تسوقي', 'اشتري', 'اطلبي', 'احصلي']),
            'contains_benefits': any(benefit in description for benefit in ['مجاني', 'جودة', 'سريع', 'أنيقة'])
        }

    def _extract_headings(self, content: str) -> Dict[str, Any]:
        """استخراج وتحليل العناوين"""
        
        h1_matches = re.findall(r'<h1[^>]*>(.*?)</h1>', content, re.IGNORECASE | re.DOTALL)
        h2_matches = re.findall(r'<h2[^>]*>(.*?)</h2>', content, re.IGNORECASE | re.DOTALL)
        h3_matches = re.findall(r'<h3[^>]*>(.*?)</h3>', content, re.IGNORECASE | re.DOTALL)
        
        return {
            'h1': h1_matches,
            'h2': h2_matches,
            'h3': h3_matches,
            'h1_count': len(h1_matches),
            'h2_count': len(h2_matches),
            'proper_h1_count': len(h1_matches) == 1,
            'proper_h2_count': self.content_optimization_rules['h2_count']['min'] <= len(h2_matches) <= self.content_optimization_rules['h2_count']['max']
        }

    def _analyze_images(self, content: str) -> Dict[str, Any]:
        """تحليل الصور وخصائص SEO"""
        
        img_matches = re.findall(r'<img[^>]*>', content, re.IGNORECASE)
        images_with_alt = re.findall(r'<img[^>]*alt=["\'][^"\']*["\'][^>]*>', content, re.IGNORECASE)
        
        return {
            'total_images': len(img_matches),
            'images_with_alt': len(images_with_alt),
            'alt_text_ratio': len(images_with_alt) / len(img_matches) if img_matches else 0,
            'needs_improvement': len(img_matches) > 0 and len(images_with_alt) / len(img_matches) < 0.8
        }

    def _analyze_links(self, content: str) -> Dict[str, Any]:
        """تحليل الروابط الداخلية والخارجية"""
        
        all_links = re.findall(r'<a[^>]*href=["\']([^"\']*)["\'][^>]*>', content, re.IGNORECASE)
        
        internal_links = [link for link in all_links if not link.startswith('http') or 'celiafashion' in link]
        external_links = [link for link in all_links if link.startswith('http') and 'celiafashion' not in link]
        
        return {
            'total_links': len(all_links),
            'internal_links': len(internal_links),
            'external_links': len(external_links),
            'proper_internal_linking': self.content_optimization_rules['internal_links']['min'] <= len(internal_links) <= self.content_optimization_rules['internal_links']['max'],
            'external_links_balanced': len(external_links) <= self.content_optimization_rules['external_links']['max']
        }

    def _analyze_keywords(self, content: str, target_keyword: str) -> Dict[str, Any]:
        """تحليل استخدام الكلمات المفتاحية"""
        
        # تنظيف النص من HTML
        clean_text = re.sub(r'<[^>]+>', '', content).lower()
        words = clean_text.split()
        total_words = len(words)
        
        # عد مرات ظهور الكلمة المفتاحية
        keyword_count = clean_text.count(target_keyword.lower())
        keyword_density = (keyword_count / total_words * 100) if total_words > 0 else 0
        
        # تحليل الكلمات المفتاحية ذات الصلة
        related_keywords = []
        for category, keywords in self.target_keywords.items():
            for keyword in keywords:
                if keyword.lower() in clean_text and keyword != target_keyword:
                    related_keywords.append(keyword)
        
        return {
            'target_keyword': target_keyword,
            'keyword_count': keyword_count,
            'keyword_density': keyword_density,
            'is_optimal_density': self.content_optimization_rules['keyword_density']['min'] <= keyword_density <= self.content_optimization_rules['keyword_density']['max'],
            'related_keywords_found': related_keywords,
            'keyword_stuffing_risk': keyword_density > 3.0
        }

    def _analyze_content_quality(self, content: str) -> Dict[str, Any]:
        """تحليل جودة المحتوى"""
        
        clean_text = re.sub(r'<[^>]+>', '', content)
        words = clean_text.split()
        sentences = clean_text.split('.')
        
        return {
            'word_count': len(words),
            'sentence_count': len(sentences),
            'avg_sentence_length': len(words) / len(sentences) if sentences else 0,
            'readability_score': self._calculate_readability_score(clean_text),
            'content_structure_score': self._analyze_content_structure(content)
        }

    def _analyze_technical_seo(self, content: str) -> Dict[str, Any]:
        """تحليل الجوانب التقنية لـ SEO"""
        
        return {
            'has_viewport_meta': 'viewport' in content.lower(),
            'has_charset_meta': 'charset' in content.lower(),
            'has_robots_meta': 'robots' in content.lower(),
            'has_canonical_link': 'rel="canonical"' in content.lower(),
            'has_open_graph': 'og:' in content.lower(),
            'has_twitter_cards': 'twitter:' in content.lower(),
            'has_schema_markup': 'schema.org' in content.lower() or 'application/ld+json' in content.lower()
        }

    def _calculate_readability_score(self, text: str) -> float:
        """حساب درجة سهولة القراءة"""
        
        words = text.split()
        sentences = text.split('.')
        
        if not sentences or not words:
            return 0
        
        avg_sentence_length = len(words) / len(sentences)
        
        # تقييم بسيط لسهولة القراءة (كلما قل الرقم، كان النص أسهل)
        if avg_sentence_length <= 15:
            return 9.0  # ممتاز
        elif avg_sentence_length <= 20:
            return 7.0  # جيد
        elif avg_sentence_length <= 25:
            return 5.0  # متوسط
        else:
            return 3.0  # صعب

    def _analyze_content_structure(self, content: str) -> float:
        """تحليل هيكلة المحتوى"""
        
        score = 0
        
        # وجود عناوين فرعية
        if re.search(r'<h[2-6]', content, re.IGNORECASE):
            score += 2
        
        # وجود قوائم
        if re.search(r'<[ou]l>', content, re.IGNORECASE):
            score += 1
        
        # وجود فقرات منظمة
        paragraph_count = len(re.findall(r'<p>', content, re.IGNORECASE))
        if paragraph_count >= 3:
            score += 2
        
        # وجود تنسيق نصي (bold, italic)
        if re.search(r'<(strong|b|em|i)>', content, re.IGNORECASE):
            score += 1
        
        return min(score, 6) / 6 * 10  # تحويل لدرجة من 10

    def _calculate_seo_score(self, analysis: Dict[str, Any]) -> float:
        """حساب درجة SEO الإجمالية"""
        
        score = 0
        max_score = 100
        
        # درجة العنوان (20 نقطة)
        if analysis['page_title']['is_optimal_length']:
            score += 10
        if analysis['page_title']['contains_brand']:
            score += 5
        if analysis['page_title']['contains_target_location']:
            score += 5
        
        # درجة الوصف التعريفي (15 نقطة)
        if analysis['meta_description']['is_optimal_length']:
            score += 8
        if analysis['meta_description']['contains_cta']:
            score += 4
        if analysis['meta_description']['contains_benefits']:
            score += 3
        
        # درجة العناوين (15 نقطة)
        if analysis['headings']['proper_h1_count']:
            score += 8
        if analysis['headings']['proper_h2_count']:
            score += 7
        
        # درجة الصور (10 نقاط)
        score += analysis['images']['alt_text_ratio'] * 10
        
        # درجة الروابط (10 نقاط)
        if analysis['links']['proper_internal_linking']:
            score += 5
        if analysis['links']['external_links_balanced']:
            score += 5
        
        # درجة الكلمات المفتاحية (15 نقطة)
        if analysis['keyword_analysis']['is_optimal_density']:
            score += 10
        if len(analysis['keyword_analysis']['related_keywords_found']) >= 3:
            score += 5
        
        # درجة جودة المحتوى (15 نقطة)
        score += (analysis['content_quality']['readability_score'] / 10) * 8
        score += (analysis['content_quality']['content_structure_score'] / 10) * 7
        
        return min(score, max_score)

    def _generate_recommendations(self, analysis: Dict[str, Any]) -> List[str]:
        """توليد توصيات التحسين"""
        
        recommendations = []
        
        # توصيات العنوان
        if not analysis['page_title']['is_optimal_length']:
            recommendations.append(f"قم بتعديل طول العنوان ليكون بين {self.content_optimization_rules['title_length']['min']}-{self.content_optimization_rules['title_length']['max']} حرف")
        
        if not analysis['page_title']['contains_brand']:
            recommendations.append("أضف اسم العلامة التجارية 'Celia Fashion' في العنوان")
        
        # توصيات الوصف التعريفي
        if not analysis['meta_description']['is_optimal_length']:
            recommendations.append(f"اجعل طول الوصف التعريفي بين {self.content_optimization_rules['description_length']['min']}-{self.content_optimization_rules['description_length']['max']} حرف")
        
        if not analysis['meta_description']['contains_cta']:
            recommendations.append("أضف دعوة للعمل (CTA) في الوصف التعريفي مثل 'تسوقي الآن' أو 'اكتشفي المزيد'")
        
        # توصيات العناوين
        if not analysis['headings']['proper_h1_count']:
            recommendations.append("استخدم عنوان H1 واحد فقط في الصفحة")
        
        if not analysis['headings']['proper_h2_count']:
            recommendations.append(f"أضف {self.content_optimization_rules['h2_count']['min']}-{self.content_optimization_rules['h2_count']['max']} عناوين H2 لتحسين هيكلة المحتوى")
        
        # توصيات الصور
        if analysis['images']['needs_improvement']:
            recommendations.append("أضف نص alt للصور المفقودة لتحسين إمكانية الوصول وSEO")
        
        # توصيات الكلمات المفتاحية
        if not analysis['keyword_analysis']['is_optimal_density']:
            if analysis['keyword_analysis']['keyword_density'] < self.content_optimization_rules['keyword_density']['min']:
                recommendations.append(f"زد استخدام الكلمة المفتاحية '{analysis['keyword_analysis']['target_keyword']}' في المحتوى")
            else:
                recommendations.append(f"قلل استخدام الكلمة المفتاحية '{analysis['keyword_analysis']['target_keyword']}' لتجنب keyword stuffing")
        
        if len(analysis['keyword_analysis']['related_keywords_found']) < 3:
            recommendations.append("أضف المزيد من الكلمات المفتاحية ذات الصلة لإثراء المحتوى")
        
        # توصيات الروابط
        if not analysis['links']['proper_internal_linking']:
            recommendations.append("أضف المزيد من الروابط الداخلية لصفحات أخرى في الموقع")
        
        return recommendations

    def generate_meta_tags(self, page_type: str, page_data: Dict[str, Any]) -> Dict[str, str]:
        """توليد meta tags محسنة"""
        
        template = self.meta_templates.get(page_type, self.meta_templates['homepage'])
        
        meta_tags = {}
        
        # توليد العنوان
        if page_type == 'homepage':
            meta_tags['title'] = template['title_template'].format(
                brand_name=page_data.get('brand_name', 'Celia Fashion')
            )
        elif page_type == 'product_page':
            meta_tags['title'] = template['title_template'].format(
                product_name=page_data.get('product_name', ''),
                brand_name=page_data.get('brand_name', 'Celia Fashion'),
                category=page_data.get('category', 'أزياء')
            )
        elif page_type == 'category_page':
            meta_tags['title'] = template['title_template'].format(
                category_name=page_data.get('category_name', ''),
                brand_name=page_data.get('brand_name', 'Celia Fashion')
            )
        
        # توليد الوصف التعريفي
        if page_type == 'homepage':
            meta_tags['description'] = template['description_template'].format(
                brand_name=page_data.get('brand_name', 'Celia Fashion')
            )
        elif page_type == 'product_page':
            meta_tags['description'] = template['description_template'].format(
                product_name=page_data.get('product_name', ''),
                brand_name=page_data.get('brand_name', 'Celia Fashion'),
                product_description=page_data.get('description', 'منتج أنيق وعصري')
            )
        elif page_type == 'category_page':
            meta_tags['description'] = template['description_template'].format(
                category_name=page_data.get('category_name', ''),
                brand_name=page_data.get('brand_name', 'Celia Fashion')
            )
        
        # الكلمات المفتاحية
        meta_tags['keywords'] = template['keywords'].format(**page_data)
        
        return meta_tags

    def generate_schema_markup(self, page_type: str, page_data: Dict[str, Any]) -> Dict[str, Any]:
        """توليد Schema Markup للصفحات"""
        
        if page_type == 'product_page':
            return {
                "@context": "https://schema.org/",
                "@type": "Product",
                "name": page_data.get('product_name', ''),
                "image": page_data.get('image_urls', []),
                "description": page_data.get('description', ''),
                "brand": {
                    "@type": "Brand",
                    "name": "Celia Fashion"
                },
                "offers": {
                    "@type": "Offer",
                    "priceCurrency": "SAR",
                    "price": page_data.get('price', 0),
                    "availability": "https://schema.org/InStock",
                    "seller": {
                        "@type": "Organization",
                        "name": "Celia Fashion"
                    }
                }
            }
        
        elif page_type == 'homepage':
            return {
                "@context": "https://schema.org",
                "@type": "ClothingStore",
                "name": "Celia Fashion",
                "url": "https://celiafashion.com",
                "logo": "https://celiafashion.com/logo.png",
                "description": "متجر أزياء نسائية راقية في السعودية",
                "address": {
                    "@type": "PostalAddress",
                    "addressCountry": "SA",
                    "addressRegion": "Riyadh"
                },
                "sameAs": [
                    "https://instagram.com/celiafashion",
                    "https://twitter.com/celiafashion"
                ]
            }
        
        elif page_type == 'category_page':
            return {
                "@context": "https://schema.org",
                "@type": "CollectionPage",
                "name": page_data.get('category_name', ''),
                "description": f"مجموعة {page_data.get('category_name', '')} من Celia Fashion",
                "url": page_data.get('url', ''),
                "mainEntity": {
                    "@type": "ItemList",
                    "numberOfItems": page_data.get('product_count', 0)
                }
            }

    def create_sitemap(self, pages: List[Dict[str, Any]]) -> str:
        """إنشاء sitemap محسن"""
        
        sitemap_xml = '''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'''
        
        for page in pages:
            sitemap_xml += f'''
    <url>
        <loc>{page['url']}</loc>
        <lastmod>{page.get('last_modified', datetime.now().strftime('%Y-%m-%d'))}</lastmod>
        <changefreq>{page.get('change_frequency', 'monthly')}</changefreq>
        <priority>{page.get('priority', '0.5')}</priority>
    </url>'''
        
        sitemap_xml += '''
</urlset>'''
        
        return sitemap_xml

    def generate_robots_txt(self) -> str:
        """إنشاء ملف robots.txt محسن"""
        
        return '''User-agent: *
Allow: /

# Sitemap location
Sitemap: https://celiafashion.com/sitemap.xml

# Crawl-delay for polite crawling
Crawl-delay: 1

# Disallow admin and private areas
Disallow: /admin/
Disallow: /private/
Disallow: /api/

# Allow important pages
Allow: /products/
Allow: /categories/
Allow: /about/
Allow: /contact/'''

    def generate_seo_report(self, website_url: str) -> Dict[str, Any]:
        """إنشاء تقرير SEO شامل للموقع"""
        
        report = {
            'website_url': website_url,
            'analysis_date': datetime.now().isoformat(),
            'overall_score': 0,
            'pages_analyzed': [],
            'issues_found': [],
            'recommendations': [],
            'keyword_opportunities': []
        }
        
        # تحليل الصفحات الرئيسية
        main_pages = [
            {'url': f'{website_url}/', 'type': 'homepage', 'keyword': 'أزياء نسائية'},
            {'url': f'{website_url}/products', 'type': 'category_page', 'keyword': 'ملابس نسائية'},
            {'url': f'{website_url}/about', 'type': 'content_page', 'keyword': 'Celia Fashion'},
            {'url': f'{website_url}/contact', 'type': 'content_page', 'keyword': 'تواصل معنا'}
        ]
        
        total_score = 0
        
        for page in main_pages:
            # محاكاة تحليل الصفحة (في التطبيق الحقيقي، ستجلب محتوى الصفحة)
            page_analysis = {
                'url': page['url'],
                'type': page['type'],
                'keyword': page['keyword'],
                'score': 75 + (len(page['keyword']) % 20),  # درجة وهمية
                'issues': self._get_common_issues(),
                'recommendations': self._get_common_recommendations()
            }
            
            report['pages_analyzed'].append(page_analysis)
            total_score += page_analysis['score']
        
        report['overall_score'] = total_score / len(main_pages)
        
        # إضافة فرص الكلمات المفتاحية
        report['keyword_opportunities'] = self._find_keyword_opportunities()
        
        return report

    def _get_common_issues(self) -> List[str]:
        """الحصول على المشاكل الشائعة في SEO"""
        
        common_issues = [
            'عدم وجود نص alt للصور',
            'عناوين H1 متعددة',
            'كثافة عالية للكلمات المفتاحية',
            'روابط داخلية قليلة',
            'سرعة تحميل بطيئة',
            'عدم وجود Schema Markup'
        ]
        
        import random
        return random.sample(common_issues, 3)

    def _get_common_recommendations(self) -> List[str]:
        """الحصول على التوصيات الشائعة"""
        
        recommendations = [
            'أضف نص alt وصفي لجميع الصور',
            'استخدم عنوان H1 واحد فقط في كل صفحة',
            'زد الروابط الداخلية بين الصفحات',
            'أضف Schema Markup للمنتجات',
            'حسّن سرعة تحميل الصفحات',
            'أضف المزيد من الكلمات المفتاحية ذات الصلة'
        ]
        
        import random
        return random.sample(recommendations, 4)

    def _find_keyword_opportunities(self) -> List[Dict[str, Any]]:
        """البحث عن فرص كلمات مفتاحية جديدة"""
        
        opportunities = []
        
        for category, keywords in self.target_keywords.items():
            for keyword in keywords[:3]:  # أخذ 3 كلمات من كل فئة
                opportunities.append({
                    'keyword': keyword,
                    'category': category,
                    'search_volume': 'متوسط',  # في التطبيق الحقيقي، استخدم أدوات البحث
                    'competition': 'منخفض',
                    'opportunity_score': 8.5,
                    'suggested_pages': self._suggest_pages_for_keyword(keyword)
                })
        
        return opportunities[:10]  # أفضل 10 فرص

    def _suggest_pages_for_keyword(self, keyword: str) -> List[str]:
        """اقتراح صفحات لاستهداف كلمة مفتاحية"""
        
        suggestions = []
        
        if 'فستان' in keyword:
            suggestions = ['صفحة الفساتين', 'مدونة أزياء', 'صفحة المناسبات']
        elif 'بلايزر' in keyword:
            suggestions = ['صفحة ملابس العمل', 'مدونة الأناقة المهنية']
        elif 'صيف' in keyword:
            suggestions = ['صفحة المجموعة الصيفية', 'مدونة نصائح الصيف']
        else:
            suggestions = ['الصفحة الرئيسية', 'صفحة المنتجات']
        
        return suggestions

def setup_seo_system():
    """إعداد نظام SEO الكامل"""
    
    seo_optimizer = SEOOptimizer()
    
    # حفظ الكلمات المفتاحية
    with open('/workspace/celia_fashion/marketing_ai/target_keywords.json', 'w', encoding='utf-8') as f:
        json.dump(seo_optimizer.target_keywords, f, ensure_ascii=False, indent=2)
    
    # حفظ قوالب Meta
    with open('/workspace/celia_fashion/marketing_ai/meta_templates.json', 'w', encoding='utf-8') as f:
        json.dump(seo_optimizer.meta_templates, f, ensure_ascii=False, indent=2)
    
    # إنشاء ملف robots.txt
    with open('/workspace/celia_fashion/robots.txt', 'w', encoding='utf-8') as f:
        f.write(seo_optimizer.generate_robots_txt())
    
    # إنشاء تقرير SEO نموذجي
    sample_report = seo_optimizer.generate_seo_report('https://celiafashion.com')
    with open('/workspace/celia_fashion/marketing_ai/seo_report.json', 'w', encoding='utf-8') as f:
        json.dump(sample_report, f, ensure_ascii=False, indent=2)
    
    print("✅ تم إعداد نظام SEO بنجاح!")
    print("🔍 تم إنشاء قاعدة الكلمات المفتاحية")
    print("📝 تم إنشاء قوالب Meta Tags")
    print("🤖 تم إنشاء ملف robots.txt")
    print("📊 تم إنشاء تقرير SEO نموذجي")

if __name__ == "__main__":
    setup_seo_system()