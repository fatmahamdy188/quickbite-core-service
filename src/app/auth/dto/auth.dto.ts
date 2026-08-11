import { IsEmail, MinLength, MaxLength, IsString , IsStrongPassword, IsEnum, IsNotEmpty, Length} from "class-validator";
import { SystemRole } from "../../user/enums";

export class RegisterDTO {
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

    @IsEnum(SystemRole)
    role!: SystemRole;
}

export class LoginDTO {
    @IsEmail()
    email!: string;

    @IsString()
    @IsNotEmpty()
    password!: string;
}

export class ForgotPasswordDTO {
    @IsEmail()
    email!: string;
}

export class ResetPasswordDTO {
    @IsEmail()
    email!: string;

    @IsString()
    @Length(6)
    otp!: string;

    @IsStrongPassword({
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
    }, {
        message: 'Password must contain at least one uppercase letter, one lowercase letter, one number',
    })
    newPassword!: string;
}