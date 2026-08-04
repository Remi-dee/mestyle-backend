import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcryptjs';
import { Response } from 'express';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from 'src/user/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Registers a new user after hashing their password.
   * @param email User's email
   * @param password User's password
   */
  /** Strip the password hash (and any sensitive field) before returning a user. */
  private sanitizeUser(user: any) {
    if (!user) return user;
    const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
    delete obj.password;
    return obj;
  }

  async register(
    username: string,
    email: string,
    password: string,
  ): Promise<any> {
    const newUser = await this.userService.createUser(
      username,
      email,
      password,
    );
    return this.sanitizeUser(newUser);
  }

  /**
   * Logs in a user by validating credentials, and sets tokens.
   * @param email User's email
   * @param password User's password
   * @param res Express response to set refresh token cookie
   */
  async login(
    email: string,
    password: string,
    res: Response,
  ): Promise<{ user: any; accessToken: string }> {
    const user = await this.userService.findByEmail(email);
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = this.generateAccessToken(
      user._id.toString(),
      user.email,
      user.username, // Assuming `username` exists in your schema
    );
    const refreshToken = this.generateRefreshToken(user._id.toString());

    // Store refresh token in a secure, httpOnly cookie
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { user: this.sanitizeUser(user), accessToken };
  }

  /**
   * Logs out the user by clearing their refresh token cookie.
   * @param res Express response to clear refresh token cookie
   */
  async logout(res: Response): Promise<void> {
    res.clearCookie('refresh_token', {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });
  }

  /**
   * Refreshes the access token using the refresh token in cookies.
   * @param refreshToken Refresh token from the request cookies
   * @returns A new access token
   */
  async refreshAccessToken(
    refreshToken: string,
  ): Promise<{ user: any; accessToken: string }> {
    if (!refreshToken)
      throw new UnauthorizedException('Refresh token is missing');

    try {
      const { sub: userId } = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      // Fetch user details from the database
      const user = await this.userModel.findById(userId).exec();
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Generate a new access token with user details
      const accessToken = this.generateAccessToken(
        user._id.toString(),
        user.email,
        user.username, // Assuming this is the username field in your schema
      );

      return { accessToken, user: this.sanitizeUser(user) };
    } catch (err) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  /**
   * Generates an access token for the user.
   * @param userId ID of the authenticated user
   */
  private generateAccessToken(
    userId: string,
    email: string,
    username: string,
  ): string {
    return this.jwtService.sign(
      { sub: userId, email, username },
      {
        secret: process.env.JWT_ACCESS_SECRET,
        expiresIn: '15m',
      },
    );
  }

  /**
   * Generates a refresh token for the user.
   * @param userId ID of the authenticated user
   */
  private generateRefreshToken(userId: string): string {
    return this.jwtService.sign(
      { sub: userId },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d',
      },
    );
  }

  async validateGoogleUser(userInfo: { email: string; avatarUrl: string }) {
    const { email, avatarUrl } = userInfo;

    // Check if user exists
    let user = await this.userModel.findOne({ email }).exec();

    if (!user) {
      // Create a new user if not found
      user = await this.userModel.create({
        email,
        profileImage: avatarUrl,
        username: email.split('@')[0], // Derive username from email
        password: null, // Google users don't have a password
      });
    }
    return user;
  }

  async googleAuthCallback(user, res: Response) {
    // Generate JWT access token for the authenticated user
    const accessToken = this.generateAccessToken(
      user.id,
      user.email,
      user.displayName,
    );

    // Set refresh token in cookies
    const refreshToken = this.generateRefreshToken(user.id);
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return accessToken;
  }
}
