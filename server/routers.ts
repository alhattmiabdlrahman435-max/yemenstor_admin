import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Public routes
  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getActiveCategories();
    }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const categories = await db.getActiveCategories();
        return categories.find(c => c.slug === input.slug);
      }),
  }),

  products: router({
    list: publicProcedure.query(async () => {
      return await db.getActiveProducts();
    }),
    featured: publicProcedure.query(async () => {
      return await db.getFeaturedProducts(8);
    }),
    byCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductsByCategory(input.categoryId);
      }),
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductById(input.id);
      }),
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getProductBySlug(input.slug);
      }),
  }),

  // Cart routes (protected)
  cart: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const items = await db.getCartByUserId(ctx.user.id);
      const itemsWithProducts = await Promise.all(
        items.map(async (item) => {
          const product = await db.getProductById(item.productId);
          return { ...item, product };
        })
      );
      return itemsWithProducts;
    }),
    add: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().min(1).default(1),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.addToCart({
          userId: ctx.user.id,
          productId: input.productId,
          quantity: input.quantity,
        });
        return { success: true };
      }),
    updateQuantity: protectedProcedure
      .input(z.object({
        id: z.number(),
        quantity: z.number().min(1),
      }))
      .mutation(async ({ input }) => {
        await db.updateCartItemQuantity(input.id, input.quantity);
        return { success: true };
      }),
    remove: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.removeFromCart(input.id);
        return { success: true };
      }),
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      await db.clearCart(ctx.user.id);
      return { success: true };
    }),
  }),

  // Orders routes
  orders: router({
    create: protectedProcedure
      .input(z.object({
        customerName: z.string(),
        customerEmail: z.string().email().optional(),
        customerPhone: z.string(),
        shippingAddress: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Get cart items
        const cartItems = await db.getCartByUserId(ctx.user.id);
        if (cartItems.length === 0) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'Cart is empty' });
        }

        // Calculate total
        let totalAmount = 0;
        const orderItemsData = [];
        
        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (!product) continue;
          
          totalAmount += product.price * item.quantity;
          orderItemsData.push({
            productId: product.id,
            productNameAr: product.nameAr,
            productNameEn: product.nameEn,
            productImageUrl: product.imageUrl,
            quantity: item.quantity,
            priceAtPurchase: product.price,
          });
        }

        // Generate order number
        const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Create order
        const orderResult = await db.createOrder({
          userId: ctx.user.id,
          orderNumber,
          totalAmount,
          customerName: input.customerName,
          customerEmail: input.customerEmail || null,
          customerPhone: input.customerPhone,
          shippingAddress: input.shippingAddress,
          notes: input.notes || null,
          status: 'pending',
        });

        const orderId = Number(orderResult[0].insertId);

        // Create order items
        for (const itemData of orderItemsData) {
          await db.createOrderItem({
            orderId,
            ...itemData,
          });
        }

        // Clear cart
        await db.clearCart(ctx.user.id);

        return { success: true, orderId, orderNumber };
      }),
    myOrders: protectedProcedure.query(async ({ ctx }) => {
      return await db.getOrdersByUserId(ctx.user.id);
    }),
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.id);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }
        // Check if user owns this order or is admin
        if (order.userId !== ctx.user.id && ctx.user.role !== 'admin') {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Access denied' });
        }
        const items = await db.getOrderItems(input.id);
        return { ...order, items };
      }),
  }),

  // Admin routes
  admin: router({
    stats: adminProcedure.query(async () => {
      return await db.getDashboardStats();
    }),
    
    categories: router({
      list: adminProcedure.query(async () => {
        return await db.getAllCategories();
      }),
      create: adminProcedure
        .input(z.object({
          nameAr: z.string(),
          nameEn: z.string(),
          slug: z.string(),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
          isActive: z.boolean().default(true),
        }))
        .mutation(async ({ input }) => {
          await db.createCategory(input);
          return { success: true };
        }),
      update: adminProcedure
        .input(z.object({
          id: z.number(),
          nameAr: z.string().optional(),
          nameEn: z.string().optional(),
          slug: z.string().optional(),
          description: z.string().optional(),
          imageUrl: z.string().optional(),
          isActive: z.boolean().optional(),
        }))
        .mutation(async ({ input }) => {
          const { id, ...data } = input;
          await db.updateCategory(id, data);
          return { success: true };
        }),
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteCategory(input.id);
          return { success: true };
        }),
    }),

    products: router({
      list: adminProcedure.query(async () => {
        return await db.getAllProducts();
      }),
      create: adminProcedure
        .input(z.object({
          categoryId: z.number(),
          nameAr: z.string(),
          nameEn: z.string(),
          slug: z.string(),
          descriptionAr: z.string().optional(),
          descriptionEn: z.string().optional(),
          price: z.number(),
          compareAtPrice: z.number().optional(),
          imageUrl: z.string().optional(),
          imageUrls: z.string().optional(),
          stock: z.number().default(0),
          isActive: z.boolean().default(true),
          isFeatured: z.boolean().default(false),
        }))
        .mutation(async ({ input }) => {
          await db.createProduct(input);
          return { success: true };
        }),
      update: adminProcedure
        .input(z.object({
          id: z.number(),
          categoryId: z.number().optional(),
          nameAr: z.string().optional(),
          nameEn: z.string().optional(),
          slug: z.string().optional(),
          descriptionAr: z.string().optional(),
          descriptionEn: z.string().optional(),
          price: z.number().optional(),
          compareAtPrice: z.number().optional(),
          imageUrl: z.string().optional(),
          imageUrls: z.string().optional(),
          stock: z.number().optional(),
          isActive: z.boolean().optional(),
          isFeatured: z.boolean().optional(),
        }))
        .mutation(async ({ input }) => {
          const { id, ...data } = input;
          await db.updateProduct(id, data);
          return { success: true };
        }),
      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await db.deleteProduct(input.id);
          return { success: true };
        }),
    }),

    orders: router({
      list: adminProcedure.query(async () => {
        return await db.getAllOrders();
      }),
      updateStatus: adminProcedure
        .input(z.object({
          id: z.number(),
          status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
        }))
        .mutation(async ({ input }) => {
          await db.updateOrderStatus(input.id, input.status);
          return { success: true };
        }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
