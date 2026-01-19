import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PosService } from './pos.service';
import { PosController } from './pos.controller';
import { Product } from './entities/product.entity';
import { Transaction } from './entities/transaction.entity';
import { TransactionItem } from './entities/transaction-item.entity';
import { CashDrawerLog } from './entities/cash-drawer-log.entity';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            Product,
            Transaction,
            TransactionItem,
            CashDrawerLog,
        ]),
    ],
    controllers: [PosController],
    providers: [PosService],
    exports: [PosService],
})
export class PosModule { }
