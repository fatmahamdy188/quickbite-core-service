import { validate } from "class-validator";
import { AppError } from "../error/AppError";

export async function validateBody <T extends object>(cls: new () => T, body: unknown): Promise<T> {

    const instance = Object.assign(new cls(), body); // dto: { email, phone, password }, body: { email, phone, systemrole }
    const errors = await validate(instance, { whitelist: true });
    
    if (errors.length > 0) {
        const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}));
        throw new AppError(messages.join('\n'), 400);
    }

    return instance;
}

    