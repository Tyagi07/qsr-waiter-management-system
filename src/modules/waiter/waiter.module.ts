import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { WaiterService } from "./waiter.service";
import { WaiterController } from "./waiter.controller";
import { Waiter } from "../../database/entities/waiter.entity";

@Module({
    imports: [TypeOrmModule.forFeature([Waiter])],
    providers: [WaiterService],
    controllers: [WaiterController],
    exports: [WaiterService],
})

export class WaiterModule {}