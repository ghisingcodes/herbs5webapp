export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  createdAt: string;           // or Date if you parse it
  status: OrderStatus;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
    size: string;
  }>;
  totalAmount: number;
  phone: string;
  address?: string;
  notes?: string;
}