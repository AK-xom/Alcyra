export type UserRole = 'user' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  phoneNumber?: string;
  role: UserRole;
  addresses?: Address[];
  isBanned?: boolean;
  createdAt: any;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  zipCode: string;
  isDefault: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription?: string;
  price: number;
  onSale: boolean;
  salePrice?: number | null;
  discountPercentage?: number;
  costPrice?: number;
  profit?: number;
  category: string;
  subcategory?: string;
  brand?: string;
  sku: string;
  barcode?: string;
  stock: number;
  images: string[];
  imageUrl: string;
  videoUrl?: string;
  tags?: string[];
  specs?: Record<string, string>;
  variants?: ProductVariant[];
  colors?: string[];
  sizes?: string[];
  isFeatured: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  deliveryCharges?: number;
  createdAt: any;
  updatedAt: any;
}

export interface ProductVariant {
  id: string;
  name: string;
  price?: number;
  stock: number;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variantId?: string;
  variantName?: string;
}

export type OrderStatus = 'pending' | 'awaiting_verification' | 'confirmed' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentMethod = 'cod' | 'bank' | 'easypaisa';

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerWhatsApp: string;
  items: CartItem[];
  totalAmount: number;
  discountAmount: number;
  shippingCharges: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  shippingAddress: Address | any;
  couponCode?: string;
  trackingId?: string;
  adminVerificationStatus: 'pending' | 'verified' | 'rejected';
  adminNotes?: string;
  expectedDeliveryDate?: string;
  returnPolicy?: string;
  isSeenByAdmin?: boolean;
  notes?: string;
  createdAt: any;
  updatedAt: any;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping';
  value: number;
  minOrderAmount?: number;
  expiryDate?: string;
  usageLimit?: number;
  usedCount: number;
  active: boolean;
}

export interface Banner {
  id: string;
  imageUrl: string;
  link?: string;
  title?: string;
  subtitle?: string;
  active: boolean;
  order: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  images?: string[];
  createdAt: any;
  isVerified?: boolean;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: 'order' | 'promo' | 'system';
  link?: string;
  createdAt: any;
}
