const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const category = await prisma.categories.upsert({
        where: { category_name: 'Electronics' },
        update: {},
        create: { category_name: 'Electronics' },
    });

    const brand = await prisma.brands.upsert({
        where: { brand_name: 'Generic Brand' },
        update: {},
        create: { brand_name: 'Generic Brand' },
    });

    await prisma.customers.upsert({
        where: { email: 'test@example.com' },
        update: {},
        create: {
            first_name: 'Test',
            last_name: 'Customer',
            email: 'test@example.com',
        },
    });

    const existingProduct = await prisma.products.findFirst({
        where: { name: 'Test Laptop' },
    });

    if (!existingProduct) {
        await prisma.products.create({
            data: {
                name: 'Test Laptop',
                price: 25000.00,
                stock_quantity: 5,
                category_id: category.category_id,
                brand_id: brand.brand_id,
                is_available: true,
            },
        });
    }

    console.log('Seed completed successfully.');
}

main()
.catch((e) => {
    console.error(e);
    process.exit(1);
})
.finally(async () => {
    await prisma.$disconnect();
});
