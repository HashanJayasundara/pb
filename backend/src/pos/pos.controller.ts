import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
} from '@nestjs/common';
import { PosService } from './pos.service';
import {
    CreateProductDto,
    UpdateProductDto,
    CreateTransactionDto,
    RefundTransactionDto,
    CashDrawerActionDto,
} from './dto/pos.dto';

@Controller('pos')
export class PosController {
    constructor(private readonly posService: PosService) { }

    // ============ PRODUCTS ============

    @Post('products')
    createProduct(@Body() dto: CreateProductDto) {
        return this.posService.createProduct(dto);
    }

    @Get('products')
    getProducts(
        @Query('salonId') salonId: string,
        @Query('category') category?: string,
    ) {
        return this.posService.getProducts(salonId, category);
    }

    @Get('products/categories')
    getProductCategories(@Query('salonId') salonId: string) {
        return this.posService.getProductCategories(salonId);
    }

    @Get('products/low-stock')
    getLowStockProducts(@Query('salonId') salonId: string) {
        return this.posService.getLowStockProducts(salonId);
    }

    @Get('products/:id')
    getProduct(@Param('id') id: string) {
        return this.posService.getProduct(id);
    }

    @Patch('products/:id')
    updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto) {
        return this.posService.updateProduct(id, dto);
    }

    @Patch('products/:id/stock')
    adjustStock(
        @Param('id') id: string,
        @Body() body: { adjustment: number; reason?: string },
    ) {
        return this.posService.adjustStock(id, body.adjustment, body.reason);
    }

    @Delete('products/:id')
    deleteProduct(@Param('id') id: string) {
        return this.posService.deleteProduct(id);
    }

    // ============ TRANSACTIONS ============

    @Post('transactions')
    createTransaction(@Body() dto: CreateTransactionDto) {
        return this.posService.createTransaction(dto);
    }

    @Get('transactions')
    getTransactions(
        @Query('salonId') salonId: string,
        @Query('date') date?: string,
    ) {
        return this.posService.getTransactions(salonId, date);
    }

    @Get('transactions/:id')
    getTransaction(@Param('id') id: string) {
        return this.posService.getTransaction(id);
    }

    @Post('transactions/refund')
    refundTransaction(@Body() dto: RefundTransactionDto) {
        return this.posService.refundTransaction(dto);
    }

    @Post('transactions/:id/void')
    voidTransaction(
        @Param('id') id: string,
        @Body() body: { reason: string },
    ) {
        return this.posService.voidTransaction(id, body.reason);
    }

    // ============ CASH DRAWER ============

    @Post('cash-drawer')
    logCashDrawerAction(@Body() dto: CashDrawerActionDto) {
        return this.posService.logCashDrawerAction(dto);
    }

    @Get('cash-drawer')
    getCashDrawerLogs(
        @Query('salonId') salonId: string,
        @Query('date') date?: string,
    ) {
        return this.posService.getCashDrawerLogs(salonId, date);
    }

    // ============ REPORTS ============

    @Get('reports/daily')
    getDailySummary(
        @Query('salonId') salonId: string,
        @Query('date') date: string,
    ) {
        return this.posService.getDailySummary(salonId, date);
    }

    @Get('reports/inventory')
    getInventoryReport(@Query('salonId') salonId: string) {
        return this.posService.getInventoryReport(salonId);
    }
}
