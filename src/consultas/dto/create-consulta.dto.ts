import { IsString, IsNumber, Min, IsMongoId, IsOptional, IsIn } from 'class-validator';

export class CreateConsultaDto {
  @IsString()
  codigoAtendimento: string;

  @IsMongoId()
  pacienteId: string;

  @IsMongoId()
  medicoId: string;

  @IsNumber()
  @Min(0)
  valorCobrado: number;

  @IsOptional()
  @IsIn(['Agendada', 'Realizada', 'Cancelada'])
  status?: string;

  @IsOptional()
  @IsString()
  observacoesMedicas?: string;
}