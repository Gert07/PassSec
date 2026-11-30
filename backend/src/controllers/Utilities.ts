import bcrypt from "bcrypt";

const Utilities = {
    hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 12)
    },
    verifyPassword(password: string, hash: string): Promise<boolean> {
        return bcrypt.compare(password, hash)
    }
}

export default Utilities
