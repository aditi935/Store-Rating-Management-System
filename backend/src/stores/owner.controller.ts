import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '../common/roles';
import { StoresService } from './stores.service';

@Controller('owner')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class OwnerController {
  constructor(private stores: StoresService) {}

  @Get('dashboard')
  @Roles(Role.OWNER)
  dashboard(@CurrentUser() user: { id: string }) {
    return this.stores.ownerDashboard(user.id);
  }
}
