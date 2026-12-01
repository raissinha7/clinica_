import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Paciente } from './paciente.schema';
import { Consulta } from '../consultas/consulta.schema';
import { CreatePacienteDto } from './dto/create-paciente.dto';
import { UpdatePacienteDto } from './dto/update-paciente.dto';
import { FilterPacienteDto } from './dto/filter-paciente.dto';

@Injectable()
export class PacienteService {
  private readonly logger = new Logger(PacienteService.name);

  constructor(
    @InjectModel(Paciente.name) private pacienteModel: Model<Paciente>,
    @InjectModel(Consulta.name) private consultaModel: Model<Consulta>,
  ) {}

  async create(dto: CreatePacienteDto) {
    try {
      return await this.pacienteModel.create(dto);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        throw new ConflictException('CPF já cadastrado');
      }
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  async findAll(query: FilterPacienteDto) {
    const { nome, convenio, page = 1, limit = 10 } = query;

    const filtro: any = { ativo: true };

    if (convenio) filtro.convenio = convenio;

    if (nome) filtro.nome = { $regex: nome, $options: 'i' };

    return this.pacienteModel
      .find(filtro)
      .select('-__v')
      .sort({ nome: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
  }

  async findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Paciente não encontrado');
    }

    const paciente = await this.pacienteModel.findById(id).select('-__v');

    if (!paciente) {
      throw new NotFoundException('Paciente não encontrado');
    }

    return paciente;
  }

  async update(id: string, dto: UpdatePacienteDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Paciente não encontrado');
    }

    try {
      const paciente = await this.pacienteModel.findByIdAndUpdate(
        id,
        { $set: dto },
        { new: true, runValidators: true },
      ).select('-__v');

      if (!paciente) throw new NotFoundException('Paciente não encontrado');

      return paciente;
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 11000) {
        throw new ConflictException('CPF já cadastrado');
      }
      if (error instanceof Error && error.name === 'ValidationError') {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  async reativar(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Paciente não encontrado');
    }

    const paciente = await this.pacienteModel.findByIdAndUpdate(
      id,
      { $set: { ativo: true } },
      { new: true, runValidators: true },
    ).select('-__v');

    if (!paciente) throw new NotFoundException('Paciente não encontrado');

    return paciente;
  }

  async remove(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Paciente não encontrado');
    }

    const paciente = await this.pacienteModel.findById(id);

    if (!paciente) throw new NotFoundException('Paciente não encontrado');

    const consultasAgendadas = await this.consultaModel.countDocuments({
      pacienteId: paciente._id,
      status: 'Agendada',
    });

    if (consultasAgendadas > 0) {
      throw new BadRequestException(
        'Não é possível desativar paciente com consultas agendadas',
      );
    }

    await this.pacienteModel.findByIdAndUpdate(
      id,
      { $set: { ativo: false } },
      { new: true },
    );

    this.logger.log(`Paciente ${id} desativado`);

    return;
  }
}