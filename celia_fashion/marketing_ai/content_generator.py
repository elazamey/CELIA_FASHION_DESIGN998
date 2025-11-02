# منشئ المحتوى التلقائي لمتجر Celia Fashion
# AI Content Generator for Automated Marketing

import random
from datetime import datetime, timedelta
from typing import List, Dict, Any
import json

class ContentGenerator:
    """مولد محتوى ذكي لوسائل التواصل الاجتماعي والتسويق"""
    
    def __init__(self):
        self.brand_voice = {
            'tone': 'أنيق، راقي، ودود، محترف',
            'target_audience': 'النساء من 20-45 سنة',
            'brand_values': ['الجودة', 'الأناقة', 'الراحة', 'التميز']
        }
        
        self.hashtags_library = {
            'main': ['#CeliaFashion', '#سيليا_فاشن', '#أزياء_نسائية', '#موضة_راقية'],
            'fashion': ['#موضة', '#أزياء', '#إطلالة', '#ستايل', '#فاشن', '#ملابس_نسائية'],
            'occasions': ['#إطلالة_عمل', '#إطلالة_سهرة', '#إطلالة_يومية', '#مناسبات'],
            'trends': ['#ترند', '#موضة_2024', '#أحدث_الصيحات', '#عصري'],
            'quality': ['#جودة_عالية', '#خامات_فاخرة', '#تصميم_راقي', '#صناعة_متقنة'],
            'saudi': ['#السعودية', '#الرياض', '#موضة_سعودية', '#أزياء_الخليج']
        }
        
        self.content_templates = {
            'product_showcase': [
                "✨ {product_name} ✨\n\n{description}\n\n💎 مميزات خاصة:\n{features}\n\n{cta}\n\n{hashtags}",
                "🌟 اكتشفي {product_name} 🌟\n\n{description}\n\n✅ {features}\n\n{cta}\n\n{hashtags}",
                "💫 {product_name} 💫\n\n{description}\n\n🎯 لماذا ستحبينه:\n{features}\n\n{cta}\n\n{hashtags}"
            ],
            'style_tips': [
                "💡 نصيحة الأسبوع 💡\n\n{tip_content}\n\n✨ جربي هذه الفكرة مع منتجاتنا:\n{product_suggestions}\n\n{hashtags}",
                "🎨 أسرار التنسيق 🎨\n\n{tip_content}\n\n👗 اكتشفي المزيد في مجموعتنا:\n{product_suggestions}\n\n{hashtags}"
            ],
            'engagement': [
                "💬 سؤال اليوم: {question}\n\nشاركينا رأيك في التعليقات! 👇\n\n{hashtags}",
                "🗳️ صوتي لإطلالتك المفضلة!\n\n{options}\n\nالنتائج في الستوري غداً ✨\n\n{hashtags}"
            ]
        }

    def generate_instagram_post(self, content_type: str, product_data: Dict = None) -> Dict[str, Any]:
        """إنشاء منشور إنستغرام تلقائي"""
        
        if content_type == 'product_showcase' and product_data:
            return self._generate_product_post(product_data)
        elif content_type == 'style_tips':
            return self._generate_style_tip_post()
        elif content_type == 'engagement':
            return self._generate_engagement_post()
        elif content_type == 'weekly_collection':
            return self._generate_collection_post()
        else:
            return self._generate_general_post()

    def _generate_product_post(self, product_data: Dict) -> Dict[str, Any]:
        """إنشاء منشور منتج"""
        template = random.choice(self.content_templates['product_showcase'])
        
        features_list = [
            "خامات عالية الجودة",
            "تصميم عصري وأنيق", 
            "مريح للاستخدام اليومي",
            "متوفر بألوان متعددة",
            "مقاسات من S إلى XL"
        ]
        
        selected_features = random.sample(features_list, 3)
        features_text = "\n".join([f"• {feature}" for feature in selected_features])
        
        cta_options = [
            "🛍️ تسوقي الآن من الرابط في البايو",
            "📱 اطلبي عبر الواتساب",
            "💻 زوري متجرنا الإلكتروني",
            "📞 تواصلي معنا للطلب"
        ]
        
        hashtags = self._generate_hashtags(['main', 'fashion', 'quality'])
        
        caption = template.format(
            product_name=product_data.get('name', 'منتج جديد'),
            description=product_data.get('description', 'قطعة أنيقة من مجموعتنا الجديدة'),
            features=features_text,
            cta=random.choice(cta_options),
            hashtags=hashtags
        )
        
        return {
            'type': 'product_post',
            'caption': caption,
            'suggested_media': 'product_carousel',
            'best_time': self._get_optimal_posting_time(),
            'estimated_engagement': 'متوسط - عالي'
        }

    def _generate_style_tip_post(self) -> Dict[str, Any]:
        """إنشاء منشور نصائح الأناقة"""
        tips = [
            "اختاري قطعة واحدة مميزة كنقطة محورية للإطلالة، واجعلي باقي القطع بسيطة ومتناسقة معها",
            "الألوان المحايدة هي أساس الخزانة الأنيقة - الأسود، الأبيض، البيج، والرمادي",
            "استثمري في قطع أساسية عالية الجودة: البلايزر، الفستان الأسود، البنطلون الكلاسيكي",
            "امزجي بين الكلاسيكي والعصري لإطلالة متوازنة وجذابة",
            "الإكسسوارات البسيطة الأنيقة أفضل من القطع المبالغ فيها"
        ]
        
        products = [
            "البلايزر الكلاسيكي",
            "الفستان الأنيق",
            "البنطلون العصري", 
            "التوب الناعم",
            "الجاكيت الأنيق"
        ]
        
        template = random.choice(self.content_templates['style_tips'])
        hashtags = self._generate_hashtags(['fashion', 'trends', 'main'])
        
        caption = template.format(
            tip_content=random.choice(tips),
            product_suggestions=", ".join(random.sample(products, 2)),
            hashtags=hashtags
        )
        
        return {
            'type': 'style_tip',
            'caption': caption,
            'suggested_media': 'style_carousel',
            'best_time': self._get_optimal_posting_time('tips'),
            'estimated_engagement': 'عالي'
        }

    def _generate_engagement_post(self) -> Dict[str, Any]:
        """إنشاء منشور تفاعلي"""
        questions = [
            "ما هو لونك المفضل في الملابس؟",
            "أيهما تفضلين: الإطلالة الكلاسيكية أم العصرية؟",
            "ما هي قطعة الملابس التي لا غنى عنها في خزانتك؟",
            "كيف تختارين إطلالة العمل؟",
            "ما هو أسلوبك المفضل في المناسبات؟"
        ]
        
        poll_options = [
            "1️⃣ الفستان الأنيق\n2️⃣ البنطلون والتوب",
            "1️⃣ الألوان الزاهية\n2️⃣ الألوان المحايدة", 
            "1️⃣ إطلالة العمل\n2️⃣ إطلالة المساء",
            "1️⃣ الراحة\n2️⃣ الأناقة"
        ]
        
        template = random.choice(self.content_templates['engagement'])
        hashtags = self._generate_hashtags(['main', 'fashion'])
        
        if random.choice([True, False]):
            # سؤال مفتوح
            caption = template.format(
                question=random.choice(questions),
                hashtags=hashtags
            )
        else:
            # استطلاع رأي
            caption = template.format(
                options=random.choice(poll_options),
                hashtags=hashtags
            )
        
        return {
            'type': 'engagement',
            'caption': caption,
            'suggested_media': 'question_story',
            'best_time': self._get_optimal_posting_time('engagement'),
            'estimated_engagement': 'عالي جداً'
        }

    def _generate_collection_post(self) -> Dict[str, Any]:
        """إنشاء منشور مجموعة أسبوعية"""
        collections = [
            {"name": "مجموعة الأناقة الكلاسيكية", "mood": "أناقة خالدة"},
            {"name": "مجموعة العصرية الشابة", "mood": "حيوية وعصرية"},
            {"name": "مجموعة الأعمال الراقية", "mood": "احترافية أنيقة"},
            {"name": "مجموعة المساء الفاخرة", "mood": "رقي وفخامة"}
        ]
        
        collection = random.choice(collections)
        hashtags = self._generate_hashtags(['main', 'fashion', 'trends'])
        
        caption = f"""✨ {collection['name']} ✨

🌟 {collection['mood']} تلتقي بالجودة العالية

💎 اكتشفي قطع مميزة تناسب جميع المناسبات

🛍️ تسوقي المجموعة كاملة من متجرنا

{hashtags}"""
        
        return {
            'type': 'collection',
            'caption': caption,
            'suggested_media': 'collection_carousel',
            'best_time': self._get_optimal_posting_time('collection'),
            'estimated_engagement': 'عالي'
        }

    def _generate_hashtags(self, categories: List[str], limit: int = 25) -> str:
        """إنشاء هاشتاغز مناسبة"""
        all_hashtags = []
        
        for category in categories:
            if category in self.hashtags_library:
                all_hashtags.extend(self.hashtags_library[category])
        
        # إضافة هاشتاغز عشوائية من باقي الفئات
        remaining_categories = [cat for cat in self.hashtags_library.keys() if cat not in categories]
        for cat in random.sample(remaining_categories, min(2, len(remaining_categories))):
            all_hashtags.extend(random.sample(self.hashtags_library[cat], 2))
        
        # اختيار عدد محدود وترتيب عشوائي
        selected_hashtags = random.sample(list(set(all_hashtags)), min(limit, len(set(all_hashtags))))
        
        return " ".join(selected_hashtags)

    def _get_optimal_posting_time(self, content_type: str = 'general') -> str:
        """تحديد أفضل وقت للنشر"""
        
        optimal_times = {
            'general': ['9:00 صباحاً', '2:00 ظهراً', '7:00 مساءً'],
            'tips': ['10:00 صباحاً', '3:00 عصراً'], 
            'engagement': ['8:00 مساءً', '9:00 مساءً'],
            'collection': ['11:00 صباحاً', '1:00 ظهراً']
        }
        
        times = optimal_times.get(content_type, optimal_times['general'])
        return random.choice(times)

    def generate_weekly_content_plan(self) -> Dict[str, Any]:
        """إنشاء خطة محتوى أسبوعية"""
        
        weekly_plan = {
            'الأحد': {
                'content_type': 'collection',
                'theme': 'مجموعة الأسبوع الجديدة',
                'priority': 'عالي'
            },
            'الاثنين': {
                'content_type': 'product_showcase', 
                'theme': 'منتج مميز',
                'priority': 'متوسط'
            },
            'الثلاثاء': {
                'content_type': 'style_tips',
                'theme': 'نصائح الأناقة',
                'priority': 'عالي'
            },
            'الأربعاء': {
                'content_type': 'engagement',
                'theme': 'تفاعل مع المتابعين',
                'priority': 'عالي'
            },
            'الخميس': {
                'content_type': 'product_showcase',
                'theme': 'عروض نهاية الأسبوع',
                'priority': 'عالي'
            },
            'الجمعة': {
                'content_type': 'engagement',
                'theme': 'مسابقة الجمعة',
                'priority': 'متوسط'
            },
            'السبت': {
                'content_type': 'style_tips',
                'theme': 'إطلالة نهاية الأسبوع',
                'priority': 'متوسط'
            }
        }
        
        return weekly_plan

    def generate_email_content(self, email_type: str, customer_data: Dict = None) -> Dict[str, Any]:
        """إنشاء محتوى البريد الإلكتروني"""
        
        email_templates = {
            'welcome': {
                'subject': '🎉 أهلاً وسهلاً بك في عائلة Celia Fashion',
                'content': '''مرحباً {customer_name}،

نحن سعداء جداً بانضمامك إلى عائلة Celia Fashion! 

✨ كهدية ترحيب، احصلي على خصم 15% على أول طلب لك
🎁 كود الخصم: WELCOME15

اكتشفي مجموعتنا الجديدة من الأزياء الأنيقة التي تناسب جميع المناسبات.

مع التحية،
فريق Celia Fashion'''
            },
            'abandoned_cart': {
                'subject': '🛍️ هل نسيتِ شيئاً في سلة التسوق؟',
                'content': '''مرحباً {customer_name}،

لاحظنا أنك تركت بعض القطع الرائعة في سلة التسوق.

لا تفوتي الفرصة! احصلي على خصم إضافي 10% لإكمال الطلب.
🎁 كود الخصم: COMPLETE10

انقري هنا لإكمال الطلب: [رابط السلة]

مع التحية،
فريق Celia Fashion'''
            },
            'new_collection': {
                'subject': '✨ مجموعة جديدة خصيصاً لك!',
                'content': '''مرحباً {customer_name}،

🌟 وصلت مجموعتنا الجديدة!

اكتشفي أحدث صيحات الموضة مع قطع أنيقة تناسب ذوقك المميز.

👗 تسوقي الآن واحصلي على توصيل مجاني للطلبات فوق 200 ريال

مع التحية،
فريق Celia Fashion'''
            }
        }
        
        template = email_templates.get(email_type, email_templates['welcome'])
        customer_name = customer_data.get('name', 'عزيزتي العميلة') if customer_data else 'عزيزتي العميلة'
        
        return {
            'subject': template['subject'],
            'content': template['content'].format(customer_name=customer_name),
            'send_time': self._get_optimal_email_time(),
            'type': email_type
        }

    def _get_optimal_email_time(self) -> str:
        """تحديد أفضل وقت لإرسال البريد الإلكتروني"""
        optimal_times = [
            '10:00 صباحاً',
            '2:00 ظهراً', 
            '7:00 مساءً'
        ]
        return random.choice(optimal_times)

# مثال على الاستخدام
if __name__ == "__main__":
    generator = ContentGenerator()
    
    # إنشاء منشور منتج
    product_data = {
        'name': 'فستان الأناقة الكلاسيكي',
        'description': 'فستان أنيق بتصميم عصري يناسب جميع المناسبات'
    }
    
    post = generator.generate_instagram_post('product_showcase', product_data)
    print("منشور المنتج:")
    print(post['caption'])
    print(f"أفضل وقت للنشر: {post['best_time']}")
    print("-" * 50)
    
    # إنشاء خطة أسبوعية
    weekly_plan = generator.generate_weekly_content_plan()
    print("الخطة الأسبوعية:")
    for day, plan in weekly_plan.items():
        print(f"{day}: {plan['theme']} ({plan['priority']})")