/**
 * User Types - مبني على Pydantic schemas من backend
 */

export interface UserBase {
  email: string;
  full_name: string;
  phone?: string;
  
  // معلومات العنوان
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  
  // معلومات الملف الشخصي
  profile_image?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female';
  newsletter_subscribed?: boolean;
}

export interface UserCreate extends UserBase {
  password: string;
  confirm_password: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserUpdate extends Partial<UserBase> {}

export interface UserResponse extends UserBase {
  id: number;
  is_active: boolean;
  is_verified: boolean;
  is_admin: boolean;
  created_at: string;
  last_login?: string;
}

export interface UserProfile extends UserResponse {
  order_count: number;
  total_spent: number;
}

export interface CategoryBase {
  name: string;
  description?: string;
  image?: string;
  is_active?: boolean;
}

export interface CategoryCreate extends CategoryBase {
  slug: string;
}

export interface CategoryUpdate extends Partial<CategoryBase> {}

export interface CategoryResponse extends CategoryBase {
  id: number;
  slug: string;
  product_count: number;
}