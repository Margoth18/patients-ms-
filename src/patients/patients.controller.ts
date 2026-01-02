import { Controller } from '@nestjs/common';
import { PatientsService } from './patients.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';

@Controller('patients')
export class PatientsController {

    constructor(private readonly patientsService: PatientsService) { }

    // RF-P1: Registrar un paciente
    @MessagePattern({ cmd: 'patients.create' })
    create(@Payload() createPatientDto: CreatePatientDto) {
        return this.patientsService.create(createPatientDto);
    }

    // RF-P2: Consultar paciente por ID
    @MessagePattern({ cmd: 'patients.findOne' })
    findOne(@Payload('id') id: string) {
        return this.patientsService.findOne(id);
    }

    // RF-P3: Listar pacientes
    @MessagePattern({ cmd: 'patients.findAll' })
    findAll() {
        return this.patientsService.findAll();
    }

    // RF-P4: Actualizar datos del paciente
    @MessagePattern({ cmd: 'patients.update' })
    update(@Payload() updatePatientDto: UpdatePatientDto) {
        return this.patientsService.update(updatePatientDto);
    }

    // RF-P5: Desactivar paciente (no eliminar físicamente)
    @MessagePattern({ cmd: 'patients.deactivate' })
    deactivate(@Payload('id') id: string) {
        return this.patientsService.deactivate(id);
    }

    // Método adicional: Reactivar paciente
    @MessagePattern({ cmd: 'patients.activate' })
    activate(@Payload('id') id: string) {
        return this.patientsService.activate(id);
    }

    // Método adicional: Verificar si paciente existe
    @MessagePattern({ cmd: 'patients.checkExists' })
    checkExists(@Payload('id') id: string) {
        return this.patientsService.checkExists(id);
    }
}
