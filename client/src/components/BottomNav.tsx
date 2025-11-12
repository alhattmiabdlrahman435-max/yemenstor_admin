import { useAuth } from "@/_core/hooks/useAuth";
import { Link, useLocation } from "wouter";
import { Package, ShoppingCart, Home as HomeIcon, Heart, User } from "lucide-react";

export default function BottomNav() {
  const { user } = useAuth();
  const [location] = useLocation();

  const isActive = (path: string) => location === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E8DCC8] shadow-lg z-20">
      <div className="container py-1.5 md:py-2">
        <div className="flex items-center justify-around">
          <Link href="/my-orders">
            <button className="flex flex-col items-center gap-0.5 md:gap-1 px-2 md:px-3 py-1.5 md:py-2 min-w-[60px] md:min-w-[70px]">
              <Package className={`h-5 w-5 md:h-6 md:w-6 ${isActive('/my-orders') ? 'text-[#5D4E37]' : 'text-[#7A6A4F]'}`} />
              <span className={`text-[10px] md:text-xs ${isActive('/my-orders') ? 'text-[#5D4E37] font-semibold' : 'text-[#7A6A4F]'}`}>الحساب</span>
            </button>
          </Link>
          <Link href="/cart">
            <button className="flex flex-col items-center gap-0.5 md:gap-1 px-2 md:px-3 py-1.5 md:py-2 min-w-[60px] md:min-w-[70px]">
              <ShoppingCart className={`h-5 w-5 md:h-6 md:w-6 ${isActive('/cart') ? 'text-[#5D4E37]' : 'text-[#7A6A4F]'}`} />
              <span className={`text-[10px] md:text-xs ${isActive('/cart') ? 'text-[#5D4E37] font-semibold' : 'text-[#7A6A4F]'}`}>السلة</span>
            </button>
          </Link>
          <Link href="/">
            <button className="flex flex-col items-center gap-0.5 md:gap-1 px-3 md:px-4 py-1.5 md:py-2 -mt-4 md:mt-6">
              <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-lg ${
                isActive('/') 
                  ? 'bg-gradient-to-br from-[#7FB069] to-[#6A9B5A]' 
                  : 'bg-gradient-to-br from-[#E8DCC8] to-[#D4C4A8]'
              }`}>
                <HomeIcon className={`h-6 w-6 md:h-7 md:w-7 ${isActive('/') ? 'text-white' : 'text-[#5D4E37]'}`} />
              </div>
              <span className={`text-[10px] md:text-xs ${isActive('/') ? 'text-[#7FB069] font-semibold' : 'text-[#5D4E37] font-semibold'}`}>
                الرئيسية
              </span>
            </button>
          </Link>
          <Link href="/products">
            <button className="flex flex-col items-center gap-0.5 md:gap-1 px-2 md:px-3 py-1.5 md:py-2 min-w-[60px] md:min-w-[70px]">
              <Heart className={`h-5 w-5 md:h-6 md:w-6 ${isActive('/products') ? 'text-[#5D4E37]' : 'text-[#7A6A4F]'}`} />
              <span className={`text-[10px] md:text-xs ${isActive('/products') ? 'text-[#5D4E37] font-semibold' : 'text-[#7A6A4F]'}`}>المنتجات</span>
            </button>
          </Link>
          <Link href="/my-orders">
            <button className="flex flex-col items-center gap-0.5 md:gap-1 px-2 md:px-3 py-1.5 md:py-2 min-w-[60px] md:min-w-[70px]">
              <User className={`h-5 w-5 md:h-6 md:w-6 ${isActive('/my-orders') ? 'text-[#5D4E37]' : 'text-[#7A6A4F]'}`} />
              <span className={`text-[10px] md:text-xs ${isActive('/my-orders') ? 'text-[#5D4E37] font-semibold' : 'text-[#7A6A4F]'}`}>حسابي</span>
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
