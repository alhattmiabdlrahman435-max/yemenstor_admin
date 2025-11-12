import { useAuth } from "@/_core/hooks/useAuth";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Redirect } from "wouter";
import { toast } from "sonner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminOrders() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();
  const { data: orders, isLoading } = trpc.admin.orders.list.useQuery();
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const { data: orderDetails } = trpc.orders.getById.useQuery(
    { id: selectedOrder?.id || 0 },
    { enabled: !!selectedOrder }
  );

  const updateStatus = trpc.admin.orders.updateStatus.useMutation({
    onSuccess: () => {
      utils.admin.orders.list.invalidate();
      toast.success("تم تحديث حالة الطلب");
    },
    onError: (error) => {
      toast.error("حدث خطأ: " + error.message);
    },
  });

  const formatPrice = (cents: number) => {
    return `${(cents / 100).toFixed(2)} ر.س`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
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

  if (loading) return <div>جاري التحميل...</div>;
  if (!user || user.role !== 'admin') return <Redirect to="/" />;

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">الطلبات</h1>
          <p className="text-muted-foreground mt-2">إدارة طلبات العملاء</p>
        </div>

        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center">جاري التحميل...</div>
            ) : orders && orders.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الطلب</TableHead>
                    <TableHead>اسم العميل</TableHead>
                    <TableHead>المبلغ</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium">{order.orderNumber}</TableCell>
                      <TableCell>{order.customerName}</TableCell>
                      <TableCell>{formatPrice(order.totalAmount)}</TableCell>
                      <TableCell>{formatDate(order.createdAt)}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(order.status)}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-left">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsDetailsOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 ml-2" />
                            عرض
                          </Button>
                        <Select
                          value={order.status}
                          onValueChange={(value) => {
                            updateStatus.mutate({
                              id: order.id,
                              status: value as any,
                            });
                          }}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">قيد الانتظار</SelectItem>
                            <SelectItem value="confirmed">مؤكد</SelectItem>
                            <SelectItem value="processing">قيد المعالجة</SelectItem>
                            <SelectItem value="shipped">تم الشحن</SelectItem>
                            <SelectItem value="delivered">تم التوصيل</SelectItem>
                            <SelectItem value="cancelled">ملغي</SelectItem>
                          </SelectContent>
                        </Select>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                لا توجد طلبات
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Order Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>تفاصيل الطلب</DialogTitle>
            <DialogDescription>
              {selectedOrder?.orderNumber}
            </DialogDescription>
          </DialogHeader>
          {orderDetails && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">معلومات العميل</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-muted-foreground">الاسم:</span> {orderDetails.customerName}</p>
                    <p><span className="text-muted-foreground">الهاتف:</span> {orderDetails.customerPhone}</p>
                    {orderDetails.customerEmail && (
                      <p><span className="text-muted-foreground">البريد:</span> {orderDetails.customerEmail}</p>
                    )}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">معلومات الطلب</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-muted-foreground">التاريخ:</span> {formatDate(orderDetails.createdAt)}</p>
                    <p><span className="text-muted-foreground">الحالة:</span> <Badge variant={getStatusVariant(orderDetails.status)}>{getStatusLabel(orderDetails.status)}</Badge></p>
                    <p><span className="text-muted-foreground">المبلغ الإجمالي:</span> {formatPrice(orderDetails.totalAmount)}</p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">عنوان الشحن</h3>
                <p className="text-sm">{orderDetails.shippingAddress}</p>
              </div>

              {orderDetails.notes && (
                <div>
                  <h3 className="font-semibold mb-2">ملاحظات</h3>
                  <p className="text-sm">{orderDetails.notes}</p>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-3">المنتجات</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>المنتج</TableHead>
                      <TableHead>الكمية</TableHead>
                      <TableHead>السعر</TableHead>
                      <TableHead>المجموع</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderDetails.items?.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {item.productImageUrl && (
                              <img
                                src={item.productImageUrl}
                                alt={item.productNameAr}
                                className="w-12 h-12 object-cover rounded"
                              />
                            )}
                            <div>
                              <div className="font-medium">{item.productNameAr}</div>
                              <div className="text-sm text-muted-foreground">{item.productNameEn}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{formatPrice(item.priceAtPurchase)}</TableCell>
                        <TableCell className="font-medium">
                          {formatPrice(item.priceAtPurchase * item.quantity)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
