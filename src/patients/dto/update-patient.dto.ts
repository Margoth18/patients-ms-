import { PartialType } from "@nestjs/mapped-types";
import { IsString, IsUUID} from "class-validator";
import { CreatePatientDto } from "./create-patient.dto";

export class UpdatePatientDto extends PartialType(CreatePatientDto) {
    @IsString()
    @IsUUID('4', { message: 'El ID debe ser un UUID válido' })
    id: string;
}