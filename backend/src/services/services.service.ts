import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { Service } from './entities/service.entity';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private servicesRepository: Repository<Service>,
  ) { }
  async create(createServiceDto: any) {
    return this.servicesRepository.save(createServiceDto);
  }

  findAll() {
    return this.servicesRepository.find();
  }

  findOne(id: string) {
    return this.servicesRepository.findOneBy({ id });
  }

  update(id: string, updateServiceDto: any) {
    return this.servicesRepository.update(id, updateServiceDto);
  }

  remove(id: string) {
    return this.servicesRepository.delete(id);
  }
}
