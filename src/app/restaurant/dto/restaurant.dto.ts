import {
    IsEmail,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsString,
    IsStrongPassword,
    MaxLength,
    MinLength,
    ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { RestaurantStatus } from "../enums";

export class CreateRestaurantOwnerDTO {
    @IsEmail()
    email!: string;

    @MinLength(10)
    @MaxLength(11)
    phone!: string;

    @IsString()
    @MinLength(1)
    name!: string;

    @IsString()
    @IsStrongPassword({
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
    }, {
        message: 'Password must contain at least one uppercase letter, one lowercase letter, one number',
    })
    password!: string;
}

export class CreateRestaurantDTO {
    @ValidateNested()
    @Type(() => CreateRestaurantOwnerDTO)
    @IsNotEmpty()
    owner!: CreateRestaurantOwnerDTO;

    @IsString()
    @MinLength(1)
    name!: string;

    @IsOptional()
    @IsString()
    logoUrl?: string;

    @IsString()
    @MinLength(1)
    primaryCountry!: string;
}

export class UpdateRestaurantDTO {
    @IsOptional()
    @IsString()
    @MinLength(1)
    name?: string;

    @IsOptional()
    @IsString()
    logoUrl?: string;

    @IsOptional()
    @IsString()
    @MinLength(1)
    primaryCountry?: string;
}

export class UpdateRestaurantStatusDTO {
    @IsEnum(RestaurantStatus)
    status!: RestaurantStatus;
}
