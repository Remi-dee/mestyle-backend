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
  async register(
    user_name: string,
    email: string,
    password: string,
  ): Promise<any> {
    console.log('password hash', password);
    const newUser = await this.userService.createUser(
      user_name,
      email,
      password,
    );
    return newUser;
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
    console.log('here is user', password);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      console.log(await bcrypt.compare(password, user.password));
      const isMatch = await bcrypt.compare(
        password.trim(),
        user.password.trim(),
      );
      console.log('Trimmed Password Comparison:', isMatch);

      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = this.generateAccessToken(
      user._id.toString(),
      user.email,
      user.user_name, // Assuming `user_name` exists in your schema
    );
    const refreshToken = this.generateRefreshToken(user._id.toString());

    // Store refresh token in a secure, httpOnly cookie
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { user, accessToken };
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
        user.user_name, // Assuming this is the username field in your schema
      );

      return { accessToken, user };
    } catch (err) {
      throw new UnauthorizedException('Invalid or expired refresh token');
      console.log(err);
    }
  }

  /**
   * Generates an access token for the user.
   * @param userId ID of the authenticated user
   */
  private generateAccessToken(
    userId: string,
    email: string,
    user_name: string,
  ): string {
    return this.jwtService.sign(
      { sub: userId, email, user_name },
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
        user_name: email.split('@')[0], // Derive username from email
        password: null, // Google users don't have a password
      });
    }
    console.log(user);
    return user;
  }

  async googleAuthCallback(user, res: Response) {
    console.log('Google Profile:', user);
    // Generate JWT access token for the authenticated user
    const accessToken = this.generateAccessToken(
      user.id,
      user.email,
      user.displayName,
    );

    // Set refresh token in cookies
    const refreshToken = this.generateRefreshToken(user.id);
    console.log('token is', refreshToken);
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return { user, accessToken };
  }
}
