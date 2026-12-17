import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Package,
  ShoppingCart,
  DollarSign,
  Clock3,
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import type { ApiPaginatedResponse } from "@/utils/interface";
import type { Order } from "@/modules/Orders/order-types";

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  pendingOrders: number;
}

interface RevenueMonth {
  month: string;
  revenue: number;
  orders: number;
}

interface OrderStatus {
  name: string;
  value: number;
  color: string;
}

interface BestSellingProduct {
  name: string;
  sales: number;
  revenue: number;
}

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    const response = value as Record<string, unknown>;
    for (const key of ["data", "content", "items", "result"]) {
      if (response[key] !== undefined) return asArray<T>(response[key]);
    }
  }
  return [];
}

const formatStatus = (status: string) => status?.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) ?? "—";

const getStatusVariant = (status: string): "success" | "warning" | "default" | "destructive" | "secondary" | "outline" => {
  const normalized = status?.toUpperCase();
  if (["DELIVERED", "PAID", "COMPLETED", "SUCCESS"].includes(normalized)) return "success";
  if (["PENDING", "PENDING_PAYMENT", "PROCESSING"].includes(normalized)) return "warning";
  if (["CANCELLED", "FAILED", "REFUNDED"].includes(normalized)) return "destructive";
  return "default";
};

const formatAmount = (amount: number, currency: string) => {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-IN")}`;
  }
};

// ─── Stat Card ──────────────────────────────────────────────────────────────

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
}

function StatCard({ title, value, icon }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
          </div>
          <div className="rounded-lg bg-primary/10 p-3 text-primary">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Custom Tooltip ─────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg border bg-background p-3 shadow-md">
        <p className="mb-1 text-sm font-medium">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: <span className="font-semibold">{entry.value.toLocaleString()}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
}

// ─── Dashboard Component ────────────────────────────────────────────────────

const Dashboard = () => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const response = (await api.get("/api/v1/admin/dashboard/summary")).data;
      return response.data as DashboardStats;
    },
  });
  const { data: revenueResponse, isLoading: isRevenueLoading, isError: isRevenueError } = useQuery<RevenueMonth[]>({
    queryKey: ["dashboard", "revenue-overview", year],
    queryFn: async () => asArray<RevenueMonth>((await api.get("/api/v1/admin/dashboard/revenue-overview", { params: { year } })).data),
  });
  const { data: orderStatusResponse, isLoading: isOrderStatusLoading, isError: isOrderStatusError } = useQuery<OrderStatus[]>({
    queryKey: ["dashboard", "order-status"],
    queryFn: async () => asArray<OrderStatus>((await api.get("/api/v1/admin/dashboard/order-status")).data),
  });
  const { data: productsResponse, isLoading: isTopProductsLoading, isError: isTopProductsError } = useQuery<BestSellingProduct[]>({
    queryKey: ["dashboard", "best-selling-products"],
    queryFn: async () => asArray<BestSellingProduct>((await api.get("/api/v1/admin/dashboard/best-selling-products")).data),
  });
  const { data: recentOrdersData, isLoading: isRecentOrdersLoading, isError: isRecentOrdersError } = useQuery<ApiPaginatedResponse<Order[]>>({
    queryKey: ["orders", 0, 5, ""],
    queryFn: async () => {
      const response = await api.get("/api/v1/admin/orders/list", {
        params: { page: 0, size: 5, search: "" },
      });
      return response.data;
    },
  });

  const revenueData = asArray<RevenueMonth>(revenueResponse);
  const orderStatusData = asArray<OrderStatus>(orderStatusResponse);
  const topProducts = asArray<BestSellingProduct>(productsResponse);
  const recentOrders = recentOrdersData?.data?.content ?? [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Overview of your handicraft store performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`}
          icon={<DollarSign className="h-5 w-5" />}
        />
        <StatCard
          title="Total Orders"
          value={(stats?.totalOrders ?? 0).toLocaleString("en-IN")}
          icon={<ShoppingCart className="h-5 w-5" />}
        />
        <StatCard
          title="Total Products"
          value={(stats?.totalProducts ?? 0).toLocaleString("en-IN")}
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          title="Pending Orders"
          value={(stats?.pendingOrders ?? 0).toLocaleString("en-IN")}
          icon={<Clock3 className="h-5 w-5" />}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Revenue Bar Chart */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <div className="flex items-center justify-between gap-4">
              <CardTitle>Revenue Overview</CardTitle>
              <select
                aria-label="Revenue overview year"
                value={year}
                onChange={(event) => setYear(Number(event.target.value))}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              >
                {Array.from({ length: 6 }, (_, index) => currentYear - index).map((optionYear) => (
                  <option key={optionYear} value={optionYear}>{optionYear}</option>
                ))}
              </select>
            </div>
            <CardDescription>Monthly revenue and order trends for {year}</CardDescription>
          </CardHeader>
          <CardContent>
            {isRevenueLoading ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">Loading revenue overview...</div>
            ) : isRevenueError || revenueData.length === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">No revenue data available for {year}.</div>
            ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    type="number"
                    domain={[0, "auto"]}
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    type="number"
                    domain={[0, "auto"]}
                    tick={{ fontSize: 12 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    yAxisId="left"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="hsl(var(--chart-1))"
                    fill="hsl(var(--chart-1))"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="orders"
                    name="Orders"
                    fill="hsl(var(--chart-2))"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            )}
          </CardContent>
        </Card>

        {/* Order Status Pie Chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Order Status</CardTitle>
            <CardDescription>Distribution of order statuses</CardDescription>
          </CardHeader>
          <CardContent>
            {isOrderStatusLoading ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">Loading order statuses...</div>
            ) : isOrderStatusError || orderStatusData.length === 0 ? (
              <div className="flex h-[300px] items-center justify-center text-sm text-muted-foreground">No order status data available.</div>
            ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value) => (
                      <span className="text-sm text-muted-foreground">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Top Products + Recent Orders */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Best Selling Products Table */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Best Selling Products</CardTitle>
            <CardDescription>Top products by revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Units sold</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isTopProductsLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">Loading best selling products...</TableCell>
                  </TableRow>
                ) : isTopProductsError || topProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">No best selling products found.</TableCell>
                  </TableRow>
                ) : topProducts.map((product) => (
                  <TableRow key={product.name}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="text-right tabular-nums">{product.sales.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">₹{product.revenue.toLocaleString("en-IN")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Recent Orders Table */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest orders from your customers</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isRecentOrdersLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">Loading recent orders...</TableCell>
                  </TableRow>
                ) : isRecentOrdersError ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-destructive">Unable to load recent orders</TableCell>
                  </TableRow>
                ) : recentOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">No recent orders found</TableCell>
                  </TableRow>
                ) : recentOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.orderNumber}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarFallback className="text-[10px]">
                            {order.customerName.split(" ").map((name) => name[0]).join("").slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{order.customerName}</p>
                          <p className="text-xs text-muted-foreground">{order.customerEmail}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatAmount(order.totalAmount, order.currency)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.status)}>
                        {formatStatus(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(order.date).toLocaleDateString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
