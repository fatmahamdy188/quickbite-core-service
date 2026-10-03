import { ForgotPasswordDTO, LoginDTO, RegisterDTO, ResetPasswordDTO } from "../dto/auth.dto";
import { findUserByEmail, findUserById, findUserExistsByEmailOrPhone, updateUserPassword } from "../../user/repository/users.repo";
import { CannotSignUpAsSystemAdmin, IncorrectCredentials, InvalidOTPError, InvalidRefreshTokenError, RestaurantRequiredError, UserAlreadyExistsError } from "../errors";
import { comparePassword, createAccessToken, createRefreshToken, generateOTP, hashOTP, hashPassword, JwtPayload, verifyRefreshToken } from "../utils";
import { SystemRole } from "../../user/enums";
import { createUser } from "../../user/repository/users.repo";
import { createPasswordReset, findPasswordResetByUserId, updatePasswordResetConsumedAt } from "../repository/password-rest.repo";
import { User } from "../../user/entity/user.entity";
import { RestaurantService, restaurantService } from "../../restaurant/service/restaurant.service";
import { db } from "../../../common/knex/knex";

function issueTokens(user: User) {
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.systemRole,
  };
  return {
    accessToken: createAccessToken(payload),
    refreshToken: createRefreshToken(payload),
  };
}

export class AuthService {

  register = async ( data: RegisterDTO) => {

    if (data.role == SystemRole.SYSTEM_ADMIN) {
      throw CannotSignUpAsSystemAdmin;
    }

    // 1. Check if user already exists by email
    const existing = await findUserExistsByEmailOrPhone(data.email, data.phone);

    // 2. If user exist, throw error  
    if (existing) {
      throw UserAlreadyExistsError;
    }

    // 3. Hash password
    const hashedPassword = await hashPassword(data.password);

    // 4. Create user
    const now = new Date();

    const trx = await db.transaction();
    let user;
    let restaurant;
    try {
      user = await createUser({
        email: data.email,
        phone: data.phone,
        name: data.name,
        passwordHash: hashedPassword,
        systemRole: data.role,
        createdAt: now,
        updatedAt: now,
      }, trx);
  
      // Check if the type of user is restaurant, then call the restaurant service to create the restaurant
      if (data.role == SystemRole.RESTAURANT_USER) {
        if (!data.restaurant) {
          throw RestaurantRequiredError;
        }
        restaurant = await restaurantService.create(user.id, data.restaurant, trx);
  
      }
      await trx.commit();
      
    } catch (error) {
      await trx.rollback();
      throw error;
    }



    // 5. Create access token, refresh token
    const { accessToken, refreshToken } = issueTokens(user);

    // 6. Return tokens, and user data
    return {
      message: 'User registered successfully',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        systemRole: user.systemRole,
        createdAt: user.createdAt,
      },
      restaurant,
    };
  }

  login = async ( data: LoginDTO) => {

    // 1. Check if user exists by email
    const user = await findUserByEmail(data.email);

    // 2. If user does not exist, throw error
    if (!user) {
      throw IncorrectCredentials;
    }
    // 3. Compare password
    const match = await comparePassword(data.password, user.passwordHash);  
    if (!match) {
      throw IncorrectCredentials;
    }
    // 4. Generate access token, refresh token
    const { accessToken, refreshToken } = issueTokens(user);
    // 5. Return tokens, and user data
    return {
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        systemRole: user.systemRole,
        createdAt: user.createdAt,
      },
    };
  }

  forgotPassword = async ( data: ForgotPasswordDTO) => {
    // 1. Check if user exists by email
    const user = await findUserByEmail(data.email);
    if (!user) {
      return 
    }
    // 2. Generate an OTP
    const otp = generateOTP();
    // 3. Hash the OTP
    const hashedOTP = hashOTP(otp);
    // 4. Insert the OTP into the database
    await createPasswordReset({
      userId: user.id,
      otpHash: hashedOTP,
      expiresAt: new Date(Date.now() + (1000 * 60 * 10)), // 10 minutes
      createdAt: new Date(),
    });
    // 5. TODO: Send the OTP to the user's email
    console.log(`mocked email sent with OTP: ${otp}`);
  }

  resetPassword = async ( data: ResetPasswordDTO) => {
    // 1. find user
    const user = await findUserByEmail(data.email);
    if (!user) {
      throw InvalidOTPError;
    }

    // 2. find password reset
    const passwordReset = await findPasswordResetByUserId(user.id);
    if (!passwordReset) {
      throw InvalidOTPError;
    }

    // 3. verify otp and expiry date
    const inputOTPHash = hashOTP(data.otp);
    if (inputOTPHash !== passwordReset.otpHash || passwordReset.isExpired()) {  
      throw InvalidOTPError;
    }

    // 4. hash new password
    const hashedPassword = await hashPassword(data.newPassword);

    // 5. update user password
    await updateUserPassword(user.id, hashedPassword);

    // 6. update password reset consumed at
    await updatePasswordResetConsumedAt(passwordReset.id);
  }

  refreshToken = async (refreshToken: string) => {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await findUserById(decoded.userId);
    if (!user) {
      throw InvalidRefreshTokenError;
    }

    return {
      accessToken: createAccessToken({
        userId: user.id,
        email: user.email,
        role: user.systemRole,
      }),
    };
  }
}

// DTO data transfer object
export const authService = new AuthService();