import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ShoppingCart, Search, Heart, Package, Coffee, Leaf, ShoppingBag } from "lucide-react";
import { APP_TITLE, APP_LOGO, getLoginUrl } from "@/const";
import { Link } from "wouter";
import BottomNav from "@/components/BottomNav";
import { useEffect, useState, useCallback } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { toast } from "sonner";

interface PromoAd {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  imageUrl?: string;
}

export default function Home() {
  const { user, loading } = useAuth();
  const { data: featuredProducts, isLoading } = trpc.products.featured.useQuery();
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: cartItems } = trpc.cart.get.useQuery(undefined, { enabled: !!user });
  const utils = trpc.useUtils();
  const addToCartMutation = trpc.cart.add.useMutation({
    onSuccess: () => {
      toast.success("تمت الإضافة إلى السلة");
      utils.cart.get.invalidate();
    },
    onError: () => {
      toast.error("حدث خطأ أثناء الإضافة للسلة");
    },
  });

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, direction: 'rtl' });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const promoAds: PromoAd[] = [
    {
      id: 'a',
      title: 'قهوة يمنية طازجة',
      subtitle: 'توصيل مجاني',
      price: '150 ريال',
    },
    {
      id: 'b',
      title: 'أفضل العسل اليمني',
      subtitle: 'خصم حتى 30%',
      price: '200 ريال',
    },
    {
      id: 'c',
      title: 'قهوة',
      subtitle: 'تصل الى 50%',
      price: '100 ريال',
    },
  ];

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    
    // Auto-scroll every 4 seconds
    const autoScroll = setInterval(() => {
      if (emblaApi) {
        emblaApi.scrollNext();
      }
    }, 4000);

    return () => {
      clearInterval(autoScroll);
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(0)} ريال`;
  };

  const handleAddToCart = async (productId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      window.location.href = getLoginUrl();
      return;
    }

    try {
      await addToCartMutation.mutateAsync({
        productId,
        quantity: 1,
      });
    } catch (error) {
      console.error('Failed to add to cart:', error);
    }
  };

  const cartItemsCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F5F0E8] to-white pb-24">
      {/* Enhanced Header - Mobile Optimized */}
      <header className={`sticky top-0 z-20 transition-all duration-300 ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-lg' 
          : 'bg-gradient-to-b from-white to-white/80'
      }`}>
        <div className="container py-3 md:py-4">
          <div className="flex items-center gap-3 md:gap-4">
            {/* Logo */}
            <Link href="/">
              <div className="flex-shrink-0 group cursor-pointer">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#7FB069] to-[#6A9B5A] rounded-2xl blur-sm opacity-0 group-hover:opacity-30 transition-opacity"></div>
                  <img 
                    src={APP_LOGO} 
                    alt="Logo" 
                    className="relative w-12 h-12 md:w-14 md:h-14 object-contain transform group-hover:scale-105 transition-transform" 
                  />
                </div>
              </div>
            </Link>

            {/* Search Bar */}
            <div className="flex-1 relative min-w-0">
              <div className="relative group">
                <Search className="absolute right-3 md:right-4 top-1/2 -translate-y-1/2 h-4 w-4 md:h-5 md:w-5 text-[#7A6A4F] group-focus-within:text-[#7FB069] transition-colors z-10" />
                <input
                  type="text"
                  placeholder="ابحث عن المنتجات..."
                  className="w-full pr-10 md:pr-12 pl-4 py-2.5 md:py-3 text-sm md:text-base border-2 border-[#E8DCC8] rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#7FB069] focus:border-transparent bg-gradient-to-l from-[#FDFBF7] to-white shadow-sm hover:shadow-md transition-all"
                />
              </div>
            </div>

            {/* Cart Button */}
            <Link href="/cart">
              <div className="relative group">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="relative h-11 w-11 md:h-12 md:w-12 rounded-2xl bg-gradient-to-br from-[#F5E6D3] to-[#EDD9C0] hover:from-[#EDD9C0] hover:to-[#E8DCC8] shadow-md hover:shadow-lg transition-all p-0 border-0"
                >
                  <ShoppingBag className="h-5 w-5 md:h-6 md:w-6 text-[#5D4E37]" />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-1 -left-1 bg-gradient-to-br from-[#C17A6F] to-[#A86A60] text-white text-[10px] md:text-xs font-bold rounded-full h-5 w-5 md:h-6 md:w-6 flex items-center justify-center shadow-lg animate-in zoom-in-50">
                      {cartItemsCount}
                    </span>
                  )}
                </Button>
              </div>
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-3 md:py-4 space-y-4 md:space-y-6">
        {/* Promo Carousel - Mobile Optimized */}
        <div className="overflow-hidden rounded-2xl md:rounded-3xl shadow-lg" ref={emblaRef}>
          <div className="flex" style={{ direction: 'rtl' }}>
            {promoAds.map((ad) => (
              <div key={ad.id} className="flex-[0_0_100%] min-w-0 px-1 md:px-2">
                <div className="relative aspect-[16/9] rounded-2xl md:rounded-3xl overflow-hidden bg-gradient-to-br from-[#F5E6D3] via-[#EDD9C0] to-[#E8DCC8] shadow-lg">
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 md:p-6 text-center">
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-[#5D4E37] mb-1 md:mb-2">
                      {ad.title}
                    </h2>
                    <p className="text-sm md:text-base lg:text-lg text-[#7A6A4F] mb-1 md:mb-2">
                      {ad.subtitle}
                    </p>
                    <p className="text-lg md:text-xl lg:text-2xl font-bold text-[#7FB069]">
                      {ad.price}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Indicators */}
        <div className="flex justify-center gap-1.5 md:gap-2">
          {promoAds.map((_, index) => (
            <button
              key={index}
              className={`h-1.5 md:h-2 rounded-full transition-all ${
                index === selectedIndex
                  ? 'w-6 md:w-8 bg-[#7FB069]'
                  : 'w-1.5 md:w-2 bg-[#D4C4A8]'
              }`}
              onClick={() => emblaApi?.scrollTo(index)}
            />
          ))}
        </div>

        {/* Categories Section - Mobile Optimized */}
        <section>
          <h3 className="text-lg md:text-xl font-bold mb-3 md:mb-4 text-right text-[#5D4E37]">فئات</h3>
          <div className="flex gap-3 md:gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {categories && categories.map((category) => (
              <Link key={category.id} href={`/products?category=${category.id}`}>
                <div className="flex flex-col items-center min-w-[70px] md:min-w-[80px]">
                  <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-gradient-to-br from-[#E8DCC8] to-[#D4C4A8] flex items-center justify-center shadow-md mb-1.5 md:mb-2 hover:shadow-lg transition-shadow active:scale-95">
                    {category.nameAr.includes('قهوة') ? (
                      <Coffee className="h-7 w-7 md:h-8 md:w-8 text-[#5D4E37]" />
                    ) : category.nameAr.includes('عسل') ? (
                      <Package className="h-7 w-7 md:h-8 md:w-8 text-[#5D4E37]" />
                    ) : (
                      <Leaf className="h-7 w-7 md:h-8 md:w-8 text-[#5D4E37]" />
                    )}
                  </div>
                  <span className="text-xs md:text-sm text-center text-[#5D4E37] line-clamp-2">
                    {category.nameAr}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Products Section - Mobile Optimized */}
        <section>
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <h3 className="text-lg md:text-xl font-bold text-[#5D4E37]">المنتجات الأكثر مبيعًا</h3>
          </div>

          {isLoading ? (
            <div className="text-center py-12 text-[#7A6A4F] text-sm md:text-base">جاري تحميل المنتجات...</div>
          ) : featuredProducts && featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5 md:gap-3">
              {featuredProducts.map((product) => (
                <Card key={product.id} className="overflow-hidden hover:shadow-2xl transition-all rounded-3xl border-0 shadow-lg bg-white active:scale-98 p-0">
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
                      <button 
                        onClick={(e) => handleAddToCart(product.id, e)}
                        disabled={addToCartMutation.isPending || product.stock === 0}
                        className="flex-shrink-0 w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br from-[#7FB069] to-[#6A9B5A] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                      >
                        <ShoppingCart className="h-6 w-6 md:h-7 md:w-7 text-white" />
                      </button>
                    </div>
                    {product.stock === 0 && (
                      <Badge variant="secondary" className="text-xs w-full justify-center py-1">نفذت الكمية</Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500 text-sm md:text-base">
              لا توجد منتجات مميزة حالياً
            </div>
          )}
        </section>
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
}
