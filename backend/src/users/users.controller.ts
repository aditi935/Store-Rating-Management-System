import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from '../auth/auth.service';
import { CurrentUser } from '../auth/current-user.decorator';
import { UpdatePasswordDto } from '../auth/dto';
import { Role } from '../common/roles';
import { ListingQueryDto } from '../common/validators';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateUserDto } from './dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UsersController {
  constructor(private users: UsersService, private auth: AuthService) {}

  @Get('dashboard')
  @Roles(Role.ADMIN)
  dashboard() {
    return this.users.dashboard();
  }

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN)
  list(@Query() query: ListingQueryDto) {
    return this.users.list(query);
  }

  @Get(':id')
  @Roles(Role.ADMIN)
  detail(@Param('id') id: string) {
    return this.users.detail(id);
  }

  @Patch('me/password')
  @Roles(Role.USER, Role.OWNER)
  updateOwnPassword(@CurrentUser() user: { id: string }, @Body() dto: UpdatePasswordDto) {
    return this.auth.updatePassword(user.id, dto);
  }
}
