import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '../common/roles';
import { ListingQueryDto } from '../common/validators';
import { CreateStoreDto } from './dto';
import { StoresService } from './stores.service';

@Controller('stores')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class StoresController {
  constructor(private stores: StoresService) {}

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateStoreDto) {
    return this.stores.create(dto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.USER)
  list(@Query() query: ListingQueryDto, @CurrentUser() user: { id: string; role: Role }) {
    return this.stores.list(query, user.role === Role.USER ? user.id : undefined);
  }

  @Get('owner/dashboard')
  @Roles(Role.OWNER)
  ownerDashboard(@CurrentUser() user: { id: string }) {
    return this.stores.ownerDashboard(user.id);
  }
}
