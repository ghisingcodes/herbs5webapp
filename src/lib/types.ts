// lib/types.ts

// export type UserType = "admin" | "개인" | "상인" | "관리자";
export type UserType = 
  | "admin" 
  | "manager" 
  | "customer" 
  | "worker"
  | "개인" 
  | "상인" 
  | "관리자";

export interface FirebaseUser {
  uid: string;
  email: string | null;
  name?: string | null;
  createdAt: number | string; // timestamp
  status: "active" | "pending" | "inactive";
  userType: UserType;
  profile?: Record<string, any>; 
  lastLoginAt:number | string;
  lastLogoutAt:number | string;
}

// src/lib/types.ts

export interface Detail {
  product: string;
  sunlight?: string;
  waterNeeds?: string;
  fragrance?: boolean;
  difficulty?: string;        // e.g. "Easy", "Normal"
  wintering?: string;
  floweringPeriod?: string;
  edible?: boolean;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface Product {
  id: string;
  product: string;
  price?: number;   // ✅ single price
  size?: string;
  recommended: boolean;
  soldout: boolean | string;
  urls: string[];
  createdAt: number;
  updatedAt?: number;
  detail?: Detail;

  fragrance?: boolean;
  edible?: boolean;
}

export type ProductWithPrices = Product & {
  prices?: Record<string, { price: number; source?: string }>;
  bestPrice?: number;
  bestSource?: string | null;
};

export type ProductWithDetail = Product & {
  detail?: Detail | null;
}