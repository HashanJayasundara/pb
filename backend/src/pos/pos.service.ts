import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual } from 'typeorm';
import { Product } from './entities/product.entity';
import { Transaction, TransactionStatus, TransactionType, PaymentMethod } from './entities/transaction.entity';
import { TransactionItem, ItemType } from './entities/transaction-item.entity';
import { CashDrawerLog, CashDrawerAction } from './entities/cash-drawer-log.entity';
import {
    CreateProductDto,
    UpdateProductDto,
    CreateTransactionDto,
    RefundTransactionDto,
    CashDrawerActionDto,
} from './dto/pos.dto';

@Injectable()
export class PosService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepo: Repository<Product>,
        @InjectRepository(Transaction)
        private readonly transactionRepo: Repository<Transaction>,
        @InjectRepository(TransactionItem)
        private readonly itemRepo: Repository<TransactionItem>,
        @InjectRepository(CashDrawerLog)
        private readonly drawerRepo: Repository<CashDrawerLog>,
    ) { }

    // ============ PRODUCTS / INVENTORY ============

    async createProduct(dto: CreateProductDto) {
        const product = this.productRepo.create(dto);
        return this.productRepo.save(product);
    }

    async getProducts(salonId: string, category?: string) {
        const where: any = { salonId, is_active: true };
        if (category) where.category = category;
        return this.productRepo.find({ where, order: { name: 'ASC' } });
    }

    async getProduct(id: string) {
        const product = await this.productRepo.findOneBy({ id });
        if (!product) throw new NotFoundException('Product not found');
        return product;
    }

    async updateProduct(id: string, dto: UpdateProductDto) {
        await this.productRepo.update(id, dto);
        return this.getProduct(id);
    }

    async deleteProduct(id: string) {
        await this.productRepo.update(id, { is_active: false });
        return { deleted: true };
    }

    async adjustStock(id: string, adjustment: number, reason?: string) {
        const product = await this.getProduct(id);
        const newQty = product.stock_quantity + adjustment;
        if (newQty < 0) throw new BadRequestException('Insufficient stock');
        await this.productRepo.update(id, { stock_quantity: newQty });
        return this.getProduct(id);
    }

    async getLowStockProducts(salonId: string) {
        const products = await this.productRepo.find({ where: { salonId, is_active: true } });
        return products.filter(p => p.stock_quantity <= p.low_stock_threshold);
    }

    async getProductCategories(salonId: string) {
        const products = await this.productRepo.find({ where: { salonId } });
        const categories = [...new Set(products.map(p => p.category))];
        return categories.sort();
    }

    // ============ TRANSACTIONS ============

    private generateTransactionNumber(): string {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `TXN-${dateStr}-${random}`;
    }

    async createTransaction(dto: CreateTransactionDto) {
        // Calculate totals
        let subtotal = 0;
        const items: TransactionItem[] = [];

        for (const itemDto of dto.items) {
            const lineTotal = itemDto.unit_price * itemDto.quantity - (itemDto.discount || 0);
            subtotal += lineTotal;

            const item = this.itemRepo.create({
                item_type: itemDto.item_type as ItemType,
                productId: itemDto.productId,
                serviceId: itemDto.serviceId,
                name: itemDto.name,
                unit_price: itemDto.unit_price,
                quantity: itemDto.quantity,
                discount: itemDto.discount || 0,
                line_total: lineTotal,
            });
            items.push(item);

            // Deduct stock for products
            if (itemDto.item_type === 'product' && itemDto.productId) {
                await this.adjustStock(itemDto.productId, -itemDto.quantity);
            }
        }

        const taxRate = dto.tax_rate || 0;
        const taxAmount = subtotal * (taxRate / 100);
        const discountAmount = dto.discount_amount || 0;
        const totalAmount = subtotal + taxAmount - discountAmount;
        const changeGiven = Math.max(0, dto.amount_paid - totalAmount);

        const transaction = this.transactionRepo.create({
            transaction_number: this.generateTransactionNumber(),
            salonId: dto.salonId,
            clientId: dto.clientId,
            cashierId: dto.cashierId,
            type: TransactionType.SALE,
            status: TransactionStatus.COMPLETED,
            items,
            subtotal,
            tax_amount: taxAmount,
            tax_rate: taxRate,
            discount_amount: discountAmount,
            discount_reason: dto.discount_reason,
            total_amount: totalAmount,
            payment_method: dto.payment_method as PaymentMethod,
            amount_paid: dto.amount_paid,
            change_given: changeGiven,
            appointment_id: dto.appointment_id,
            notes: dto.notes,
        });

        return this.transactionRepo.save(transaction);
    }

    async getTransactions(salonId: string, date?: string) {
        const where: any = { salonId };

        if (date) {
            const dayStart = new Date(date);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(date);
            dayEnd.setHours(23, 59, 59, 999);
            where.created_at = Between(dayStart, dayEnd);
        }

        return this.transactionRepo.find({
            where,
            relations: ['items', 'client', 'cashier'],
            order: { created_at: 'DESC' },
        });
    }

    async getTransaction(id: string) {
        const txn = await this.transactionRepo.findOne({
            where: { id },
            relations: ['items', 'client', 'cashier'],
        });
        if (!txn) throw new NotFoundException('Transaction not found');
        return txn;
    }

    async refundTransaction(dto: RefundTransactionDto) {
        const original = await this.getTransaction(dto.transactionId);

        if (original.status === TransactionStatus.REFUNDED) {
            throw new BadRequestException('Transaction already refunded');
        }

        // Mark original as refunded
        await this.transactionRepo.update(dto.transactionId, {
            status: TransactionStatus.REFUNDED,
        });

        // Restore stock for refunded products
        for (const item of original.items) {
            if (item.item_type === ItemType.PRODUCT && item.productId) {
                await this.adjustStock(item.productId, item.quantity);
            }
        }

        // Create refund transaction
        const refund = this.transactionRepo.create({
            transaction_number: this.generateTransactionNumber(),
            salonId: original.salonId,
            clientId: original.clientId,
            cashierId: original.cashierId,
            type: TransactionType.REFUND,
            status: TransactionStatus.COMPLETED,
            subtotal: -original.subtotal,
            tax_amount: -original.tax_amount,
            tax_rate: original.tax_rate,
            discount_amount: -original.discount_amount,
            total_amount: -original.total_amount,
            payment_method: original.payment_method,
            amount_paid: -original.total_amount,
            notes: `Refund for ${original.transaction_number}: ${dto.reason}`,
        });

        return this.transactionRepo.save(refund);
    }

    async voidTransaction(id: string, reason: string) {
        const txn = await this.getTransaction(id);

        if (txn.status !== TransactionStatus.COMPLETED) {
            throw new BadRequestException('Can only void completed transactions');
        }

        // Restore stock
        for (const item of txn.items) {
            if (item.item_type === ItemType.PRODUCT && item.productId) {
                await this.adjustStock(item.productId, item.quantity);
            }
        }

        await this.transactionRepo.update(id, {
            status: TransactionStatus.VOIDED,
            notes: `${txn.notes || ''}\nVOIDED: ${reason}`,
        });

        return this.getTransaction(id);
    }

    // ============ CASH DRAWER ============

    async logCashDrawerAction(dto: CashDrawerActionDto) {
        const log = this.drawerRepo.create({
            salonId: dto.salonId,
            userId: dto.userId,
            action: dto.action as CashDrawerAction,
            amount: dto.amount,
            expected_amount: dto.expected_amount,
            actual_amount: dto.actual_amount,
            difference: dto.actual_amount && dto.expected_amount
                ? dto.actual_amount - dto.expected_amount
                : null,
            notes: dto.notes,
        });
        return this.drawerRepo.save(log);
    }

    async getCashDrawerLogs(salonId: string, date?: string) {
        const where: any = { salonId };

        if (date) {
            const dayStart = new Date(date);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(date);
            dayEnd.setHours(23, 59, 59, 999);
            where.created_at = Between(dayStart, dayEnd);
        }

        return this.drawerRepo.find({
            where,
            relations: ['user'],
            order: { created_at: 'DESC' },
        });
    }

    // ============ REPORTS ============

    async getDailySummary(salonId: string, date: string) {
        const transactions = await this.getTransactions(salonId, date);

        const sales = transactions.filter(t => t.type === TransactionType.SALE && t.status === TransactionStatus.COMPLETED);
        const refunds = transactions.filter(t => t.type === TransactionType.REFUND);

        const totalSales = sales.reduce((sum, t) => sum + Number(t.total_amount), 0);
        const totalRefunds = Math.abs(refunds.reduce((sum, t) => sum + Number(t.total_amount), 0));
        const netSales = totalSales - totalRefunds;

        const paymentBreakdown = {
            cash: sales.filter(t => t.payment_method === PaymentMethod.CASH).reduce((sum, t) => sum + Number(t.total_amount), 0),
            card: sales.filter(t => t.payment_method === PaymentMethod.CARD).reduce((sum, t) => sum + Number(t.total_amount), 0),
            online: sales.filter(t => t.payment_method === PaymentMethod.ONLINE).reduce((sum, t) => sum + Number(t.total_amount), 0),
        };

        // Top selling items
        const itemSales = new Map<string, { name: string; quantity: number; revenue: number }>();
        for (const txn of sales) {
            for (const item of txn.items) {
                const key = item.productId || item.serviceId || item.name;
                if (!itemSales.has(key)) {
                    itemSales.set(key, { name: item.name, quantity: 0, revenue: 0 });
                }
                const entry = itemSales.get(key)!;
                entry.quantity += item.quantity;
                entry.revenue += Number(item.line_total);
            }
        }

        const topItems = Array.from(itemSales.values())
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10);

        return {
            date,
            transactionCount: sales.length,
            refundCount: refunds.length,
            totalSales,
            totalRefunds,
            netSales,
            paymentBreakdown,
            topItems,
        };
    }

    async getInventoryReport(salonId: string) {
        const products = await this.productRepo.find({
            where: { salonId, is_active: true },
            order: { category: 'ASC', name: 'ASC' },
        });

        const totalValue = products.reduce(
            (sum, p) => sum + Number(p.cost_price) * p.stock_quantity,
            0
        );

        const lowStock = products.filter(p => p.stock_quantity <= p.low_stock_threshold);
        const outOfStock = products.filter(p => p.stock_quantity === 0);

        return {
            totalProducts: products.length,
            totalValue,
            lowStockCount: lowStock.length,
            outOfStockCount: outOfStock.length,
            products,
            lowStockProducts: lowStock,
        };
    }
}
