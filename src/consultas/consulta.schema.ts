import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConsultaDocument = Consulta & Document;

@Schema({ timestamps: true })
export class Consulta {
  @Prop({ required: true, unique: true })
  codigoAtendimento: string;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Paciente' })
  pacienteId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, required: true, ref: 'Medico' })
  medicoId: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  valorCobrado: number;

  @Prop({
    enum: ['Agendada', 'Realizada', 'Cancelada'],
    default: 'Agendada',
  })
  status: string;

  @Prop({ trim: true })
  observacoesMedicas: string;

  @Prop({ default: null })
  deletedAt: Date;
}

export const ConsultaSchema = SchemaFactory.createForClass(Consulta);