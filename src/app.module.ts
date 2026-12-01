import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

import { PacienteModule } from './pacientes/paciente.module';
import { MedicoModule } from './medicos/medico.module';
import { ConsultaModule } from './consultas/consulta.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.DATABASE_URL,
      }),
    }),

    PacienteModule,
    MedicoModule,
    ConsultaModule,
  ],
})
export class AppModule {}