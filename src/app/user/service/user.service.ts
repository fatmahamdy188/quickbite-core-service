import { findUserById, findUserExistsByPhone, updateUser } from "../repository/users.repo";
import { NothingToUpdateError, PhoneAlreadyTakenError, UserNotFoundError } from "../errors";
import { User } from "../entity/user.entity";
import { UpdateUserDTO } from "../dto/user.dto";

function toPublicUser(user: User) {
    return {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        systemRole: user.systemRole,
    };
}

export class UserService {

    getUserById = async (id: number) => {
        const user = await findUserById(id);
        if (!user) {
            throw UserNotFoundError;
        }
        return toPublicUser(user);
    }

    updateUser = async (id: number, data: UpdateUserDTO) => {
        if (data.name === undefined && data.phone === undefined) {
            throw NothingToUpdateError;
        }

        const existingUser = await findUserById(id);
        if (!existingUser) {
            throw UserNotFoundError;
        }

        if (data.phone !== undefined && data.phone !== existingUser.phone) {
            const taken = await findUserExistsByPhone(data.phone, id);
            if (taken) {
                throw PhoneAlreadyTakenError;
            }
        }

        const user = await updateUser(id, {
            name: data.name,
            phone: data.phone,
        });
        return toPublicUser(user);
    }
}

export const userService = new UserService();
