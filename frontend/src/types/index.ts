// ==============================================================================
// TYPESCRIPT DEFINITIONS CHO MỘC VIÊN FRONTEND (STOREFRONT & ADMIN)
// ==============================================================================

export type Role = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface Address {
  id: string;
  userId: string;
  recipientName: string;
  phoneNumber: string;
  province: string;
  district: string;
  ward: string;
  streetAddress: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentId?: string;
  isActive: boolean;
  displayOrder: number;
}

// CÁC THUỘC TÍNH SINH HỌC & ĐIỀU KIỆN SỐNG CỦA CÂY CẢNH
export type LightRequirement = 'LOW_LIGHT' | 'PARTIAL_SHADE' | 'BRIGHT_INDIRECT' | 'DIRECT_SUN';
export type WaterNeed = 'LOW' | 'MEDIUM' | 'HIGH';
export type PlacementSpace = 'DESK' | 'LIVING_ROOM' | 'BALCONY' | 'BEDROOM' | 'OUTDOOR_GARDEN';
export type CareDifficulty = 'EASY' | 'MODERATE' | 'EXPERT';

export interface PlantAttribute {
  id: string;
  productId: string;
  lightRequirement: LightRequirement;
  waterNeed: WaterNeed;
  placementSpace: PlacementSpace;
  careDifficulty: CareDifficulty;
  temperatureRange?: string;
  environment?: string;
  isPetFriendly: boolean;
  isAirPurifying: boolean;
  careInstructions?: string;
}

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  isPrimary: boolean;
  displayOrder: number;
}

export interface Product {
  id: string;
  categoryId: string;
  category?: Category;
  name: string;
  slug: string;
  sku: string;
  shortDesc?: string;
  description?: string;
  originalPrice: number;
  salePrice?: number;
  stockQuantity: number;
  soldQuantity: number;
  isActive: boolean;
  isFeatured: boolean;
  images: ProductImage[];
  attributes?: PlantAttribute;
  createdAt: string;
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  product: Product;
  quantity: number;
}

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
export type PaymentMethod = 'COD' | 'BANK_TRANSFER';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  orderCode: string;
  recipientName: string;
  phoneNumber: string;
  shippingAddress: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  subtotalAmount: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  couponCode?: string;
  note?: string;
  items: OrderItem[];
  createdAt: string;
}

// CÁC TYPE CHO HỆ THỐNG GỢI Ý CÁ NHÂN HÓA
export interface RecommendationItem {
  productId: string;
  name: string;
  similarityScore: number;
  reason: string;
  product?: Product;
}

export interface SurveyOption {
  id: string;
  optionText: string;
  optionValue: string;
  displayOrder: number;
}

export interface SurveyQuestion {
  id: string;
  questionText: string;
  targetField: string;
  displayOrder: number;
  options: SurveyOption[];
}

