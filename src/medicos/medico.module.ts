import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Medico, MedicoSchema } from './medico.schema';
import { Consulta, ConsultaSchema } from '../consultas/consulta.schema';

import { MedicoController } from './medico.controller';
import { MedicoService } from './medico.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Medico.name, schema: MedicoSchema },
      { name: Consulta.name, schema: ConsultaSchema },
    ]),
  ],
  controllers: [MedicoController],
  providers: [MedicoService],
})
export class MedicoModule {}