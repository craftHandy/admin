import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, Loader2, Pencil } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import type { ApiResponse } from "@/utils/interface";
import type { OrderDetail, OrderStatus } from "./order-types";
import { OrderEditDialog } from "./OrderEditDialog";

const formatAmount = (amount: number, currency: string) => {
  try { return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount); }
  catch { return `${currency} ${amount.toLocaleString()}`; }
};
const formatDate = (date?: string) => date ? new Date(date).toLocaleString() : "—";
const statusClass = (status?: string) => {
  if (["PAID", "CONFIRMED", "DELIVERED"].includes(status ?? "")) return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
  if (["CANCELLED", "REFUNDED"].includes(status ?? "")) return "bg-red-500/10 text-red-700 dark:text-red-300";
  return "bg-amber-500/10 text-amber-700 dark:text-amber-300";
};
const ORDER_STATUS_FLOW: OrderStatus[] = ["PENDING_PAYMENT", "PENDING", "PAID", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
const InfoRow = ({ label, value }: { label: string; value: string | number | null | undefined }) => (
  <div className="flex items-start justify-between gap-4 border-b py-3 last:border-0"><span className="text-sm text-muted-foreground">{label}</span><span className="break-all text-right text-sm font-medium">{value ?? "—"}</span></div>
);

export default function OrderView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { data, isLoading, isError, error } = useQuery<ApiResponse<OrderDetail>>({
    queryKey: ["order", id], enabled: Boolean(id),
    queryFn: async () => (await api.get(`/api/v1/admin/orders/${id}`)).data,
  });
  const order = data?.data;

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (isError || !order) return <div className="flex flex-col items-center justify-center gap-3 py-16 text-center"><AlertCircle className="h-10 w-10 text-destructive" /><h1 className="text-lg font-semibold">Order details unavailable</h1><p className="max-w-md text-sm text-muted-foreground">{(error as any)?.response?.data?.message || "There was a problem fetching this order."}</p><Button variant="outline" onClick={() => navigate("/orders")}>Back to Orders</Button></div>;
  const address = order.shippingAddress;
  const currentStatusIndex = ORDER_STATUS_FLOW.indexOf(order.status);

  return <div className="mx-auto max-w-6xl space-y-5 pb-12">
    <div className="flex flex-wrap items-center justify-between gap-4"><div className="flex items-center gap-4"><Button variant="ghost" size="icon" onClick={() => navigate("/orders")} className="h-9 w-9 rounded-full border" aria-label="Back to orders"><ArrowLeft className="h-4 w-4" /></Button><div><div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold tracking-tight">Order {order.orderNumber}</h1><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(order.status)}`}>{order.status.replaceAll("_", " ")}</span></div><p className="text-sm text-muted-foreground">Order ID #{order.id} · {formatDate(order.createdDate)}</p></div></div><Button onClick={() => setIsEditOpen(true)}><Pencil className="mr-2 h-4 w-4" />Edit order</Button></div>
    <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="border-b px-5 py-4"><h2 className="font-semibold">Order progress</h2><p className="mt-1 text-sm text-muted-foreground">Current status: {order.status.replaceAll("_", " ")}</p></div>
      <div className="overflow-x-auto px-5 py-5"><div className="flex min-w-[900px] items-start">
        {ORDER_STATUS_FLOW.map((status, index) => {
          const complete = currentStatusIndex >= 0 && index <= currentStatusIndex;
          return <div key={status} className="relative flex flex-1 flex-col items-center text-center">
            {index > 0 && <span className={`absolute left-0 top-3 h-px w-full ${complete ? "bg-primary" : "bg-border"}`} />}
            <span className={`relative z-10 grid h-6 w-6 place-items-center rounded-full border text-[10px] ${complete ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>{complete ? "✓" : ""}</span>
            <span className={`mt-2 text-[11px] font-medium ${complete ? "text-foreground" : "text-muted-foreground"}`}>{status.replaceAll("_", " ")}</span>
            {index === currentStatusIndex && <span className="mt-1 text-[10px] text-primary">Current</span>}
          </div>;
        })}
      </div></div>
    </section>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]">
      <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="border-b px-5 py-4"><h2 className="font-semibold">Order items</h2><p className="mt-1 text-sm text-muted-foreground">{order.items.length} {order.items.length === 1 ? "product" : "products"}</p></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[580px] text-sm"><thead className="bg-muted/40 text-left text-xs text-muted-foreground"><tr><th className="px-5 py-3 font-medium">Product</th><th className="px-4 py-3 text-center font-medium">Qty</th><th className="px-4 py-3 text-right font-medium">Price</th><th className="px-5 py-3 text-right font-medium">Total</th></tr></thead><tbody>{order.items.map((item) => <tr key={item.id} className="border-t"><td className="px-5 py-3"><div className="flex items-center gap-3">{item.imageUrl ? <img src={item.imageUrl} alt="" className="h-11 w-11 rounded-lg border object-cover" /> : <div className="h-11 w-11 rounded-lg bg-muted" />}<div><p className="font-medium">{item.productName}</p><p className="text-xs text-muted-foreground">{item.productSlug}</p></div></div></td><td className="px-4 py-3 text-center text-muted-foreground">{item.quantity}</td><td className="px-4 py-3 text-right text-muted-foreground">{formatAmount(item.unitPrice, order.currency)}</td><td className="px-5 py-3 text-right font-medium">{formatAmount(item.totalPrice, order.currency)}</td></tr>)}</tbody></table></div>
      </section>
      <aside className="space-y-5">
        <section className="rounded-xl border bg-card px-5 shadow-sm"><div className="border-b py-4"><h2 className="font-semibold">Order summary</h2></div><InfoRow label={`Subtotal (${order.items.reduce((sum, item) => sum + item.quantity, 0)} items)`} value={formatAmount(order.subtotal, order.currency)} />{order.discount > 0 && <InfoRow label="Discount" value={`−${formatAmount(order.discount, order.currency)}`} />}<InfoRow label="Shipping" value={formatAmount(order.shippingCharge, order.currency)} />{order.tax > 0 && <InfoRow label="Tax" value={formatAmount(order.tax, order.currency)} />}<div className="flex items-center justify-between gap-4 border-t py-4"><span className="font-semibold">Total</span><span className="text-lg font-bold">{formatAmount(order.totalAmount, order.currency)}</span></div></section>
        <section className="rounded-xl border bg-card px-5 shadow-sm"><div className="border-b py-4"><h2 className="font-semibold">Customer</h2><p className="mt-1 text-sm text-muted-foreground">Contact and shipping details</p></div><InfoRow label="Name" value={order.customerName} /><InfoRow label="Email" value={order.customerEmail} /><InfoRow label="Phone" value={order.customerPhone} /><InfoRow label="Address" value={[address?.addressLine1, address?.addressLine2, address?.city, address?.state, address?.postalCode, address?.country].filter(Boolean).join(", ") || null} /></section>
        <section className="rounded-xl border bg-card px-5 shadow-sm"><div className="border-b py-4"><h2 className="font-semibold">Payment</h2><p className="mt-1 text-sm text-muted-foreground">{order.payment?.gateway ?? "Payment details"}</p></div><InfoRow label="Status" value={order.payment?.status} /><InfoRow label="Method" value={order.payment?.paymentMethod} /><InfoRow label="Tracking number" value={order.trackingNumber} /></section>
      </aside>
    </div>
    {(order.notes || order.payment?.gatewayPaymentId || order.payment?.gatewayOrderId) && <section className="rounded-xl border bg-card px-5 shadow-sm"><div className="border-b py-4"><h2 className="font-semibold">Additional details</h2></div><div className="grid gap-x-8 sm:grid-cols-2"><InfoRow label="Payment ID" value={order.payment?.gatewayPaymentId} /><InfoRow label="Gateway order ID" value={order.payment?.gatewayOrderId} /><InfoRow label="Notes" value={order.notes} /></div></section>}
    <OrderEditDialog order={order} open={isEditOpen} onOpenChange={setIsEditOpen} />
  </div>;
}
