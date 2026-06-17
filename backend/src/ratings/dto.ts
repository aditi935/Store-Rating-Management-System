import { Transform } from 'class-transformer';
import { IsInt, IsUUID, Max, Min } from 'class-validator';

export class SubmitRatingDto {
  @Transform(({ obj, value }) => Number(value ?? obj.rating))
  @IsInt()
  @Min(1)
  @Max(5)
  value: number;
}

export class CreateRatingDto extends SubmitRatingDto {
  @IsUUID()
  storeId: string;
}
