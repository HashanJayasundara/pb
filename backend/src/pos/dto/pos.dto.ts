import {
    IsString,
    IsNumber,
    IsUUID,
    IsOptional,
    IsBoolean,
    Min,
    IsArray,
    ValidateNested,
    IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';

// ============ PRODUCT DTOs ============

export class CreateProductDto {
    @IsUUID()
    salonId: string;

    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    sku?: string;

    @IsString()
    @IsOptional()
    barcode?: string;

    @IsString()
    category: string;

    @IsNumber()
    @Min(0)
    cost_price: number;

    @IsNumber()
    @Min(0)
    sell_price: number;

    @IsNumber()
    @Min(0)
    @IsOptional()
    stock_quantity?: number;

    @IsNumber()
    @IsOptional()
    low_stock_threshold?: number;

    @IsString()
    @IsOptional()
    image_url?: string;
}

export class UpdateProductDto {
    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    category?: string;

    @IsNumber()
    @IsOptional()
    cost_price?: number;

    @IsNumber()
    @IsOptional()
    sell_price?: number;

    @IsNumber()
    @IsOptional()
    stock_quantity?: number;

    @IsBoolean()
    @IsOptional()
    is_active?: boolean;
}

// ============ TRANSACTION DTOs ============

export class TransactionItemDto {
    @IsString()
    item_type: 'product' | 'service';

    @IsUUID()
    @IsOptional()
    productId?: string;

    @IsUUID()
    @IsOptional()
    serviceId?: string;

    @IsString()
    name: string;

    @IsNumber()
    unit_price: number;

    @IsNumber()
    @Min(1)
    quantity: number;

    @IsNumber()
    @IsOptional()
    discount?: number;
}

export class CreateTransactionDto {
    @IsUUID()
    salonId: string;

    @IsUUID()
    cashierId: string;

    @IsUUID()
    @IsOptional()
    clientId?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => TransactionItemDto)
    items: TransactionItemDto[];

    @IsNumber()
    @IsOptional()
    tax_rate?: number;

    @IsNumber()
    @IsOptional()
    discount_amount?: number;

    @IsString()
    @IsOptional()
    discount_reason?: string;

    @IsString()
    payment_method: 'cash' | 'card' | 'online' | 'split';

    @IsNumber()
    amount_paid: number;

    @IsUUID()
    @IsOptional()
    appointment_id?: string;

    @IsString()
    @IsOptional()
    notes?: string;
}

export class RefundTransactionDto {
    @IsUUID()
    transactionId: string;

    @IsArray()
    @IsOptional()
    itemIds?: string[]; // partial refund

    @IsString()
    reason: string;
}

// ============ CASH DRAWER DTOs ============

export class CashDrawerActionDto {
    @IsUUID()
    salonId: string;

    @IsUUID()
    userId: string;

    @IsString()
    action: 'open' | 'close' | 'cash_in' | 'cash_out' | 'count';

    @IsNumber()
    @IsOptional()
    amount?: number;

    @IsNumber()
    @IsOptional()
    expected_amount?: number;

    @IsNumber()
    @IsOptional()
    actual_amount?: number;

    @IsString()
    @IsOptional()
    notes?: string;
}
