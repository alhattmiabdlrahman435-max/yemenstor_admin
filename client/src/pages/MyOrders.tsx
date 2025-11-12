import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Home } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";

export default function MyOrders() {
  const { user } = useAuth();
  const { data: orders, isLoading } = trpc.orders.myOrders.useQuery(undefined, {
    enabled: !!user,
  });

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(2)} ر.س`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "قيد الانتظار",
      confirmed: "مؤكد",
      processing: "قيد المعالجة",
      shipped: "تم الشحن",
      delivered: "تم التوصيل",
      cancelled: "ملغي",
    };
    return labels[status] || status;
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" => {
    if (status === "delivered") return "default";
    if (status === "cancelled") return "destructive";
    return "secondary";
  };

  if (!user) {
    return (
      <div className="min-h-screen pb-24 bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">يرجى تسجيل الدخول</h2>
          <Button onClick={() => (window.location.href = getLoginUrl())}>
            تسجيل الدخول
          </Button>
        </Card>
            <BottomNav />
    </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 bg-background">
      <header className="border-b bg-white sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <Home className="ml-2 h-4 w-4" />
                الرئيسية
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">طلباتي</h1>
            <div className="w-24" />
                <BottomNav />
    </div>
              <BottomNav />
    </div>
      </header>

      <main className="container py-8">
        {isLoading ? (
          <div className="text-center py-12">جاري التحميل...      <BottomNav />
    </div>
        ) : !orders || orders.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">لا توجد طلبات</h2>
            <p className="text-muted-foreground mb-6">لم تقم بإنشاء أي طلبات بعد</p>
            <Link href="/products">
              <Button>تصفح المنتجات</Button>
            </Link>
                <BottomNav />
    </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        طلب رقم: {order.orderNumber}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatDate(order.createdAt)}
                      </p>
                          <BottomNav />
    </div>
                    <Badge variant={getStatusVariant(order.status)}>
                      {getStatusLabel(order.status)}
                    </Badge>
                        <BottomNav />
    </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المبلغ الإجمالي:</span>
                      <span className="font-bold text-primary">
                        {formatPrice(order.totalAmount)}
                      </span>
                          <BottomNav />
    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">عنوان الشحن:</span>
                      <span className="text-sm text-left max-w-xs">
                        {order.shippingAddress}
                      </span>
                          <BottomNav />
    </div>
                        <BottomNav />
    </div>
                </CardContent>
              </Card>
            ))}
                <BottomNav />
    </div>
        )}
      </main>
          <BottomNav />
    </div>
  );
}
