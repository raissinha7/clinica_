import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Paciente, PacienteSchema } from './paciente.schema';
import { Consulta, ConsultaSchema } from '../consultas/consulta.schema';

import { PacienteController } from './paciente.controller';
import { PacienteService } from './paciente.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Paciente.name, schema: PacienteSchema },
      { name: Consulta.name, schema: ConsultaSchema },
    ]),
  ],
  controllers: [PacienteController],
  providers: [PacienteService],
})
export class PacienteModule {}