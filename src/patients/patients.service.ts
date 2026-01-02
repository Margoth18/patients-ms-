import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { RpcException } from '@nestjs/microservices';

@Injectable()
export class PatientsService {

    constructor(private readonly prisma: PrismaService) { }

    // RF-P3: Listar pacientes (solo activos por defecto)
    async findAll() {
        try {
            return await this.prisma.patient.findMany({
                where: { active: true }
            });
        } catch (error) {
            throw new RpcException({
                status: 500,
                message: `Error al obtener pacientes: ${error.message}`
            });
        }
    }

    // RF-P1: Registrar un paciente validando DNI único
    async create(createPatientDto: CreatePatientDto) {
        try {
            // Validar que el DNI no exista
            const existingPatient = await this.prisma.patient.findUnique({
                where: { dni: createPatientDto.dni }
            });

            if (existingPatient) {
                throw new RpcException({
                    status: 409,
                    message: `El paciente con DNI ${createPatientDto.dni} ya está registrado`
                });
            }

            // Validar que el email no exista
            const existingEmail = await this.prisma.patient.findUnique({
                where: { email: createPatientDto.email }
            });

            if (existingEmail) {
                throw new RpcException({
                    status: 409,
                    message: `El email ${createPatientDto.email} ya está registrado`
                });
            }

            // Crear el paciente
            return await this.prisma.patient.create({ 
                data: {
                    ...createPatientDto,
                    active: createPatientDto.active !== undefined ? createPatientDto.active : true
                }
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            // Manejar errores de Prisma
            if (error?.code === 'P2002') {
                const field = error.meta?.target?.[0];
                const fieldName = field === 'dni' ? 'DNI' : 'email';
                throw new RpcException({
                    status: 409,
                    message: `El ${fieldName} ya está registrado`
                });
            }

            throw new RpcException({
                status: 500,
                message: `Error al crear paciente: ${error.message}`
            });
        }
    }

    // RF-P2: Consultar paciente por ID
    async findOne(id: string) {
        try {
            const patient = await this.prisma.patient.findUnique({ 
                where: { id } 
            });

            if (!patient) {
                throw new RpcException({
                    status: 404,
                    message: `Paciente con ID ${id} no encontrado`
                });
            }

            return patient;

        } catch (error) {
            if (error instanceof RpcException) throw error;

            throw new RpcException({
                status: 500,
                message: `Error al buscar paciente: ${error.message}`
            });
        }
    }

    // RF-P4: Actualizar datos del paciente
    async update(updatePatientDto: UpdatePatientDto) {
        const { id, ...data } = updatePatientDto;

        try {
            // Verificar que el paciente existe
            await this.findOne(id);

            // Si se envía email, verificar que no esté en uso por otro paciente
            if (data.email) {
                const existingEmail = await this.prisma.patient.findFirst({
                    where: { 
                        email: data.email,
                        id: { not: id } // Excluir el paciente actual
                    }
                });

                if (existingEmail) {
                    throw new RpcException({
                        status: 409,
                        message: `El email ${data.email} ya está registrado por otro paciente`
                    });
                }
            }

            // Actualizar el paciente
            return await this.prisma.patient.update({
                where: { id },
                data
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            if (error?.code === 'P2025') {
                throw new RpcException({
                    status: 404,
                    message: `Paciente con ID ${id} no encontrado`
                });
            }

            if (error?.code === 'P2002') {
                throw new RpcException({
                    status: 409,
                    message: 'El email ya está registrado'
                });
            }

            throw new RpcException({
                status: 500,
                message: `Error al actualizar paciente: ${error.message}`
            });
        }
    }

    // RF-P5: Desactivar paciente (no eliminar físicamente)
    async deactivate(id: string) {
        try {
            // Verificar que el paciente existe
            const patient = await this.findOne(id);

            if (!patient.active) {
                throw new RpcException({
                    status: 400,
                    message: `El paciente con ID ${id} ya está desactivado`
                });
            }

            // Desactivar (soft delete)
            return await this.prisma.patient.update({
                where: { id },
                data: { active: false }
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            throw new RpcException({
                status: 500,
                message: `Error al desactivar paciente: ${error.message}`
            });
        }
    }

    // Método adicional: Reactivar paciente
    async activate(id: string) {
        try {
            // Verificar que el paciente existe
            const patient = await this.findOne(id);

            if (patient.active) {
                throw new RpcException({
                    status: 400,
                    message: `El paciente con ID ${id} ya está activo`
                });
            }

            // Reactivar
            return await this.prisma.patient.update({
                where: { id },
                data: { active: true }
            });

        } catch (error) {
            if (error instanceof RpcException) throw error;

            throw new RpcException({
                status: 500,
                message: `Error al activar paciente: ${error.message}`
            });
        }
    }

    // Método para validaciones de otros microservicios (Appointments-MS, MedicalRecords-MS)
    async checkExists(id: string): Promise<boolean> {
        try {
            const patient = await this.prisma.patient.findUnique({
                where: { id },
                select: { id: true }
            });

            return !!patient;
        } catch (error) {
            throw new RpcException({
                status: 500,
                message: `Error al verificar paciente: ${error.message}`
            });
        }
    }
}
