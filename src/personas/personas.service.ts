import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Persona, PersonaDocument } from './schemas/persona.schema';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';

@Injectable()
export class PersonasService {
  constructor(
    @InjectModel(Persona.name)
    private personaModel: Model<PersonaDocument>,
  ) {}

  /**
   * Create a new persona for a user
   */
  async create(
    userId: string,
    createPersonaDto: CreatePersonaDto,
  ): Promise<Persona> {
    const newPersona = new this.personaModel({
      ...createPersonaDto,
      userId,
    });

    return newPersona.save();
  }

  /**
   * Get all personas for a user
   */
  async findAllByUser(userId: string): Promise<Persona[]> {
    return this.personaModel.find({ userId }).exec();
  }

  /**
   * Get a specific persona by ID
   */
  async findOne(id: string, userId: string): Promise<Persona> {
    const persona = await this.personaModel.findById(id).exec();

    if (!persona) {
      throw new NotFoundException('Persona not found');
    }

    // Check if the persona belongs to the requesting user
    if (persona.userId.toString() !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this persona',
      );
    }

    return persona;
  }

  /**
   * Update a specific persona
   */
  async update(
    id: string,
    userId: string,
    updatePersonaDto: UpdatePersonaDto,
  ): Promise<Persona> {
    const persona = await this.personaModel.findById(id).exec();

    if (!persona) {
      throw new NotFoundException('Persona not found');
    }

    // Check if the persona belongs to the requesting user
    if (persona.userId.toString() !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this persona',
      );
    }

    return this.personaModel
      .findByIdAndUpdate(id, { $set: updatePersonaDto }, { new: true })
      .exec();
  }

  /**
   * Delete a specific persona
   */
  async remove(id: string, userId: string): Promise<void> {
    const persona = await this.personaModel.findById(id).exec();

    if (!persona) {
      throw new NotFoundException('Persona not found');
    }

    // Check if the persona belongs to the requesting user
    if (persona.userId.toString() !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this persona',
      );
    }

    await this.personaModel.findByIdAndDelete(id).exec();
  }

  /**
   * Set a persona as active (and make all others inactive)
   */
  async setActive(id: string, userId: string): Promise<Persona> {
    const persona = await this.personaModel.findById(id).exec();

    if (!persona) {
      throw new NotFoundException('Persona not found');
    }

    // Check if the persona belongs to the requesting user
    if (persona.userId.toString() !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this persona',
      );
    }

    // Set all user's personas to inactive
    await this.personaModel.updateMany({ userId }, { isActive: false }).exec();

    // Set the selected persona to active
    return this.personaModel
      .findByIdAndUpdate(id, { isActive: true }, { new: true })
      .exec();
  }
}
