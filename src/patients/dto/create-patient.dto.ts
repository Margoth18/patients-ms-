import { IsBoolean, IsEmail, IsOptional, IsString, MinLength, Matches, IsNotEmpty, IsIn } from "class-validator";

export class CreatePatientDto {
    
    @IsString()
    @IsNotEmpty({ message: 'El DNI es requerido' })
    @MinLength(8, { message: 'El DNI debe tener al menos 8 caracteres' })
    @Matches(/^[0-9]+$/, { message: 'El DNI solo debe contener números' })
    dni: string;

    @IsString()
    @IsNotEmpty({ message: 'El nombre completo es requerido' })
    @MinLength(5, { message: 'El nombre completo debe tener al menos 5 caracteres' })
    full_name: string;

    @IsString()
    @IsNotEmpty({ message: 'El sexo es requerido' })
    @IsIn(['M', 'F', 'O'], { message: 'El sexo debe ser M (Masculino), F (Femenino) u O (Otro)' })
    sex: string;

    @IsEmail()
    @IsNotEmpty({ message: 'El email es requerido' })
    email: string;

    @IsBoolean()
    @IsOptional()
    active?: boolean;
}
