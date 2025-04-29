import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { PersonasService } from './personas.service';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('personas')
@UseGuards(JwtAuthGuard)
export class PersonasController {
  constructor(private readonly personasService: PersonasService) {}

  @Post()
  async create(@Req() req, @Body() createPersonaDto: CreatePersonaDto) {
    const userId = req.user.sub;
    return this.personasService.create(userId, createPersonaDto);
  }

  @Get()
  async findAll(@Req() req) {
    const userId = req.user.sub;
    return this.personasService.findAllByUser(userId);
  }

  @Get(':id')
  async findOne(@Req() req, @Param('id') id: string) {
    const userId = req.user.sub;
    return this.personasService.findOne(id, userId);
  }

  @Patch(':id')
  async update(
    @Req() req,
    @Param('id') id: string,
    @Body() updatePersonaDto: UpdatePersonaDto,
  ) {
    const userId = req.user.sub;
    return this.personasService.update(id, userId, updatePersonaDto);
  }

  @Delete(':id')
  async remove(@Req() req, @Param('id') id: string) {
    const userId = req.user.sub;
    await this.personasService.remove(id, userId);
    return { message: 'Persona deleted successfully' };
  }

  @Patch(':id/activate')
  async setActive(@Req() req, @Param('id') id: string) {
    const userId = req.user.sub;
    return this.personasService.setActive(id, userId);
  }
}
