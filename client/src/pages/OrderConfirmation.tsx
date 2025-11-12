import { Link, useParams } from "wouter";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Home, Package } from "lucide-react";

export default function OrderConfirmation() {
  const { orderNumber } = useParams<{ orderNumber: string }>();

  return (
    <div className="min-h-screen pb-24 bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 pb-6 text-center space-y-6">
          <div className="flex justify-center">
            <CheckCircle className="h-16 w-16 text-primary" />
                <BottomNav />
    </div>
          
          <div>
            <h1 className="text-2xl font-bold mb-2">تم إنشاء طلبك بنجاح!</h1>
            <p className="text-muted-foreground">
              رقم الطلب: <span className="font-semibold">{orderNumber}</span>
            </p>
                <BottomNav />
    </div>

          <p className="text-sm text-muted-foreground">
            شكراً لك على طلبك. سنقوم بمعالجته في أقرب وقت ممكن وسنرسل لك تحديثات عن حالة الشحن.
          </p>

          <div className="flex flex-col gap-3 pt-4">
            <Link href="/my-orders">
              <Button className="w-full" size="lg">
                <Package className="ml-2 h-5 w-5" />
                عرض طلباتي
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" className="w-full" size="lg">
                <Home className="ml-2 h-5 w-5" />
                العودة للرئيسية
              </Button>
            </Link>
                <BottomNav />
    </div>
        </CardContent>
      </Card>
          <BottomNav />
    </div>
  );
}
