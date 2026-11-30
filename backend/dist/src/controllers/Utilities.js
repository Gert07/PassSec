import bcrypt from "bcrypt";
const Utilities = {
    hashPassword(password) {
        return bcrypt.hash(password, 12);
    },
    verifyPassword(password, hash) {
        return bcrypt.compare(password, hash);
    }
};
export default Utilities;
//# sourceMappingURL=Utilities.js.map