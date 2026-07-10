import express from 'express';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { auth, authorize } from '../middleware/auth.js';
import { normalizeEntityPayload } from '../utils/normalizeEntity.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);

router.get('/', async (req, res) => {
    const customers = await prisma.customer.findMany();
    res.json(customers);
});

router.get('/:id', async (req, res) => {
    try {
        const customer = await prisma.customer.findUnique({ where: { id: req.params.id } });
        if (!customer) return res.status(404).json({ message: 'Customer not found' });
        res.json(customer);
    } catch (err) {
        res.status(400).json({ message: 'Error fetching customer' });
    }
});

router.post('/', authorize('Admin'), async (req, res) => {
    const data = normalizeEntityPayload(req.body);
    if (!data.name || !data.phone || !data.address) {
        return res.status(400).json({ message: 'Name, phone, and address are required' });
    }
    try {
        const customer = await prisma.customer.create({ data });
        res.json(customer);
    } catch (err) {
        console.error('Error creating customer:', err);
        if (err.code === 'P2002') {
            return res.status(400).json({ message: 'A customer with this email already exists' });
        }
        res.status(400).json({ message: 'Error creating customer' });
    }
});

router.put('/:id', authorize('Admin'), async (req, res) => {
    const data = normalizeEntityPayload(req.body);
    if (!data.name || !data.phone || !data.address) {
        return res.status(400).json({ message: 'Name, phone, and address are required' });
    }
    try {
        const customer = await prisma.customer.update({
            where: { id: req.params.id },
            data,
        });
        res.json(customer);
    } catch (err) {
        console.error('Error updating customer:', err);
        if (err.code === 'P2002') {
            return res.status(400).json({ message: 'A customer with this email already exists' });
        }
        res.status(400).json({ message: 'Update failed' });
    }
});

router.delete('/:id', authorize('Admin'), async (req, res) => {
    await prisma.customer.delete({ where: { id: req.params.id } });
    res.json({ message: 'Customer deleted' });
});

export default router;
