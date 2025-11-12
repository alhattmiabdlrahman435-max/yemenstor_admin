import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Home, Heart } from "lucide-react";
import { useState } from "react";
import BottomNav from "@/components/BottomNav";

export default function Products() {
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  const filteredProducts = selectedCategory
    ? products?.filter(p => p.categoryId === selectedCategory)
    : products;

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(0)} ريال`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F5F0E8] to-white pb-24">
      <header className="bg-[#E8DCC8] sticky top-0 z-10 shadow-sm border-b border-[#D4C4A8]">
        <div className="container py-3">
          <div className="flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-[#5D4E37] hover:bg-[#D4C4A8]/50">
                <Home className="ml-2 h-4 w-4" />
                الرئيسية
              </Button>
            </Link>
            <h1 className="text-xl md:text-2xl font-bold text-[#5D4E37]">المنتجات</h1>
            <Link href="/cart">
              <Button variant="ghost" size="sm" className="text-[#5D4E37] hover:bg-[#D4C4A8]/50">
                <ShoppingCart className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-4">
        {/* Category Filter */}
        {categories && categories.length > 0 && (
          <div className="mb-4">
            <h2 className="text-lg font-semibold mb-3 text-[#5D4E37]">التصنيفات</h2>
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                onClick={() => setSelectedCategory(null)}
                className="whitespace-nowrap rounded-full"
              >
                الكل
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat.id}
                  variant={selectedCategory === cat.id ? "default" : "outline"}
                  onClick={() => setSelectedCategory(cat.id)}
                  className="whitespace-nowrap rounded-full"
                >
                  {cat.nameAr}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Products Grid */}
        {isLoading ? (
          <div className="text-center py-12 text-[#7A6A4F]">جاري تحميل المنتجات...</div>
        ) : filteredProducts && filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-2xl transition-all rounded-3xl border-0 shadow-lg bg-white p-0">
                <div className="relative">
                  <Link href={`/products/${product.slug}`}>
                    <div className="aspect-square relative rounded-t-3xl overflow-hidden bg-white">
                      {product.imageUrl && (
                        <img
                          src={product.imageUrl}
                          alt={product.nameAr}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </Link>
                  <button className="absolute top-3 left-3 md:top-4 md:left-4 w-12 h-12 md:w-14 md:h-14 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all active:scale-95 z-10">
                    <Heart className="h-6 w-6 md:h-7 md:w-7 text-[#B8956A]" />
                  </button>
                  {product.compareAtPrice && product.compareAtPrice > product.price && (
                    <Badge className="absolute top-3 right-3 md:top-4 md:right-4 bg-[#C17A6F] text-white rounded-full px-3 md:px-4 py-1 text-xs md:text-sm font-bold shadow-lg">
                      خصم {Math.round((1 - product.price / product.compareAtPrice) * 100)}%
                    </Badge>
                  )}
                </div>
                <CardContent className="p-3 md:p-4 space-y-2 md:space-y-3">
                  <Link href={`/products/${product.slug}`}>
                    <h3 className="font-bold text-sm md:text-base line-clamp-2 text-[#5D4E37] text-right leading-tight min-h-[2.5rem]">
                      {product.nameAr}
                    </h3>
                  </Link>
                  <div className="flex items-end justify-between gap-2">
                    <div className="flex flex-col items-start">
                      <span className="text-xl md:text-2xl font-bold text-[#7FB069]">
                        {formatPrice(product.price)}
                      </span>
                      {product.compareAtPrice && product.compareAtPrice > product.price && (
                        <span className="text-xs md:text-sm text-gray-400 line-through">
                          {formatPrice(product.compareAtPrice)}
                        </span>
                      )}
                    </div>
                    <button className="flex-shrink-0 w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-[#7FB069] to-[#6A9B5A] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all active:scale-95">
                      <ShoppingCart className="h-6 w-6 md:h-7 md:w-7 text-white" />
                    </button>
                    <div className="flex flex-col items-end">
                      <span className="text-lg font-bold text-[#7FB069]">
                        {formatPrice(product.price)}
                      </span>
                      {product.compareAtPrice && product.compareAtPrice > product.price && (
                        <span className="text-xs text-gray-400 line-through">
                          {formatPrice(product.compareAtPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  {product.stock === 0 && (
                    <Badge variant="secondary" className="mt-2 text-xs w-full justify-center">نفذت الكمية</Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            لا توجد منتجات في هذا التصنيف
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
