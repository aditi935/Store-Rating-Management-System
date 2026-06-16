import 'reflect-metadata';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import { Role } from './common/roles';
import { Rating } from './ratings/rating.entity';
import { Store } from './stores/store.entity';
import { User } from './users/user.entity';

dotenv.config();

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'store_ratings',
  entities: [User, Store, Rating],
  synchronize: true,
});

async function upsertUser(email: string, data: Partial<User> & { password: string }) {
  const repo = dataSource.getRepository(User);
  let user = await repo.findOne({ where: { email } });
  if (!user) user = repo.create();
  user.name = data.name!;
  user.email = email;
  user.address = data.address!;
  user.role = data.role!;
  user.passwordHash = await bcrypt.hash(data.password, 10);
  return repo.save(user);
}

async function upsertStore(email: string, data: Partial<Store>) {
  const repo = dataSource.getRepository(Store);
  let store = await repo.findOne({ where: { email } });
  if (!store) store = repo.create();
  store.name = data.name!;
  store.email = email;
  store.address = data.address!;
  store.owner = data.owner || null;
  return repo.save(store);
}

async function seed() {
  await dataSource.initialize();
  const ratingRepo = dataSource.getRepository(Rating);

  const admin = await upsertUser('admin@example.com', {
    name: 'Primary System Administrator',
    address: 'Administration Office, Central Business District',
    password: 'Admin@123',
    role: Role.ADMIN,
  });
  const owner = await upsertUser('owner@example.com', {
    name: 'Verified Store Owner Account',
    address: 'Owner Residence, Market Street, City Center',
    password: 'Owner@123',
    role: Role.OWNER,
  });
  const user = await upsertUser('user@example.com', {
    name: 'Regular Platform User Account',
    address: 'Customer Apartment, Lake View Road, Metro City',
    password: 'User@123',
    role: Role.USER,
  });

  const storeA = await upsertStore('freshmart@example.com', {
    name: 'Freshmart Daily Grocery Store',
    address: '22 Market Street, City Center',
    owner,
  });
  const storeB = await upsertStore('booknook@example.com', {
    name: 'Book Nook Reading Supplies',
    address: '18 Library Avenue, Knowledge Park',
  });

  const existing = await ratingRepo.findOne({ where: { user: { id: user.id }, store: { id: storeA.id } } });
  if (!existing) await ratingRepo.save(ratingRepo.create({ user, store: storeA, value: 4 }));

  await dataSource.destroy();
  console.log('Seed complete');
  console.log('Admin: admin@example.com / Admin@123');
  console.log('Owner: owner@example.com / Owner@123');
  console.log('User: user@example.com / User@123');
}

seed().catch(async (error) => {
  console.error(error);
  if (dataSource.isInitialized) await dataSource.destroy();
  process.exit(1);
});
