import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Medico } from './medico.schema';
import { Consulta } from '../consultas/consulta.schema';
import { CreateMedicoDto } from './dto/create-medico.dto';
import { UpdateMedicoDto } from './dto/update-medico.dto';
import { FilterMedicoDto } from './dto/filter-medico.dto';

@Injectable()
export class MedicoService {
  private readonly logger = new Logger(MedicoService.name);

  constructor(
    @InjectModel(Medico.name) private medicoModel: Model<Medico>,
    @InjectModel(Consulta.name) private consultaModel: Model<Consulta>,
  ) {}

  async create(dto: CreateMedicoDto) {
    try {
      return await this.medicoModel.create(dto);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        throw new ConflictException('CRM já cadastrado');
      }
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  async findAll(query: FilterMedicoDto) {
    const { especialidade, minValor, maxValor, page = 1, limit = 10 } = query;

    const filtro: any = { ativo: true };

    if (especialidade) filtro.especialidade = especialidade;

    if (minValor !== undefined || maxValor !== undefined) {
      filtro.valorConsulta = {};

      if (minValor !== undefined) filtro.valorConsulta.$gte = minValor;
      if (maxValor !== undefined) filtro.valorConsulta.$lte = maxValor;
    }

    return this.medicoModel
      .find(filtro)
      .select('-__v')
      .sort({ nome: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Médico não encontrado');
    }

    const medico = await this.medicoModel.findById(id).select('-__v');

    if (!medico) throw new NotFoundException('Médico não encontrado');

    return medico;
  }

  async update(id: string, dto: UpdateMedicoDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Médico não encontrado');
    }

    if (dto.valorConsulta !== undefined && dto.valorConsulta < 50) {
      this.logger.warn('Atenção: Valor de consulta abaixo do piso da clínica.');
    }

    try {
      const medico = await this.medicoModel.findByIdAndUpdate(
        id,
        { $set: dto },
        { new: true, runValidators: true },
      ).select('-__v');

      if (!medico) throw new NotFoundException('Médico não encontrado');

      return medico;
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        throw new ConflictException('CRM já cadastrado');
      }
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Médico não encontrado');
    }

    const medico = await this.medicoModel.findById(id);

    if (!medico) throw new NotFoundException('Médico não encontrado');

    if (medico.protegido) {
      throw new BadRequestException(
        'Registro protegido do sistema não pode ser excluído',
      );
    }

    const possuiConsultas = await this.consultaModel.exists({
      medicoId: medico._id,
    });

    if (possuiConsultas) {
      throw new BadRequestException(
        'Médico possui histórico de atendimentos e não pode ser removido fisicamente',
      );
    }

    await this.medicoModel.findByIdAndDelete(id);

    this.logger.log(`Médico ${id} removido`);

    return;
  }
}