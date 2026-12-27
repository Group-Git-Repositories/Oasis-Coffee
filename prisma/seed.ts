import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Oasis Coffee database...");

  // 1. Seed single initial Admin account if none exists
  const existingAdminCount = await prisma.admin.count();
  if (existingAdminCount === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || "ChangeMeOasis2026!";
    const passwordHash = await bcrypt.hash(initialPassword, 12);

    await prisma.admin.create({
      data: {
        username,
        passwordHash,
      },
    });
    console.log(`Created initial admin user: "${username}"`);
  }

  // 2. Seed Website Settings (id = 1)
  await prisma.websiteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      shopName: "Oasis Coffee",
      address: "Addis Ababa, lebu medhanialem",
      googleMapsUrl:
        "https://www.google.com/maps/place/Oasis+coffee/@8.9524602,38.7139582,185m/data=!3m1!1e3!4m15!1m8!3m7!1s0x164b81409a846de7:0x4bafec915484fb52!2sJemo+Medeanealem+Church,+Addis+Ababa!3b1!8m2!3d8.9529624!4d38.7163612!16s%2Fg%2F11c3p2k5_j!3m5!1s0x164b811357f41011:0xaf1eee26add84836!8m2!3d8.9526838!4d38.7138976!16s%2Fg%2F11mm52mttl?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D",
      logoUrl: "/images/oasis-logo.svg",
      defaultTheme: "light",
    },
  });

  // 3. Seed Homepage Content (id = 1)
  await prisma.homepageContent.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      heroHeadline: "But First ... Coffee",
      heroSubtext:
        "A quiet ritual in every cup — rich coffee, spiced teas, and refreshing cold drinks.",
      heroImageUrl: "/images/seed/hero-interior-murals.jpg",
      aboutTitle: "Oasis Coffee",
      aboutText:
        "Tucked in Lebu Medhanialem, Addis Ababa — just steps from Jemo Medhanialem — Oasis Coffee is a warm neighborhood café built for students, creators, and coffee lovers. We blend cozy Ethiopian hospitality with freshly pulled espresso, spiced teas, and refreshing cold drinks. Whether you are starting an early morning study sprint or catching up with friends, there is always a seat waiting for you.",
      aboutImageUrl: "/images/seed/oasis-sign.jpg",
    },
  });

  // 4. Seed Categories & exact Menu Items from the Oasis Coffee menu image
  const categoryCount = await prisma.category.count();
  if (categoryCount === 0) {
    const hot = await prisma.category.create({
      data: {
        name: "Hot",
        description: "Freshly brewed teas, traditional coffee, and espresso classics.",
        sortOrder: 1,
      },
    });

    const cold = await prisma.category.create({
      data: {
        name: "Cold",
        description: "Chilled espresso creations, craft brews, and refreshing mojitos.",
        sortOrder: 2,
      },
    });

    const additional = await prisma.category.create({
      data: {
        name: "Additional Drinks",
        description: "Bottled water and chilled soft drinks.",
        sortOrder: 3,
      },
    });

    const hotProducts = [
      {
        name: "Tea",
        price: 50,
        description: null,
        imageUrl: "/images/menu/tea.webp",
        sortOrder: 1,
      },
      {
        name: "Lemon Tea",
        price: 70,
        description: null,
        imageUrl: "/images/menu/lemon-tea.webp",
        sortOrder: 2,
      },
      {
        name: "Coffee",
        price: 70,
        description: "Freshly roasted and brewed house coffee.",
        imageUrl: "/images/menu/coffee.webp",
        sortOrder: 3,
      },
      {
        name: "Ginger Tea",
        price: 100,
        description: null,
        imageUrl: "/images/menu/ginger-tea.webp",
        sortOrder: 4,
      },
      {
        name: "Spris",
        price: 100,
        description: "Classic Ethiopian layered blend of rich coffee and spiced tea.",
        imageUrl: "/images/menu/spris.webp",
        sortOrder: 5,
      },
      {
        name: "Espresso",
        price: 100,
        description: null,
        imageUrl: "/images/menu/espresso.webp",
        sortOrder: 6,
      },
      {
        name: "Americano",
        price: 100,
        description: null,
        imageUrl: "/images/menu/americano.webp",
        sortOrder: 7,
      },
      {
        name: "Milk",
        price: 100,
        description: null,
        imageUrl: "/images/menu/milk.webp",
        sortOrder: 8,
      },
      {
        name: "Machiato",
        price: 150,
        description: "Velvety espresso topped with steamed milk foam.",
        imageUrl: "/images/menu/machiato.webp",
        sortOrder: 9,
      },
      {
        name: "Peanut Tea",
        price: 150,
        description: "Warm, nutty specialty tea with roasted peanut richness.",
        imageUrl: "/images/menu/peanut-tea.webp",
        sortOrder: 10,
      },
      {
        name: "Latte",
        price: 200,
        description: null,
        imageUrl: "/images/menu/latte.webp",
        sortOrder: 11,
      },
    ];

    const coldProducts = [
      {
        name: "Iced Tea",
        price: 100,
        description: null,
        imageUrl: "/images/menu/iced-tea.webp",
        sortOrder: 1,
      },
      {
        name: "Iced Coffee",
        price: 150,
        description: null,
        imageUrl: "/images/menu/iced-coffee.webp",
        sortOrder: 2,
      },
      {
        name: "Shakarato",
        price: 150,
        description: "Chilled espresso shaken briskly with ice for a smooth crema.",
        imageUrl: "/images/menu/shakarato.webp",
        sortOrder: 3,
      },
      {
        name: "Coffee Draft",
        price: 150,
        description: "Smooth cold coffee served crisp with a creamy cascade.",
        imageUrl: "/images/menu/coffee-draft.webp",
        sortOrder: 4,
      },
      {
        name: "Hibiscus",
        price: 150,
        description: "Vibrant, tangy chilled hibiscus flower infusion.",
        imageUrl: "/images/menu/hibiscus.webp",
        sortOrder: 5,
      },
      {
        name: "Classic Mojito",
        price: 150,
        description: null,
        imageUrl: "/images/menu/classic-mojito.webp",
        sortOrder: 6,
      },
      {
        name: "Strawberry Mojito",
        price: 200,
        description: null,
        imageUrl: "/images/menu/strawberry-mojito.webp",
        sortOrder: 7,
      },
      {
        name: "Iced Latte",
        price: 200,
        description: null,
        imageUrl: "/images/menu/iced-latte.webp",
        sortOrder: 8,
      },
      {
        name: "Iced Mocha Latte",
        price: 250,
        description: "Chilled espresso, rich chocolate, and cold milk over ice.",
        imageUrl: "/images/menu/iced-mocha-latte.webp",
        sortOrder: 9,
      },
    ];

    const additionalProducts = [
      {
        name: "Water ½ Litre",
        price: 50,
        description: null,
        imageUrl: "/images/menu/bottled-water.webp",
        sortOrder: 1,
      },
      {
        name: "Water 1 Litre",
        price: 60,
        description: null,
        imageUrl: "/images/menu/bottled-water.webp",
        sortOrder: 2,
      },
      {
        name: "Water 2 Litre",
        price: 70,
        description: null,
        imageUrl: "/images/menu/bottled-water.webp",
        sortOrder: 3,
      },
      {
        name: "Soft Drink",
        price: 70,
        description: null,
        imageUrl: "/images/menu/soft-drink.webp",
        sortOrder: 4,
      },
    ];

    await prisma.product.createMany({
      data: [
        ...hotProducts.map((p) => ({ ...p, categoryId: hot.id, isAvailable: true })),
        ...coldProducts.map((p) => ({ ...p, categoryId: cold.id, isAvailable: true })),
        ...additionalProducts.map((p) => ({ ...p, categoryId: additional.id, isAvailable: true })),
      ],
    });
    console.log("Seeded 3 categories and 24 menu items.");
  }

  // 5. Seed Gallery Images from uploaded reference photos
  const galleryCount = await prisma.galleryImage.count();
  if (galleryCount === 0) {
    await prisma.galleryImage.createMany({
      data: [
        {
          title: "Oasis Coffee Illuminated Sign",
          caption: "Our signature forest green wall and glowing Oasis Coffee emblem.",
          imageUrl: "/images/seed/oasis-sign.jpg",
          sortOrder: 1,
        },
        {
          title: "The Espresso Bar",
          caption: "Freshly pulled espresso and warm hospitality at the counter.",
          imageUrl: "/images/seed/counter-oasis.jpg",
          sortOrder: 2,
        },
        {
          title: "Hand-Painted Coffee Mural",
          caption: "Custom wall art celebrating espresso, iced coffee, and fresh bakes.",
          imageUrl: "/images/seed/mural-portafilter.jpg",
          sortOrder: 3,
        },
        {
          title: "But First... Coffee",
          caption: "Our signature hand-painted motto welcoming every morning.",
          imageUrl: "/images/seed/but-first-coffee-mural.jpg",
          sortOrder: 4,
        },
        {
          title: "Outdoor Patio Seating",
          caption: "Sunlit courtyard seating on the green turf right outside our entrance.",
          imageUrl: "/images/seed/patio-oasis.jpg",
          sortOrder: 5,
        },
        {
          title: "The Oasis Storefront",
          caption: "Spot our hanging Oasis Coffee sign welcoming you from the street.",
          imageUrl: "/images/seed/storefront-oasis.jpg",
          sortOrder: 6,
        },
      ],
    });
    console.log("Seeded 6 gallery images.");
  }

  console.log("Seeding complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
