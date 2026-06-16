import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../common/roles';
import { ListingQueryDto } from '../common/validators';
import { Rating } from '../ratings/rating.entity';
import { User } from '../users/user.entity';
import { CreateStoreDto } from './dto';
import { Store } from './store.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store) private stores: Repository<Store>,
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Rating) private ratings: Repository<Rating>,
  ) {}

  async create(dto: CreateStoreDto) {
    const existing = await this.stores.findOne({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Store email already exists');
    let owner: User | null = null;
    if (dto.ownerId) {
      owner = await this.users.findOne({ where: { id: dto.ownerId, role: Role.OWNER } });
      if (!owner) throw new BadRequestException('Owner user not found');
    }
    const store = this.stores.create({ name: dto.name, email: dto.email, address: dto.address, owner });
    await this.stores.save(store);
    return this.presentStore(store);
  }

  async list(query: ListingQueryDto, userId?: string) {
    const qb = this.stores.createQueryBuilder('store').leftJoinAndSelect('store.owner', 'owner');
    if (query.name) qb.andWhere('LOWER(store.name) LIKE LOWER(:name)', { name: `%${query.name}%` });
    if (query.email) qb.andWhere('LOWER(store.email) LIKE LOWER(:email)', { email: `%${query.email}%` });
    if (query.address) qb.andWhere('LOWER(store.address) LIKE LOWER(:address)', { address: `%${query.address}%` });
    const sortMap = { name: 'store.name', email: 'store.email', address: 'store.address' };
    const sortBy = sortMap[query.sortBy as keyof typeof sortMap] || 'store.name';
    qb.orderBy(sortBy, query.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC');
    const stores = await qb.getMany();
    return Promise.all(stores.map((store) => this.presentStore(store, userId)));
  }

  async ownerDashboard(ownerId: string) {
    const store = await this.stores.findOne({ where: { owner: { id: ownerId } } });
    if (!store) return { averageRating: 0, ratings: [] };
    const ratings = await this.ratings.find({ where: { store: { id: store.id } }, relations: ['user'] });
    const averageRating = ratings.length
      ? Number((ratings.reduce((sum, rating) => sum + rating.value, 0) / ratings.length).toFixed(2))
      : 0;
    return {
      store: await this.presentStore(store),
      averageRating,
      ratings: ratings.map((rating) => ({
        id: rating.id,
        value: rating.value,
        user: { id: rating.user.id, name: rating.user.name, email: rating.user.email, address: rating.user.address },
        createdAt: rating.createdAt,
      })),
    };
  }

  async presentStore(store: Store, userId?: string) {
    const row = await this.ratings
      .createQueryBuilder('rating')
      .select('AVG(rating.value)', 'average')
      .addSelect('COUNT(rating.id)', 'count')
      .where('rating.storeId = :storeId', { storeId: store.id })
      .getRawOne<{ average: string | null; count: string }>();
    let userRating: number | null = null;
    if (userId) {
      const rating = await this.ratings.findOne({ where: { user: { id: userId }, store: { id: store.id } } });
      userRating = rating?.value ?? null;
    }
    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      owner: store.owner ? { id: store.owner.id, name: store.owner.name, email: store.owner.email } : null,
      rating: Number(Number(row?.average || 0).toFixed(2)),
      ratingCount: Number(row?.count || 0),
      userRating,
    };
  }

  async findOrFail(id: string) {
    const store = await this.stores.findOne({ where: { id } });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }
}
