import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Consulta } from './consulta.schema';
import { Paciente } from '../pacientes/paciente.schema';
import { Medico } from '../medicos/medico.schema';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { FilterConsultaDto } from './dto/filter-consulta.dto';
import { FinalizarConsultaDto } from './dto/finalizar-consulta.dto';

@Injectable()
export class ConsultaService {
  private readonly logger = new Logger(ConsultaService.name);

  constructor(
    @InjectModel(Consulta.name) private consultaModel: Model<Consulta>,
    @InjectModel(Paciente.name) private pacienteModel: Model<Paciente>,
    @InjectModel(Medico.name) private medicoModel: Model<Medico>,
  ) {}

  async create(dto: CreateConsultaDto) {
    try {
      const paciente = await this.pacienteModel.findById(dto.pacienteId);
      if (!paciente || !paciente.ativo) {
        throw new BadRequestException('Paciente inexistente ou inativo');
      }

      const medico = await this.medicoModel.findById(dto.medicoId);
      if (!medico || !medico.ativo) {
        throw new BadRequestException('Médico inexistente ou inativo');
      }

      return await this.consultaModel.create(dto);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        throw new ConflictException('Código de atendimento já cadastrado');
      }
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  async findAll(query: FilterConsultaDto) {
    const { status, minValor, maxValor, page = 1, limit = 10 } = query;

    const filtro: any = {};

    if (status) filtro.status = status;

    if (minValor !== undefined || maxValor !== undefined) {
      filtro.valorCobrado = {};
      if (minValor !== undefined) filtro.valorCobrado.$gte = minValor;
      if (maxValor !== undefined) filtro.valorCobrado.$lte = maxValor;
    }

    return this.consultaModel
      .find(filtro)
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Consulta não encontrada');
    }

    const consulta = await this.consultaModel.findById(id).select('-__v');

    if (!consulta) throw new NotFoundException('Consulta não encontrada');

    return consulta;
  }

  async update(id: string, dto: UpdateConsultaDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Consulta não encontrada');
    }

    try {
      const consulta = await this.consultaModel.findByIdAndUpdate(
        id,
        { $set: dto },
        { new: true, runValidators: true },
      ).select('-__v');

      if (!consulta) throw new NotFoundException('Consulta não encontrada');

      return consulta;
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        throw new ConflictException('Código de atendimento já cadastrado');
      }
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  async finalizar(id: string, dto: FinalizarConsultaDto) {
    const consulta = await this.findOne(id);

    if (consulta.status !== 'Agendada') {
      throw new BadRequestException(
        'Apenas consultas agendadas podem ser finalizadas',
      );
    }

    const set: any = { status: 'Realizada' };

    if (dto.observacoesMedicas !== undefined) {
      set.observacoesMedicas = dto.observacoesMedicas;
    }

    const atualizada = await this.consultaModel.findByIdAndUpdate(
      id,
      { $set: set },
      { new: true, runValidators: true },
    ).select('-__v');

    await this.pacienteModel.findByIdAndUpdate(consulta.pacienteId, {
      $inc: { totalConsultasRealizadas: 1 },
    });

    this.logger.log(`Consulta ${id} finalizada`);

    return atualizada;
  }

  async cancelar(id: string) {
    const consulta = await this.findOne(id);

    if (consulta.status === 'Realizada') {
      throw new BadRequestException(
        'Não é possível cancelar um atendimento já finalizado',
      );
    }

    return this.consultaModel.findByIdAndUpdate(
      id,
      { $set: { status: 'Cancelada', deletedAt: new Date() } },
      { new: true, runValidators: true },
    ).select('-__v');
  }

  async remove(id: string) {
    const consulta = await this.findOne(id);

    if (consulta.status !== 'Cancelada') {
      throw new BadRequestException(
        'Somente consultas canceladas podem ser excluídas. Cancele a consulta primeiro.',
      );
    }

    await this.consultaModel.findByIdAndDelete(id);

    this.logger.log(`Consulta ${id} excluída`);

    return;
  }
}