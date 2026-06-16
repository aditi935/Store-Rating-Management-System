import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { Role } from '../common/roles';
import { UserFieldsDto } from '../common/validators';

export class CreateUserDto extends UserFieldsDto {
  @IsEnum(Role)
  role: Role;
}

export class CreateStoreOwnerDto extends UserFieldsDto {
  @IsOptional()
  @IsUUID()
  storeId?: string;
}
