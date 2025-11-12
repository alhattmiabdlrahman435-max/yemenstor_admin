import { trpc } from "@/lib/trpc";
import { Link, useLocation } from "wouter";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Trash2, Plus, Minus } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const utils = trpc.useUtils();
  
  const { data: cartItems, isLoading } = trpc.cart.get.useQuery(undefined, {
    enabled: !!user,
  });

  const updateQuantity = trpc.cart.updateQuantity.useMutation({
    onMutate: async ({ id, quantity }) => {
      await utils.cart.get.cancel();
      const previous = utils.cart.get.getData();
      utils.cart.get.setData(undefined, (old) =>
        old?.map((item) => (item.id === id ? { ...item, quantity } : item))
      );
      return { previous };
    },
    onError: (err, variables, context) => {
      utils.cart.get.setData(undefined, context?.previous);
      toast.error("حدث خطأ في تحديث الكمية");
    },
  });

  const removeItem = trpc.cart.remove.useMutation({
    onMutate: async ({ id }) => {
      await utils.cart.get.cancel();
      const previous = utils.cart.get.getData();
      utils.cart.get.setData(undefined, (old) => old?.filter((item) => item.id !== id));
      return { previous };
    },
    onError: (err, variables, context) => {
      utils.cart.get.setData(undefined, context?.previous);
      toast.error("حدث خطأ في حذف المنتج");
    },
    onSuccess: () => {
      toast.success("تم حذف المنتج من السلة");
    },
  });

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(2)} ر.س`;
  };

  if (!user) {
    return (
      <div className="min-h-screen pb-24 bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">يرجى تسجيل الدخول</h2>
          <p className="text-muted-foreground mb-6">يجب تسجيل الدخول لعرض سلة التسوق</p>
          <Button onClick={() => (window.location.href = getLoginUrl())}>
            تسجيل الدخول
          </Button>
        </Card>
            <BottomNav />
    </div>
    );
  }

  const total = cartItems?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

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
            <h1 className="text-2xl font-bold">سلة التسوق</h1>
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
        ) : !cartItems || cartItems.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-4">السلة فارغة</h2>
            <p className="text-muted-foreground mb-6">لم تقم بإضافة أي منتجات بعد</p>
            <Link href="/products">
              <Button>تصفح المنتجات</Button>
            </Link>
                <BottomNav />
    </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <div className="flex gap-4">
                      <div className="w-24 h-24 bg-muted rounded overflow-hidden flex-shrink-0">
                        {item.product?.imageUrl && (
                          <img
                            src={item.product.imageUrl}
                            alt={item.product.nameAr}
                            className="w-full h-full object-cover"
                          />
                        )}
                            <BottomNav />
    </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">
                          {item.product?.nameAr}
                        </h3>
                        <p className="text-primary font-bold">
                          {formatPrice(item.product?.price || 0)}
                        </p>
                            <BottomNav />
    </div>
                      <div className="flex flex-col items-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeItem.mutate({ id: item.id })}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              updateQuantity.mutate({
                                id: item.id,
                                quantity: Math.max(1, item.quantity - 1),
                              })
                            }
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center font-semibold">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              updateQuantity.mutate({
                                id: item.id,
                                quantity: item.quantity + 1,
                              })
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                              <BottomNav />
    </div>
                            <BottomNav />
    </div>
                          <BottomNav />
    </div>
                  </CardContent>
                </Card>
              ))}
                  <BottomNav />
    </div>

            <div>
              <Card className="sticky top-24">
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-xl font-bold">ملخص الطلب</h2>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>المجموع الفرعي</span>
                      <span>{formatPrice(total)}</span>
                          <BottomNav />
    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>الشحن</span>
                      <span>يحسب عند الدفع</span>
                          <BottomNav />
    </div>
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
                    className="w-full"
                    size="lg"
                    onClick={() => setLocation("/checkout")}
                  >
                    متابعة إلى الدفع
                  </Button>
                </CardContent>
              </Card>
                  <BottomNav />
    </div>
                <BottomNav />
    </div>
        )}
      </main>
          <BottomNav />
    </div>
  );
}
