import { IsIn } from "class-validator";

export class UpdateOrderStatusDto {
    @IsIn(['pending', 'confrimed', 'preparing', 'ready', 'served', 'cancelled'])
    status: string;
}