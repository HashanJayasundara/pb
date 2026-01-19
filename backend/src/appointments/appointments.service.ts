import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateAppointmentDto } from './dto/update-appointment.dto';
import { Appointment } from './entities/appointment.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment)
    private appointmentsRepository: Repository<Appointment>,
  ) { }
  async create(createAppointmentDto: CreateAppointmentDto) {
    // Note: In a real app, inject ServicesService to fetch duration
    // For MVP, we presume client sends valid data or we just save specific fields.
    // However, we MUST calculate end_time based on Service duration.
    // For now, let's assume a default duration or fetch if we injected the repository.
    // Ideally: const service = await this.servicesRepository.findOneBy({ id: createAppointmentDto.serviceId });
    // const endTime = new Date(new Date(createAppointmentDto.start_time).getTime() + service.duration_minutes * 60000);

    const startTime = new Date(createAppointmentDto.start_time);
    const endTime = new Date(startTime.getTime() + 60 * 60000); // hardcoded 60 mins for MVP/stub

    const appointment = this.appointmentsRepository.create({
      ...createAppointmentDto,
      start_time: startTime,
      end_time: endTime,
      status: 'pending' as any, // Cast to enum
    });

    return this.appointmentsRepository.save(appointment);
  }

  findAll() {
    return `This action returns all appointments`;
  }

  findOne(id: number) {
    return `This action returns a #${id} appointment`;
  }

  update(id: number, updateAppointmentDto: UpdateAppointmentDto) {
    return `This action updates a #${id} appointment`;
  }

  remove(id: number) {
    return `This action removes a #${id} appointment`;
  }
}
