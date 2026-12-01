import { IsString, IsNumber, Min, IsIn } from 'class-validator';

export class CreateMedicoDto {
  @IsString()
  crm: string;

  @IsString()
  nome: string;

  @IsIn(['Cardiologia', 'Ortopedia', 'Pediatria', 'Clínica Geral'])
  especialidade: string;

  @IsNumber()
  @Min(0)
  valorConsulta: number;
}