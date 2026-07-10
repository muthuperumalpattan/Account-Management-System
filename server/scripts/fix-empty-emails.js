import 'dotenv/config';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;
const prisma = new PrismaClient();

const customerResult = await prisma.customer.updateMany({
    where: { email: '' },
    data: { email: null },
});

const supplierResult = await prisma.supplier.updateMany({
    where: { email: '' },
    data: { email: null },
});

console.log(`Cleaned ${customerResult.count} customer(s) and ${supplierResult.count} supplier(s) with empty email.`);

await prisma.$disconnect();
