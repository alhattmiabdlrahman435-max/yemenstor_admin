import { drizzle } from "drizzle-orm/mysql2";
import { categories, products } from "./drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

const seedCategories = [
  {
    nameAr: "إلكترونيات",
    nameEn: "Electronics",
    slug: "electronics",
    description: "أحدث الأجهزة الإلكترونية والتقنية",
    imageUrl: "/products/2ATCTKD6N5j5.jpg",
    isActive: true,
  },
  {
    nameAr: "أزياء وإكسسوارات",
    nameEn: "Fashion & Accessories",
    slug: "fashion-accessories",
    description: "ملابس وإكسسوارات عصرية",
    imageUrl: "/products/36V00pksWBCi.jpg",
    isActive: true,
  },
  {
    nameAr: "ديكور منزلي",
    nameEn: "Home Decor",
    slug: "home-decor",
    description: "قطع ديكور فريدة لمنزلك",
    imageUrl: "/products/MGlJRhpoeJ3Q.jpg",
    isActive: true,
  },
];

const seedProducts = [
  // Electronics
  {
    categoryId: 1,
    nameAr: "مجموعة أدوات تقنية متنوعة",
    nameEn: "Tech Gadgets Collection",
    slug: "tech-gadgets-collection",
    descriptionAr: "مجموعة شاملة من الأدوات التقنية الحديثة والمبتكرة لتسهيل حياتك اليومية",
    descriptionEn: "Comprehensive collection of modern and innovative tech gadgets to simplify your daily life",
    price: 29900,
    compareAtPrice: 39900,
    imageUrl: "/products/2ATCTKD6N5j5.jpg",
    stock: 50,
    isActive: true,
    isFeatured: true,
  },
  {
    categoryId: 1,
    nameAr: "محطة شحن ذكية 3 في 1",
    nameEn: "3-in-1 Smart Charging Station",
    slug: "smart-charging-station",
    descriptionAr: "محطة شحن أنيقة تدعم الشحن اللاسلكي للهاتف والساعة والسماعات في آن واحد",
    descriptionEn: "Elegant charging station supporting wireless charging for phone, watch, and earbuds simultaneously",
    price: 14900,
    compareAtPrice: 19900,
    imageUrl: "/products/ZSZFHbTjSZAI.png",
    stock: 30,
    isActive: true,
    isFeatured: true,
  },
  {
    categoryId: 1,
    nameAr: "مجموعة أجهزة إلكترونية متكاملة",
    nameEn: "Complete Electronics Bundle",
    slug: "complete-electronics-bundle",
    descriptionAr: "باقة شاملة من الأجهزة الإلكترونية الأساسية لمكتبك أو منزلك",
    descriptionEn: "Complete bundle of essential electronics for your office or home",
    price: 89900,
    compareAtPrice: 119900,
    imageUrl: "/products/AnZVILfVEe8B.jpg",
    stock: 15,
    isActive: true,
    isFeatured: false,
  },
  
  // Fashion & Accessories
  {
    categoryId: 2,
    nameAr: "مجموعة إكسسوارات رجالية فاخرة",
    nameEn: "Luxury Men's Accessories Set",
    slug: "luxury-mens-accessories",
    descriptionAr: "طقم إكسسوارات رجالية أنيقة تشمل قبعة وحذاء وحزام وساعة",
    descriptionEn: "Elegant men's accessories set including hat, shoes, belt, and watch",
    price: 45900,
    compareAtPrice: 59900,
    imageUrl: "/products/36V00pksWBCi.jpg",
    stock: 25,
    isActive: true,
    isFeatured: true,
  },
  {
    categoryId: 2,
    nameAr: "مجموعة إكسسوارات نسائية عصرية",
    nameEn: "Trendy Women's Accessories",
    slug: "trendy-womens-accessories",
    descriptionAr: "تشكيلة متنوعة من الإكسسوارات النسائية العصرية والأنيقة",
    descriptionEn: "Diverse collection of trendy and elegant women's accessories",
    price: 34900,
    compareAtPrice: 44900,
    imageUrl: "/products/1I0kA81mT5nq.jpg",
    stock: 40,
    isActive: true,
    isFeatured: true,
  },
  {
    categoryId: 2,
    nameAr: "طقم مجوهرات وإكسسوارات فاخر",
    nameEn: "Premium Jewelry & Accessories Set",
    slug: "premium-jewelry-set",
    descriptionAr: "مجموعة راقية من المجوهرات والإكسسوارات بتصاميم عصرية",
    descriptionEn: "Premium collection of jewelry and accessories with modern designs",
    price: 52900,
    compareAtPrice: 69900,
    imageUrl: "/products/bFziGL2IHiQ1.jpg",
    stock: 20,
    isActive: true,
    isFeatured: false,
  },
  
  // Home Decor
  {
    categoryId: 3,
    nameAr: "طقم أثاث غرفة معيشة كلاسيكي",
    nameEn: "Classic Living Room Furniture Set",
    slug: "classic-living-room-set",
    descriptionAr: "طقم أثاث غرفة معيشة أنيق بتصميم كلاسيكي راقي",
    descriptionEn: "Elegant living room furniture set with sophisticated classic design",
    price: 199900,
    compareAtPrice: 249900,
    imageUrl: "/products/MGlJRhpoeJ3Q.jpg",
    stock: 8,
    isActive: true,
    isFeatured: true,
  },
  {
    categoryId: 3,
    nameAr: "مجموعة ديكورات منزلية ملونة",
    nameEn: "Colorful Home Decor Collection",
    slug: "colorful-home-decor",
    descriptionAr: "تشكيلة متنوعة من قطع الديكور المنزلي بألوان زاهية ومبهجة",
    descriptionEn: "Diverse collection of home decor pieces in vibrant and cheerful colors",
    price: 67900,
    compareAtPrice: 84900,
    imageUrl: "/products/9l4wIzn8u83x.jpg",
    stock: 12,
    isActive: true,
    isFeatured: true,
  },
];

async function seed() {
  try {
    console.log("Seeding categories...");
    for (const category of seedCategories) {
      await db.insert(categories).values(category);
    }
    console.log("Categories seeded successfully!");

    console.log("Seeding products...");
    for (const product of seedProducts) {
      await db.insert(products).values(product);
    }
    console.log("Products seeded successfully!");
    
    console.log("Database seeding completed!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
