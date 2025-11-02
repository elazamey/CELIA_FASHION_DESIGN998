import { NextRequest, NextResponse } from 'next/server';
import { createVideosSitemap, SitemapVideo } from '@/lib/seo/sitemap';

// إعدادات الموقع
const SITE_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://celia-fashion.com'
};

// بيانات الفيديوهات الكاملة
const allVideos: SitemapVideo[] = [
  // فيديوهات المنتجات
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/elegant-evening-dress.jpg`,
    title: "فستان سهرة أنيق - عرض تفصيلي",
    description: "شاهد تفاصيل فستان السهرة الأنيق من CELIA. يتميز الفستان بتصميم راقي وخياطة متقنة مثالية للمناسبات الخاصة. شاهد كيف يمكن تنسيقه بطرق مختلفة لإطلالات متنوعة.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/products/elegant-evening-dress.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/elegant-evening-dress`,
    duration: 180, // 3 دقائق
    publication_date: new Date('2024-01-20'),
    family_friendly: 'yes',
    tag: ['فستان', 'سهرة', 'أنيق', 'مناسبات خاصة', 'CELIA'],
    category: 'أزياء'
  },
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/luxury-handbag.jpg`,
    title: "حقيبة يد فاخرة - استعراض الجودة",
    description: "استعراض شامل للحقيبة الفاخرة من CELIA. تعرف على جودة الجلد الطبيعي والتصميم العملي والأنيق. شاهد المساحات الداخلية وكيف تستوعب كل ما تحتاجينه.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/products/luxury-handbag.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/luxury-handbag`,
    duration: 120, // دقيقتان
    publication_date: new Date('2024-01-25'),
    family_friendly: 'yes',
    tag: ['حقيبة', 'فاخر', 'جلد طبيعي', 'تصميم', 'عملي'],
    category: 'إكسسوارات'
  },
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/styling-collection.jpg`,
    title: "تشكيلة التنسيقات الأنيقة",
    description: "دليلك الشامل لتنسيق الملابس من CELIA. شاهد كيف تدمجين قطع مختلفة لإنشاء إطلالات متناسقة ومميزة. نصائح عملية لكل مناسبة.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/editorial/styling-collection.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/styling-collection`,
    duration: 240, // 4 دقائق
    publication_date: new Date('2024-01-30'),
    family_friendly: 'yes',
    tag: ['تنسيق', 'أزياء', 'نصائح', 'إطلالات', 'مجموعة'],
    category: 'نصائح'
  },

  // فيديوهات العرض والعرضات
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/spring-summer-show.jpg`,
    title: "عرض مجموعة ربيع صيف 2024",
    description: "متابعة مباشرة لعرض مجموعة CELIA الجديدة لربيع وصيف 2024. شاهدي أحدث التصاميم والألوان العصرية في عرض مميز على أرضية العرض.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/shows/spring-summer-show.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/spring-summer-show`,
    duration: 300, // 5 دقائق
    publication_date: new Date('2024-02-10'),
    family_friendly: 'yes',
    tag: ['عرض', 'ربيع', 'صيف', 'مجموعة جديدة', 'تصاميم عصرية'],
    category: 'عروض أزياء'
  },
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/behind-scenes.jpg`,
    title: "خلف الكواليس - كيف نصنع أناقتك",
    description: "جولة خلف الكواليس في أستوديو CELIA. شاهد كيف يتم تصميم وإنتاج الملابس من الفكرة الأولى حتى المنتج النهائي. لقاء مع المصممين والإبداع.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/documentary/behind-scenes.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/behind-scenes`,
    duration: 450, // 7.5 دقائق
    publication_date: new Date('2024-02-05'),
    family_friendly: 'yes',
    tag: ['خلف الكواليس', 'تصميم', 'إنتاج', 'إبداع', 'مصممين'],
    category: 'وثائقي'
  },

  // فيديوهات تعليمية
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/fashion-basics.jpg`,
    title: "أساسيات الموضة لكل امرأة",
    description: "دليل المبتدئات في عالم الموضة والأزياء. تعلم أساسيات تنسيق الملابس واختيار القطع المناسبة لشكل جسمك ومناسباتك.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/tutorials/fashion-basics.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/fashion-basics`,
    duration: 360, // 6 دقائق
    publication_date: new Date('2024-01-15'),
    family_friendly: 'yes',
    tag: ['تعليمي', 'أساسيات', 'موضة', 'مبتدئات', 'دليل'],
    category: 'تعليمي'
  },
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/care-tips.jpg`,
    title: "نصائح العناية بالملابس",
    description: "كيفية العناية بملابسك للحفاظ على جودتها وجمالها لفترة أطول. نصائح عملية للتنظيف والتخزين والعناية بالمواد المختلفة.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/tutorials/care-tips.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/care-tips`,
    duration: 210, // 3.5 دقائق
    publication_date: new Date('2024-02-08'),
    family_friendly: 'yes',
    tag: ['عناية', 'تنظيف', 'تخزين', 'نصائح عملية', 'استدامة'],
    category: 'تعليمي'
  },

  // فيديوهات الموضة والثقافة
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/sustainable-fashion.jpg`,
    title: "رحلة الموضة المستدامة",
    description: "استكشاف عالم الموضة المستدامة وكيف يساهم إنتاج الملابس في حماية البيئة. تعرف على المواد الصديقة للبيئة والممارسات المستدامة.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/documentary/sustainable-fashion.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/sustainable-fashion`,
    duration: 480, // 8 دقائق
    publication_date: new Date('2024-02-01'),
    family_friendly: 'yes',
    tag: ['استدامة', 'بيئة', 'موضة', 'مواد طبيعية', 'مستقبل'],
    category: 'وثائقي'
  },
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/color-psychology.jpg`,
    title: "علم نفس الألوان في الموضة",
    description: "كيف تؤثر الألوان على مزاجنا وانطباع الآخرين عنا؟ تعلم أسرار استخدام الألوان في الموضة لإيصال الرسائل الصحيحة.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/educational/color-psychology.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/color-psychology`,
    duration: 270, // 4.5 دقائق
    publication_date: new Date('2024-01-28'),
    family_friendly: 'yes',
    tag: ['ألوان', 'علم النفس', 'تعبير', 'شخصية', 'مزاج'],
    category: 'تعليمي'
  },

  // فيديوهات ترفيهية
  {
    thumbnail_loc: `${SITE_CONFIG.baseUrl}/videos/thumbnails/fashion-challenges.jpg`,
    title: "تحديات الموضة المثيرة",
    description: "تحديات ممتعة وحلول إبداعية في عالم الموضة. شاهد كيف تحول المشاكل اليومية في التنسيق إلى فرص للتميز والإبداع.",
    content_loc: `${SITE_CONFIG.baseUrl}/videos/entertainment/fashion-challenges.mp4`,
    player_loc: `${SITE_CONFIG.baseUrl}/videos/player/fashion-challenges`,
    duration: 195, // 3.25 دقائق
    publication_date: new Date('2024-02-12'),
    family_friendly: 'yes',
    tag: ['تحديات', 'ترفيه', 'إبداع', 'حلول', 'تميز'],
    category: 'ترفيه'
  }
];

/**
 * GET /api/sitemap-videos.xml
 * إنشاء sitemap للفيديوهات فقط
 */
export async function GET(request: NextRequest) {
  try {
    // التحقق من cache headers
    const etag = `"videos-sitemap-${Date.now()}"`;
    const ifNoneMatch = request.headers.get('if-none-match');
    
    if (ifNoneMatch === etag) {
      return new NextResponse(null, { status: 304 });
    }

    // الحصول على معاملات الاستعلام
    const url = new URL(request.url);
    const category = url.searchParams.get('category'); // أزياء, إكسسوارات, نصائح, عروض أزياء, وثائقي, تعليمي, ترفيه
    const familyFriendly = url.searchParams.get('familyFriendly'); // yes, no
    const duration = url.searchParams.get('duration'); // max duration in seconds
    const limit = parseInt(url.searchParams.get('limit') || '0');

    let filteredVideos = [...allVideos];

    // تطبيق الفلاتر
    if (category) {
      filteredVideos = filteredVideos.filter(video => 
        video.category.toLowerCase().includes(category.toLowerCase())
      );
    }

    if (familyFriendly) {
      filteredVideos = filteredVideos.filter(video => 
        video.family_friendly === familyFriendly
      );
    }

    if (duration) {
      const maxDuration = parseInt(duration);
      if (!isNaN(maxDuration)) {
        filteredVideos = filteredVideos.filter(video => 
          video.duration <= maxDuration
        );
      }
    }

    // تطبيق الحد الأقصى
    if (limit > 0) {
      filteredVideos = filteredVideos.slice(0, limit);
    }

    // ترتيب حسب تاريخ النشر (الأحدث أولاً)
    filteredVideos.sort((a, b) => 
      new Date(b.publication_date || 0).getTime() - new Date(a.publication_date || 0).getTime()
    );

    // إنشاء sitemap الفيديو
    const sitemap = createVideosSitemap(filteredVideos, SITE_CONFIG.baseUrl);

    // إعدادات Caching للفيديو
    const response = new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600', // ساعة واحدة للفيديو
        'ETag': etag,
        'X-Generated-At': new Date().toISOString(),
        'X-Video-Count': filteredVideos.length.toString(),
        'X-Last-Modified': new Date().toISOString(),
        ...(category && { 'X-Filter-Category': category }),
        ...(familyFriendly && { 'X-Filter-FamilyFriendly': familyFriendly }),
        ...(duration && { 'X-Filter-MaxDuration': duration })
      }
    });

    return response;
  } catch (error) {
    console.error('خطأ في إنشاء sitemap الفيديو:', error);
    
    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
      <error>
        <message>حدث خطأ في إنشاء sitemap الفيديو</message>
        <timestamp>${new Date().toISOString()}</timestamp>
      </error>`,
      {
        status: 500,
        headers: {
          'Content-Type': 'application/xml; charset=utf-8'
        }
      }
    );
  }
}

/**
 * POST /api/sitemap-videos.xml
 * إعادة إنشاء sitemap الفيديو ببيانات مخصصة
 */
export async function POST(request: NextRequest) {
  try {
    const { 
      videos, 
      category, 
      familyFriendly, 
      duration,
      limit,
      sortBy = 'publication_date',
      sortOrder = 'desc'
    } = await request.json();

    let filteredVideos = Array.isArray(videos) ? videos : allVideos;

    // تطبيق الفلاتر
    if (category) {
      filteredVideos = filteredVideos.filter(video => 
        video.category.toLowerCase().includes(category.toLowerCase())
      );
    }

    if (familyFriendly) {
      filteredVideos = filteredVideos.filter(video => 
        video.family_friendly === familyFriendly
      );
    }

    if (duration) {
      const maxDuration = parseInt(duration);
      if (!isNaN(maxDuration)) {
        filteredVideos = filteredVideos.filter(video => 
          video.duration <= maxDuration
        );
      }
    }

    // تطبيق الحد الأقصى
    if (limit && limit > 0) {
      filteredVideos = filteredVideos.slice(0, limit);
    }

    // الترتيب
    filteredVideos.sort((a, b) => {
      let aValue = a[sortBy as keyof SitemapVideo];
      let bValue = b[sortBy as keyof SitemapVideo];
      
      if (sortBy === 'publication_date') {
        aValue = new Date(aValue as Date).getTime();
        bValue = new Date(bValue as Date).getTime();
      }
      
      return sortOrder === 'desc' 
        ? (bValue as number) - (aValue as number)
        : (aValue as number) - (bValue as number);
    });

    // إنشاء sitemap المفلتر
    const sitemap = createVideosSitemap(filteredVideos, SITE_CONFIG.baseUrl);

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=1800', // 30 دقيقة للنتائج المخصصة
        'X-Generated-At': new Date().toISOString(),
        'X-Video-Count': filteredVideos.length.toString(),
        'X-Sort-By': sortBy,
        'X-Sort-Order': sortOrder
      }
    });
  } catch (error) {
    console.error('خطأ في إعادة إنشاء sitemap الفيديو:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في إعادة إنشاء sitemap الفيديو',
        timestamp: new Date().toISOString()
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

/**
 * PUT /api/sitemap-videos.xml
 * تحديث sitemap الفيديو
 */
export async function PUT(request: NextRequest) {
  try {
    const { videoUpdates } = await request.json();
    
    if (!Array.isArray(videoUpdates)) {
      return new NextResponse(
        JSON.stringify({ error: 'videoUpdates يجب أن يكون مصفوفة' }),
        { status: 400 }
      );
    }

    // هنا يمكن إضافة منطق تحديث الفيديوهات
    // هذا مجرد مثال
    
    return new NextResponse(
      JSON.stringify({
        message: 'تم تحديث sitemap الفيديو بنجاح',
        updatedCount: videoUpdates.length,
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  } catch (error) {
    console.error('خطأ في تحديث sitemap الفيديو:', error);
    
    return new NextResponse(
      JSON.stringify({
        error: 'حدث خطأ في تحديث sitemap الفيديو',
        timestamp: new Date().toISOString()
      }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}