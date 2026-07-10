import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import customerRoutes from './routes/customers.js';
import supplierRoutes from './routes/suppliers.js';
import transactionRoutes from './routes/transactions.js';
import paymentRoutes from './routes/payments.js';
import fileRoutes from './routes/files.js';
import prisma from './db.js';

dotenv.config();

const app = express();

app.use(cors({
    origin(origin, callback) {
        return callback(null, true);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
    credentials: true,
    optionsSuccessStatus: 200,
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.get('/api/health', async (req, res) => {
    try {
        if (!process.env.DATABASE_URL) {
            return res.status(500).json({ ok: false, error: 'DATABASE_URL is not set' });
        }
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({ ok: false, error: 'JWT_SECRET is not set' });
        }
        await prisma.$queryRaw`SELECT 1`;
        const admin = await prisma.user.findUnique({ where: { email: 'admin@ams.com' } });
        res.json({ ok: true, db: true, admin: Boolean(admin) });
    } catch (err) {
        console.error('Health check failed:', err);
        res.status(500).json({ ok: false, error: err.message });
    }
});

app.use('/api', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/files', fileRoutes);

export default app;
