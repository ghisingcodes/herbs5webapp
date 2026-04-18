export interface User {
  uid: string;
  createdAt: number | string;
  email: string;
  name: string;
  status: "active" | "pending" | "inactive";
  userType: "admin" | "manager" | "customer" | "worker";
  profile?: Record<string, any>;
}

export interface Product {
  id: string;
  product: string;
  price?: number;
  size?: string;
  recommended?: boolean;
  soldout?: boolean | string;  
  createdAt?: Date;
  updatedAt?: Date;
  branch?: string;
  quantity?: number;
  userId?: string;           
}