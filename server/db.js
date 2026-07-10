import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { PrismaNeonHttp } from '@prisma/adapter-neon';

dotenv.config();

const globalForPrisma = globalThis;

function getConnectionString() {
    const url = process.env.DATABASE_URL;
    if (!url) return url;
    return url.replace(/[&?]channel_binding=require/g, '').replace(/\?&/, '?').replace(/\?$/, '');
}

function isServerlessRuntime() {
    return Boolean(
        process.env.AWS_LAMBDA_FUNCTION_NAME
        || process.env.NETLIFY
        || process.env.NETLIFY_DEV,
    );
}

function createPrismaClient() {
    const connectionString = getConnectionString();

    if (isServerlessRuntime() && connectionString?.includes('neon.tech')) {
        const adapter = new PrismaNeonHttp(connectionString, {});
        return new PrismaClient({
            adapter,
            log: ['error'],
        });
    }

    return new PrismaClient({
        log: process.env.NODE_ENV === 'production' ? ['error'] : ['query', 'error', 'warn'],
    });
}

const prisma = globalForPrisma.prisma ?? createPrismaClient();
globalForPrisma.prisma = prisma;

export default prisma;
