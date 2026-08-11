import { findUserById } from "../repository/users.repo";
import { UserNotFoundError } from "../errors";

export class UserService {

    getUserById = async (id: number) => {
        const user = await findUserById(id);
        if (!user) {
            throw UserNotFoundError;
        }
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            systemRole: user.systemRole,
        }
    }
}

export const userService = new UserService();