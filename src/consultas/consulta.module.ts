import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Consulta, ConsultaSchema } from './consulta.schema';
import { Paciente, PacienteSchema } from '../pacientes/paciente.schema';
import { Medico, MedicoSchema } from '../medicos/medico.schema';

import { ConsultaController } from './consulta.controller';
import { ConsultaService } from './consulta.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Consulta.name, schema: ConsultaSchema },
      { name: Paciente.name, schema: PacienteSchema },
      { name: Medico.name, schema: MedicoSchema },
    ]),
  ],
  controllers: [ConsultaController],
  providers: [ConsultaService],
})
export class ConsultaModule {}