import { IsUUID } from "class-validator";

export class AssignTableDto{
    @IsUUID()
    waiterId: string;
}