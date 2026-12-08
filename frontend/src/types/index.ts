export type UserRole = 'user' | 'admin';
export type BeerSeries = 'GTX' | 'RTX' | 'DLSS';
export type TapStatus = 'ONLINE' | 'COOLING' | 'OFFLINE';
export type OrderStatus = 'PENDING' | 'READY' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  bonus_points: number;
  created_at: string;
}

export interface Beer {
  id: number;
  name: string;
  slug: string;
  series: BeerSeries;
  style: string;
  abv: number;
  ibu: number;
  og: number;
  price_per_liter: number;
  description: string;
  image_url: string;
  stock_liters: number;
  is_available: boolean;
  avg_rating: number;
  reviews_count: number;
}

export interface Tap {
  id: number;
  tap_number: number;
  beer_id: number | null;
  total_volume_l: number;
  remaining_volume_l: number;
  temperature_c: number;
  status: TapStatus;
  beer: {
    id: number;
    name: string;
    slug: string;
    series: BeerSeries;
    style: string;
    abv: number;
    ibu: number;
    price_per_liter: number;
  } | null;
}

export interface CartItem {
  beer: Beer;
  volume_l: number; // 0.5 | 1.0 | 1.5
  quantity: number;
}

export interface OrderItemOut {
  id: number;
  beer_id: number;
  beer_name: string;
  beer_series: BeerSeries;
  volume_l: number;
  quantity: number;
  unit_price: number;
}

export interface OrderOut {
  id: number;
  order_code: string;
  user_id: number | null;
  customer_name: string;
  customer_phone: string;
  pickup_time: string;
  total_price: number;
  status: OrderStatus;
  created_at: string;
  items: OrderItemOut[];
}
@layer utilities {
  .text-gray-300,
  .text-gray-400,
  .text-gray-500,
  .text-gray-600 {
    --tw-text-opacity: 1 !important;
    color: rgb(255 255 255 / var(--tw-text-opacity)) !important;
  }

  /* Делаем белым также текст-плейсхолдер внутри поля поиска */
  input::placeholder,
  textarea::placeholder {
    color: rgba(255, 255, 255, 0.75) !important;
  }
}
