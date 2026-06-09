import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding fake data...');

  // Categories
  const sarees = await prisma.category.create({
    data: {
      name: 'Sarees',
      slug: 'sarees',
      description: 'Handwoven traditional and modern sarees.',
    }
  });

  const jewellery = await prisma.category.create({
    data: {
      name: 'Jewellery',
      slug: 'jewellery',
      description: 'Premium gold plated and artificial jewellery.',
    }
  });

  const necklaces = await prisma.category.create({
    data: {
      name: 'Necklaces',
      slug: 'necklaces',
      description: 'Exquisite necklaces and bridal sets.',
    }
  });

  // Products
  const sampleProducts = [
    {
      name: 'Kanjivaram Silk Saree',
      slug: 'kanjivaram-silk-saree',
      description: 'Authentic pure silk kanjivaram with gold zari work. Perfect for weddings.',
      price: 15000,
      comparePrice: 18000,
      fabric: 'Pure Silk',
      categoryId: sarees.id,
      stock: 5,
      images: [
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&q=80',
        'https://images.unsplash.com/photo-1596457317374-2cf995777dfb?w=800&q=80'
      ]
    },
    {
      name: 'Banarasi Silk Saree',
      slug: 'banarasi-silk-saree',
      description: 'Classic Banarasi saree with intricate butti work.',
      price: 12000,
      categoryId: sarees.id,
      fabric: 'Banarasi Silk',
      stock: 8,
      images: [
        'https://images.unsplash.com/photo-1583391733958-69022646c21e?w=800&q=80'
      ]
    },
    {
      name: 'Kundan Bridal Set',
      slug: 'kundan-bridal-set',
      description: 'Heavy Kundan bridal necklace set with earrings and maang tikka.',
      price: 8500,
      comparePrice: 10000,
      categoryId: necklaces.id,
      fabric: 'Kundan',
      stock: 3,
      images: [
        'https://images.unsplash.com/photo-1599643477874-5c866f4b1634?w=800&q=80'
      ]
    },
    {
      name: 'Temple Jewellery Choker',
      slug: 'temple-jewellery-choker',
      description: 'Antique finish traditional temple jewellery choker.',
      price: 4500,
      categoryId: necklaces.id,
      fabric: 'Gold Plated Brass',
      stock: 12,
      images: [
        'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800&q=80'
      ]
    }
  ];

  for (const p of sampleProducts) {
    await prisma.product.create({
      data: p
    });
  }

  // Users
  await prisma.user.create({
    data: {
      email: 'admin@neeluvorafashion.com',
      name: 'Admin User',
      password: 'hashedpasswordmock',
      role: 'ADMIN',
    }
  });

  // Coupons
  await prisma.coupon.createMany({
    data: [
      { code: 'WELCOME10', discountValue: 10, discountType: 'PERCENTAGE', minOrderValue: 0 },
      { code: 'DIWALI2026', discountValue: 15, discountType: 'PERCENTAGE', minOrderValue: 2000 },
      { code: 'FREESHIP', discountValue: 0, discountType: 'FIXED_AMOUNT', minOrderValue: 500 }
    ]
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
