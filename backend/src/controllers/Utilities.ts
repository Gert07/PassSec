import bcrypt from "bcrypt";
import type { Request } from "express";
import type { User } from "../models/User.ts";

export function publicUser(user: User): {
    ID: string;
    EmailAddress: string;
    Role: string;
    AccountCollection: string | null;
    PhoneNumber: string | null;
} {
    return {
        ID: user.ID,
        EmailAddress: user.EmailAddress,
        Role: user.Role,
        AccountCollection: user.AccountCollection,
        PhoneNumber: user.PhoneNumber
    }
}

const Utilities = {
    hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 12)
    },
    verifyPassword(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash)
    },
    getBaseURL(req: Request): string {
        return `${req.protocol}://${req.get("host")}`
    }
}

export default Utilities
