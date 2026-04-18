// app/(public)/hooks/useOrders.ts
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "./useAuth";
import { Order } from "@/types/order";

export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showOrderHistory, setShowOrderHistory] = useState(false);

  // Load order history
  useEffect(() => {
    if (!user || !showOrderHistory) return;

    const fetchOrders = async () => {
      setLoading(true);
      try {
        const token = await user.getIdToken();
        const res = await fetch("/api/orders/history", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders || []);
        }
      } catch (err) {
        console.error("Failed to load orders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user, showOrderHistory]);

  // Submit order
  const submitOrder = async (formData: {
    deliveryMethod: "배송" | "직접픽업";
    phone: string;
    address?: string;
    notes?: string;
  }) => {
    if (!user) return;

    setLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("주문 실패");

      // Success → close form, refresh history if open
      setShowOrderForm(false);
      if (showOrderHistory) {
        // optionally refetch
      }
      alert("주문이 접수되었습니다!");
    } catch (err: any) {
      alert("주문 접수 중 오류: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return {
    orders,
    loading,
    showOrderForm,
    setShowOrderForm,
    showOrderHistory,
    setShowOrderHistory,
    submitOrder,
  };
}