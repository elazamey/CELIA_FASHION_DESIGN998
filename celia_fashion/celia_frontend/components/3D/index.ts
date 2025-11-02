// مكونات العرض ثلاثي الأبعاد - aplicativos 3D Components

export { default as Product3DViewer } from './Product3DViewer';
export { default as Article3DViewer } from './Article3DViewer';
export { default as VirtualShowroom } from './VirtualShowroom';

// أنواع البيانات - Type Definitions

export interface Product3DViewerProps {
  productId?: string;
  productImages: string[];
  productName: string;
  productPrice: string;
  productDescription?: string;
  autoRotate?: boolean;
  className?: string;
}

export interface Article3DViewerProps {
  articleId?: string;
  articleTitle: string;
  articleContent: string;
  articleImages: string[];
  authorName: string;
  publishDate: string;
  readingTime?: string;
  category?: string;
  className?: string;
}

export interface Product {
  id: string;
  name: string;
  price: string;
  image: string;
  category: string;
  description?: string;
  isFeatured?: boolean;
}

export interface VirtualShowroomProps {
  products: Product[];
  showroomTitle: string;
  showroomSubtitle?: string;
  autoRotate?: boolean;
  className?: string;
}