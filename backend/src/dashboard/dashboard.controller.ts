import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '../common/roles';
import { UsersService } from '../users/users.service';

@Controller('dashboard')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class DashboardController {
  constructor(private users: UsersService) {}

  @Get('stats')
  @Roles(Role.ADMIN)
  stats() {
    return this.users.dashboard();
  }
}
