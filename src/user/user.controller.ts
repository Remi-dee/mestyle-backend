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
  NotFoundException,
} from '@nestjs/common';
import { UserService } from './user.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // @Post()
  // create(@Body() createUserDto: CreateUserDto) {
  //   return this.userService.create(createUserDto);
  // }

  // @Get()
  // findAll() {
  //   return this.userService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.userService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
  //   return this.userService.update(+id, updateUserDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.userService.remove(+id);
  // }
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  async getCurrentUserProfile(@Req() req: Request) {
    const userId = req['user'].sub;
    return this.userService.getUserProfile(userId);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  async updateCurrentUserProfile(
    @Req() req: Request,
    @Body() dto: UpdateProfileDto,
  ) {
    const userId = req['user'].sub;
    return this.userService.updateProfile(userId, dto);
  }

  // @Get(':id')
  // async getUserProfile(@Param('id') userId: string) {
  //   return this.userService.getUserProfile(userId);
  // }

  @Get(':id')
  async getUserById(@Param('id') userId: string) {
    const user = await this.userService.getUserProfile(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return { user: this.filterPublicData(user) };
  }

  private filterPublicData(user: any) {
    // Return only public profile information
    const { email, username } = user;
    return { username, email };
  }
}
