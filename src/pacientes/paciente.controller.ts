import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { PacienteService } from './paciente.service';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { UpdatePacienteDto } from './dto/update-paciente.dto';
import { FilterPacienteDto } from './dto/filter-paciente.dto';

@Controller('pacientes')
export class PacienteController {
  constructor(private readonly service: PacienteService) {}

  @Post()
  async create(@Body() dto: CreatePacienteDto, @Res({ passthrough: true }) res: Response) {
    const paciente = await this.service.create(dto);
    res.header('Location', `/pacientes/${paciente._id}`);
    return paciente;
  }

  @Get()
  findAll(@Query() query: FilterPacienteDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePacienteDto) {
    return this.service.update(id, dto);
  }

  @Patch(':id/reativar')
  reativar(@Param('id') id: string) {
    return this.service.reativar(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}