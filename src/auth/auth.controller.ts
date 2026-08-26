import {
  Controller,
  Post,
  Body,
  Res,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  Next,
  Get,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Throttle } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { Response, Request } from 'express';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from '../user/schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import ErrorHandler from 'src/utils/ErrorHandler';
import { GoogleAuthGuard } from './guards/google-auth/google-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Registers a new user with username, email, and password.
   * @param username User's username
   * @param email User's email
   * @param password User's password
   * @param res Express response object to set the refresh token
   */
  @Post('register')
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) // 5 signups/min per IP
  @ApiOperation({
    summary: 'Register a new user with username, email, and password',
  })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({
    status: 201,
    description: 'Successfully registered',
    schema: {
      example: {
        message: 'User registered successfully',
        status: 'success',
        data: {
          user: {
            username: 'JohnDoe',
            email: 'johndoe@example.com',
          },
        },
      },
    },
  })
  async register(
    @Body() registerDto: RegisterDto,
    @Res() res: Response,
    @Next() next,
  ) {
    try {
      const { username, email, password } = registerDto;
      const user = await this.authService.register(username, email, password);

      return res.status(201).json({
        message: 'User registered successfully',
        status: 'success',
        data: { user },
      });
    } catch (error: any) {
      if (error instanceof ErrorHandler) {
        return res.status(HttpStatus.NOT_FOUND).json({
          message: error.message,
        });
      } else {
        return next(new ErrorHandler(error.message, 400));
      }
    }
  }

  /**
   * Logs in a user with email and password and sends back the access token.
   * @param email User's email
   * @param password User's password
   * @param res Express response object to set the refresh token
   */
  @Post('login')
  @Throttle({ default: { limit: 10, ttl: 60_000 } }) // 10 login attempts/min per IP
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiBody({ type: User })
  @ApiResponse({
    status: 200,
    description: 'Successfully logged in',
    schema: {
      example: {
        message: 'Successfully logged in',
        status: 'success',
        data: { accessToken: 'jwt-access-token' },
      },
    },
  })
  async login(@Body() loginDto: LoginDto, @Res() res: Response) {
    const { email, password } = loginDto;
    const data = await this.authService.login(email, password, res);
    return res.json({
      message: 'Successfully logged in',
      status: 'success',
      data,
    });
  }

  /**
   * Logs out the user by clearing the refresh token cookie.
   */
  @Post('logout')
  @ApiOperation({ summary: 'Logout and clear refresh token' })
  @ApiResponse({
    status: 200,
    description: 'Successfully logged out',
    schema: {
      example: {
        message: 'Successfully logged out',
        status: 'success',
      },
    },
  })
  async logout(@Res() res: Response) {
    await this.authService.logout(res);
    return res.status(HttpStatus.OK).json({
      message: 'Successfully logged out',
      status: 'success',
    });
  }

  /**
   * Refreshes the access token using the refresh token.
   * @param refreshToken The refresh token stored in the cookie
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiBody({ type: String })
  @ApiResponse({
    status: 200,
    description: 'Successfully refreshed access token',
    schema: {
      example: {
        message: 'Access token refreshed successfully',
        status: 'success',
        data: { accessToken: 'new-jwt-access-token' },
      },
    },
  })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.['refresh_token'];
    const { accessToken } = await this.authService.refreshAccessToken(
      refreshToken,
      res,
    );
    return {
      message: 'Access token refreshed successfully',
      status: 'success',
      data: { accessToken },
    };
  }

  /**
   * Protects routes with JWT authentication guard.
   */
  @Post('protected')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Protected route' })
  @ApiResponse({
    status: 200,
    description: 'Access granted to protected route',
    schema: {
      example: {
        message: 'You have access to the protected route',
        status: 'success',
        user: { id: '123', username: 'john_doe' },
      },
    },
  })
  async protectedRoute(@Req() req: Request) {
    return {
      message: 'You have access to the protected route',
      status: 'success',
      user: req.user,
    };
  }

  @UseGuards(GoogleAuthGuard)
  @Get('google/login')
  googleLogin() {}

  @UseGuards(GoogleAuthGuard)
  @Get('google/callback')
  async googleAuthCallback(@Req() req, @Res() res: Response) {
    const user = req.user;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

    // Cookies are set inside googleAuthCallback; don't leak the token in the URL.
    await this.authService.googleAuthCallback(user, res);
    res.redirect(`${frontendUrl}/dashboard`);
  }
}
