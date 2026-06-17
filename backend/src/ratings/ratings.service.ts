import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StoresService } from '../stores/stores.service';
import { User } from '../users/user.entity';
import { SubmitRatingDto } from './dto';
import { Rating } from './rating.entity';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating) private ratings: Repository<Rating>,
    @InjectRepository(User) private users: Repository<User>,
    private stores: StoresService,
  ) {}

  async submit(userId: string, storeId: string, dto: SubmitRatingDto) {
    const [user, store] = await Promise.all([
      this.users.findOneByOrFail({ id: userId }),
      this.stores.findOrFail(storeId),
    ]);
    let rating = await this.ratings.findOne({ where: { user: { id: userId }, store: { id: storeId } } });
    if (!rating) rating = this.ratings.create({ user, store });
    rating.value = dto.value;
    await this.ratings.save(rating);
    return { message: 'Rating saved', rating: await this.stores.presentStore(store, userId) };
  }

  async updateByRatingId(userId: string, ratingId: string, dto: SubmitRatingDto) {
    const rating = await this.ratings.findOneOrFail({
      where: { id: ratingId, user: { id: userId } },
      relations: ['store'],
    });
    rating.value = dto.value;
    await this.ratings.save(rating);
    return { message: 'Rating updated', rating: await this.stores.presentStore(rating.store, userId) };
  }
}
