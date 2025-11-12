import { useAuth } from "@/_core/hooks/useAuth";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Package, ShoppingCart, DollarSign, Users } from "lucide-react";
import { Redirect } from "wouter";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const { data: stats, isLoading } = trpc.admin.stats.useQuery();

  if (loading) return <div>جاري التحميل...</div>;
  if (!user || user.role !== 'admin') return <Redirect to="/" />;

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(0)} ريال`;
  };

  const statCards = [
    {
      title: "إجمالي المنتجات",
      value: stats?.totalProducts || 0,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "إجمالي الطلبات",
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "إجمالي الإيرادات",
      value: stats?.totalRevenue ? formatPrice(stats.totalRevenue) : "0 ريال",
      icon: DollarSign,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
    {
      title: "طلبات قيد الانتظار",
      value: stats?.pendingOrders || 0,
      icon: Users,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">لوحة التحكم</h1>
          <p className="text-muted-foreground mt-2">مرحباً بك في لوحة التحكم</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">جاري تحميل الإحصائيات...</div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">
                        {stat.title}
                      </CardTitle>
                      <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                        <Icon className={`h-4 w-4 ${stat.color}`} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{stat.value}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>


          </>
        )}
      </div>
    </AdminLayout>
  );
}
