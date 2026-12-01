import { IsString, IsInt, Min, IsOptional, IsIn } from 'class-validator';

export class CreatePacienteDto {
  @IsString()
  cpf: string;

  @IsString()
  nome: string;

  @IsInt()
  @Min(0)
  idade: number;

  @IsOptional()
  @IsIn(['Particular', 'Unimed', 'Bradesco', 'SUS'])
  convenio?: string;
}