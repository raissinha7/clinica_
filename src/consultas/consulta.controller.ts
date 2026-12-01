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
import { ConsultaService } from './consulta.service';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { FilterConsultaDto } from './dto/filter-consulta.dto';
import { FinalizarConsultaDto } from './dto/finalizar-consulta.dto';

@Controller('consultas')
export class ConsultaController {
  constructor(private readonly service: ConsultaService) {}

  @Post()
  async create(@Body() dto: CreateConsultaDto, @Res({ passthrough: true }) res: Response) {
    const consulta = await this.service.create(dto);
    res.header('Location', `/consultas/${consulta._id}`);
    return consulta;
  }

  @Get()
  findAll(@Query() query: FilterConsultaDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/finalizar')
  finalizar(@Param('id') id: string, @Body() dto: FinalizarConsultaDto) {
    return this.service.finalizar(id, dto);
  }

  @Patch(':id/cancelar')
  cancelar(@Param('id') id: string) {
    return this.service.cancelar(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateConsultaDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}