"use client";
import OrderLists from "./OrderLists";
export default function MyOrders({ userId }: { userId: string }) { return <OrderLists userId={userId} />; }
