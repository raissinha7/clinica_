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
import { MedicoService } from './medico.service';
import { CreateMedicoDto } from './dto/create-medico.dto';
import { UpdateMedicoDto } from './dto/update-medico.dto';
import { FilterMedicoDto } from './dto/filter-medico.dto';

@Controller('medicos')
export class MedicoController {
  constructor(private readonly service: MedicoService) {}

  @Post()
  async create(@Body() dto: CreateMedicoDto, @Res({ passthrough: true }) res: Response) {
    const medico = await this.service.create(dto);
    res.header('Location', `/medicos/${medico._id}`);
    return medico;
  }

  @Get()
  findAll(@Query() query: FilterMedicoDto) {
    return this.service.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMedicoDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}