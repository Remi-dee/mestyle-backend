import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema'; // assuming you have a User schema
import * as bcrypt from 'bcryptjs'; // for password hashing verification

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<User>, // Injecting the User model for MongoDB
  ) {}

  /**
   * Create a new user
   * @param email The email of the user
   * @param password The plaintext password of the user
   * @returns The created user
   */
  async createUser(
    username: string,
    email: string,
    password: string,
  ): Promise<User> {
    // Check if the user already exists
    const existingUser = await this.userModel.findOne({ email }).exec();
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create a new user instance
    const newUser = new this.userModel({
      username,
      email,
      password: hashedPassword,
    });

    // Save the new user to the database
    return newUser.save();
  }

  async getUserProfile(userId: string): Promise<User> {
    // Exclude the password hash from profile responses.
    const user = await this.userModel.findById(userId).select('-password').exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  /**
   * Update the fields a user is allowed to change on their own profile.
   * Only whitelisted fields are applied — never email/password/username.
   */
  async updateProfile(
    userId: string,
    updates: { avatarSeed?: string },
  ): Promise<User> {
    const whitelisted: { avatarSeed?: string } = {};
    if (typeof updates.avatarSeed === 'string') {
      whitelisted.avatarSeed = updates.avatarSeed;
    }

    const user = await this.userModel
      .findByIdAndUpdate(userId, whitelisted, { new: true })
      .select('-password')
      .exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  /**
   * Find a user by email
   * @param email User's email
   */
  async findByEmail(email: string): Promise<User> {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  /**
   * Compare a plaintext password with the hashed password in the database
   * @param password Plaintext password to compare
   * @param hashedPassword The hashed password from the database
   */
  async comparePasswords(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
}
