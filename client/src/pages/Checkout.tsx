import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Home } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { useState } from "react";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { data: cartItems } = trpc.cart.get.useQuery(undefined, { enabled: !!user });
  
  const [formData, setFormData] = useState({
    customerName: user?.name || "",
    customerEmail: user?.email || "",
    customerPhone: "",
    shippingAddress: "",
    notes: "",
  });

  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      toast.success("تم إنشاء الطلب بنجاح!");
      setLocation(`/order-confirmation/${data.orderNumber}`);
    },
    onError: (error) => {
      toast.error("حدث خطأ: " + error.message);
    },
  });

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(2)} ر.س`;
  };

  const total = cartItems?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.customerPhone || !formData.shippingAddress) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }
    createOrder.mutate(formData);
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

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen pb-24 bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">السلة فارغة</h2>
          <Link href="/products">
            <Button>تصفح المنتجات</Button>
          </Link>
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
            <h1 className="text-2xl font-bold">إتمام الطلب</h1>
            <div className="w-24" />
                <BottomNav />
    </div>
              <BottomNav />
    </div>
      </header>

      <main className="container py-8">
        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>معلومات الشحن</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="customerName">الاسم الكامل *</Label>
                    <Input
                      id="customerName"
                      value={formData.customerName}
                      onChange={(e) =>
                        setFormData({ ...formData, customerName: e.target.value })
                      }
                      required
                    />
                        <BottomNav />
    </div>
                  <div>
                    <Label htmlFor="customerEmail">البريد الإلكتروني</Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      value={formData.customerEmail}
                      onChange={(e) =>
                        setFormData({ ...formData, customerEmail: e.target.value })
                      }
                    />
                        <BottomNav />
    </div>
                  <div>
                    <Label htmlFor="customerPhone">رقم الهاتف *</Label>
                    <Input
                      id="customerPhone"
                      type="tel"
                      value={formData.customerPhone}
                      onChange={(e) =>
                        setFormData({ ...formData, customerPhone: e.target.value })
                      }
                      required
                    />
                        <BottomNav />
    </div>
                  <div>
                    <Label htmlFor="shippingAddress">عنوان الشحن *</Label>
                    <Textarea
                      id="shippingAddress"
                      value={formData.shippingAddress}
                      onChange={(e) =>
                        setFormData({ ...formData, shippingAddress: e.target.value })
                      }
                      rows={3}
                      required
                    />
                        <BottomNav />
    </div>
                  <div>
                    <Label htmlFor="notes">ملاحظات إضافية</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      rows={2}
                    />
                        <BottomNav />
    </div>
                </CardContent>
              </Card>
                  <BottomNav />
    </div>

            <div>
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle>ملخص الطلب</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>
                          {item.product?.nameAr} × {item.quantity}
                        </span>
                        <span>
                          {formatPrice((item.product?.price || 0) * item.quantity)}
                        </span>
                            <BottomNav />
    </div>
                    ))}
                        <BottomNav />
    </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>الإجمالي</span>
                      <span className="text-primary">{formatPrice(total)}</span>
                          <BottomNav />
    </div>
                        <BottomNav />
    </div>
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    disabled={createOrder.isPending}
                  >
                    {createOrder.isPending ? "جاري إنشاء الطلب..." : "تأكيد الطلب"}
                  </Button>
                </CardContent>
              </Card>
                  <BottomNav />
    </div>
                <BottomNav />
    </div>
        </form>
      </main>
          <BottomNav />
    </div>
  );
}
