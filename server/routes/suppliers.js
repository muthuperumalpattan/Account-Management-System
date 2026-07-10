import express from 'express';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;
import { auth, authorize } from '../middleware/auth.js';
import { normalizeEntityPayload } from '../utils/normalizeEntity.js';

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);

router.get('/', async (req, res) => {
    const suppliers = await prisma.supplier.findMany();
    res.json(suppliers);
});

router.get('/:id', async (req, res) => {
    try {
        const supplier = await prisma.supplier.findUnique({ where: { id: req.params.id } });
        if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
        res.json(supplier);
    } catch (err) {
        res.status(400).json({ message: 'Error fetching supplier' });
    }
});

router.post('/', authorize('Admin'), async (req, res) => {
    const data = normalizeEntityPayload(req.body);
    if (!data.name || !data.phone || !data.address) {
        return res.status(400).json({ message: 'Name, phone, and address are required' });
    }
    try {
        const supplier = await prisma.supplier.create({ data });
        res.json(supplier);
    } catch (err) {
        console.error('Error creating supplier:', err);
        if (err.code === 'P2002') {
            return res.status(400).json({ message: 'A supplier with this email already exists' });
        }
        res.status(400).json({ message: 'Error creating supplier' });
    }
});

router.put('/:id', authorize('Admin'), async (req, res) => {
    const data = normalizeEntityPayload(req.body);
    if (!data.name || !data.phone || !data.address) {
        return res.status(400).json({ message: 'Name, phone, and address are required' });
    }
    try {
        const supplier = await prisma.supplier.update({
            where: { id: req.params.id },
            data,
        });
        res.json(supplier);
    } catch (err) {
        console.error('Error updating supplier:', err);
        if (err.code === 'P2002') {
            return res.status(400).json({ message: 'A supplier with this email already exists' });
        }
        res.status(400).json({ message: 'Update failed' });
    }
});

router.delete('/:id', authorize('Admin'), async (req, res) => {
    await prisma.supplier.delete({ where: { id: req.params.id } });
    res.json({ message: 'Supplier deleted' });
});

export default router;
