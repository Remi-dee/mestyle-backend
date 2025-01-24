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
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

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
    console.log('our user is', req['user']);
    const userId = req['user'].sub;
    console.log('our user is', req['user'], userId);
    const user = await this.userService.getUserProfile(userId);
    console.log(user);
    return user;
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
    const { email, user_name } = user;
    return { user_name, email };
  }
}
