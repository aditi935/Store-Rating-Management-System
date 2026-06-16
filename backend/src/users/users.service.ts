import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { ListingQueryDto } from '../common/validators';
import { Rating } from '../ratings/rating.entity';
import { Store } from '../stores/store.entity';
import { User } from './user.entity';
import { CreateUserDto } from './dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Store) private stores: Repository<Store>,
    @InjectRepository(Rating) private ratings: Repository<Rating>,
  ) {}

  async create(dto: CreateUserDto) {
    const existing = await this.users.findOne({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already exists');
    const user = this.users.create({
      name: dto.name,
      email: dto.email,
      address: dto.address,
      role: dto.role,
      passwordHash: await bcrypt.hash(dto.password, 10),
    });
    await this.users.save(user);
    return this.presentUser(user);
  }

  async list(query: ListingQueryDto) {
    const qb = this.users.createQueryBuilder('user');
    if (query.name) qb.andWhere('LOWER(user.name) LIKE LOWER(:name)', { name: `%${query.name}%` });
    if (query.email) qb.andWhere('LOWER(user.email) LIKE LOWER(:email)', { email: `%${query.email}%` });
    if (query.address) qb.andWhere('LOWER(user.address) LIKE LOWER(:address)', { address: `%${query.address}%` });
    if (query.role) qb.andWhere('user.role = :role', { role: query.role });
    const sortMap = { name: 'user.name', email: 'user.email', address: 'user.address', role: 'user.role' };
    const sortBy = sortMap[query.sortBy as keyof typeof sortMap] || 'user.name';
    qb.orderBy(sortBy, query.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC');
    const users = await qb.getMany();
    return Promise.all(users.map((user) => this.presentUserWithRating(user)));
  }

  async detail(id: string) {
    const user = await this.users.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.presentUserWithRating(user);
  }

  async dashboard() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.users.count(),
      this.stores.count(),
      this.ratings.count(),
    ]);
    return { totalUsers, totalStores, totalRatings };
  }

  presentUser(user: User) {
    return { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role };
  }

  async presentUserWithRating(user: User) {
    const data: Record<string, unknown> = this.presentUser(user);
    const ownedStores = await this.stores.find({ where: { owner: { id: user.id } } });
    if (ownedStores.length) {
      const averages = await Promise.all(ownedStores.map(async (store) => {
        const row = await this.ratings
          .createQueryBuilder('rating')
          .select('AVG(rating.value)', 'average')
          .where('rating.storeId = :storeId', { storeId: store.id })
          .getRawOne<{ average: string | null }>();
        return Number(row?.average || 0);
      }));
      data.rating = averages.length ? Number((averages.reduce((a, b) => a + b, 0) / averages.length).toFixed(2)) : 0;
    }
    return data;
  }
}
