import { Body, Controller, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { Role } from '../common/roles';
import { CreateRatingDto, SubmitRatingDto } from './dto';
import { RatingsService } from './ratings.service';

@Controller('ratings')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class RatingsController {
  constructor(private ratings: RatingsService) {}

  @Put(':storeId')
  @Roles(Role.USER)
  submit(@CurrentUser() user: { id: string }, @Param('storeId') storeId: string, @Body() dto: SubmitRatingDto) {
    return this.ratings.submit(user.id, storeId, dto);
  }

  @Post()
  @Roles(Role.USER)
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateRatingDto) {
    return this.ratings.submit(user.id, dto.storeId, dto);
  }

  @Patch(':id')
  @Roles(Role.USER)
  update(@CurrentUser() user: { id: string }, @Param('id') id: string, @Body() dto: SubmitRatingDto) {
    return this.ratings.updateByRatingId(user.id, id, dto);
  }
}
