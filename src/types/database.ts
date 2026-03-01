export type ListingStatus = "draft" | "active" | "sold" | "excluded";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  username: string | null;
  created_at: string;
  updated_at: string;
}

export interface Photo {
  id: string;
  user_id: string;
  storage_path: string;
  public_url: string;
  ai_processed: boolean;
  ai_raw_response: Record<string, unknown> | null;
  created_at: string;
}

export interface Listing {
  id: string;
  user_id: string;
  photo_id: string;
  title: string;
  description: string;
  price_cents: number;
  status: ListingStatus;
  image_public_url: string;
  buyer_email: string | null;
  sold_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  listing_id: string;
  seller_id: string;
  buyer_email: string;
  amount_cents: number;
  stripe_checkout_session_id: string;
  created_at: string;
}

export interface AIIdentifiedItem {
  title: string;
  description: string;
  price_cents: number;
  condition: string;
  category: string;
}
