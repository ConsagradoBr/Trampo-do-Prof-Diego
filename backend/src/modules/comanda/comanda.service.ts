import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comanda } from './entities/comanda.entity';
import { Mesa } from '../mesa/entities/mesa.entity';
import { CreateComandaDto } from './dto/create-comanda.dto';
import { ListComandaDto } from './dto/list-comanda.dto';
import { UpdateComandaDto } from './dto/update-comanda.dto';
import { DeleteComandaDto } from './dto/delete-comanda.dto';
import { IComandaOutput } from './interfaces/comanda.interface';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class ComandaService {
    
  constructor(
    @InjectRepository(Comanda)
    private readonly comandaRepository: Repository<Comanda>,
    @InjectRepository(Mesa)
    private readonly mesaRepository: Repository<Mesa>,
  ) {}

  async create(createComandaDto: CreateComandaDto): Promise<IComandaOutput> {
    const mesa = await this.mesaRepository.findOne({ where: { id: createComandaDto.id_mesa } });
    if (!mesa) {
      throw new NotFoundException(`Mesa com ID ${createComandaDto.id_mesa} não encontrada`);
    }

    const comanda = this.comandaRepository.create({
      ...createComandaDto,
      status_comanda: createComandaDto.status_comanda || 'ABERTA',
    });
    const saved = await this.comandaRepository.save(comanda);

    mesa.status = false;
    mesa.status_mesa = 'OCUPADA';
    await this.mesaRepository.save(mesa);

    return await this.findOne(saved.id);
  }

  async findAll(listComandaDto: ListComandaDto): Promise<IComandaOutput[]> {
    return await this.comandaRepository.find({
      where: listComandaDto,
      relations: ['mesa', 'itens', 'itens.produto'],
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<IComandaOutput> {
    const comanda = await this.comandaRepository.findOne({
      where: { id },
      relations: ['mesa', 'itens', 'itens.produto'],
    });
    if (!comanda) {
      throw new NotFoundException(`Comanda com ID ${id} não encontrada`);
    }
    return comanda;
  }

  async findOneByMesaId(id_mesa: number): Promise<IComandaOutput> {
    const comanda = await this.comandaRepository.findOne({
      where: { id_mesa },
      relations: ['mesa', 'itens', 'itens.produto'],
      order: { id: 'DESC' },
    });
    if (!comanda) {
      throw new NotFoundException(`Comanda da Mesa com ID ${id_mesa} não encontrada`);
    }
    return comanda;
  }

  async update(id: number, updateComandaDto: UpdateComandaDto): Promise<IComandaOutput> {
    const comanda = await this.findOne(id);
    const updatedComanda = Object.assign(comanda, updateComandaDto);
    const saved = await this.comandaRepository.save(updatedComanda);

    if (['FECHADA', 'CANCELADA'].includes(saved.status_comanda)) {
      const mesa = await this.mesaRepository.findOne({ where: { id: saved.id_mesa } });
      if (mesa) {
        mesa.status = true;
        mesa.status_mesa = 'DISPONIVEL';
        await this.mesaRepository.save(mesa);
      }
    }

    return await this.findOne(saved.id);
  }

  async remove(id: number): Promise<DeleteComandaDto> {
    const comanda = await this.findOne(id);
    await this.comandaRepository.delete(id);
    const mesa = await this.mesaRepository.findOne({ where: { id: comanda.id_mesa } });
    if (mesa) {
      mesa.status = true;
      mesa.status_mesa = 'DISPONIVEL';
      await this.mesaRepository.save(mesa);
    }
    return { id };
  }

}
