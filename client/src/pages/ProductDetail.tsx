import { trpc } from "@/lib/trpc";
import { Link, useParams, useLocation } from "wouter";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Home, ArrowRight, Plus, Minus } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  
  const { data: product, isLoading } = trpc.products.getBySlug.useQuery({ slug: slug! });
  const addToCart = trpc.cart.add.useMutation({
    onSuccess: () => {
      toast.success("تمت إضافة المنتج إلى السلة");
      setLocation("/cart");
    },
    onError: (error) => {
      toast.error("حدث خطأ: " + error.message);
    },
  });

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(2)} ر.س`;
  };

  const handleAddToCart = () => {
    if (!user) {
      window.location.href = getLoginUrl();
      return;
    }
    if (product) {
      addToCart.mutate({ productId: product.id, quantity });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pb-24 bg-background flex items-center justify-center">
        جاري التحميل...
            <BottomNav />
    </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pb-24 bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">المنتج غير موجود</h1>
          <Link href="/products">
            <Button>العودة للمنتجات</Button>
          </Link>
              <BottomNav />
    </div>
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
            <Link href="/products">
              <Button variant="ghost" size="sm">
                <ArrowRight className="ml-2 h-4 w-4" />
                المنتجات
              </Button>
            </Link>
            <Link href="/cart">
              <Button variant="outline" size="sm">
                <ShoppingCart className="ml-2 h-4 w-4" />
                السلة
              </Button>
            </Link>
                <BottomNav />
    </div>
              <BottomNav />
    </div>
      </header>

      <main className="container py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div>
            <Card className="overflow-hidden">
              <div className="aspect-square bg-muted relative">
                {product.imageUrl && (
                  <img
                    src={product.imageUrl}
                    alt={product.nameAr}
                    className="w-full h-full object-cover"
                  />
                )}
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <Badge className="absolute top-4 left-4 bg-destructive text-lg px-4 py-2">
                    خصم {Math.round((1 - product.price / product.compareAtPrice) * 100)}%
                  </Badge>
                )}
                    <BottomNav />
    </div>
            </Card>
                <BottomNav />
    </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.nameAr}</h1>
              {product.descriptionAr && (
                <p className="text-muted-foreground leading-relaxed">{product.descriptionAr}</p>
              )}
                  <BottomNav />
    </div>

            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold text-primary">
                {formatPrice(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xl text-muted-foreground line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
                  <BottomNav />
    </div>

            {product.stock > 0 ? (
              <>
                <div className="flex items-center gap-4">
                  <span className="font-medium">الكمية:</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-12 text-center font-semibold">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                        <BottomNav />
    </div>
                  <span className="text-sm text-muted-foreground">
                    (متوفر: {product.stock})
                  </span>
                      <BottomNav />
    </div>

                <Button
                  size="lg"
                  className="w-full text-lg"
                  onClick={handleAddToCart}
                  disabled={addToCart.isPending}
                >
                  <ShoppingCart className="ml-2 h-5 w-5" />
                  {addToCart.isPending ? "جاري الإضافة..." : "أضف إلى السلة"}
                </Button>
              </>
            ) : (
              <div>
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  نفذت الكمية
                </Badge>
                    <BottomNav />
    </div>
            )}
                <BottomNav />
    </div>
              <BottomNav />
    </div>
      </main>
          <BottomNav />
    </div>
  );
}
