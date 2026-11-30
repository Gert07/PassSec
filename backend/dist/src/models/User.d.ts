import { Model } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional, Sequelize } from "sequelize";
export declare class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
    ID: CreationOptional<string>;
    EmailAddress: string;
    Password: string;
    AccountCollection: string | null;
    Role: string;
    PhoneNumber: string | null;
    CreatedAt: CreationOptional<Date>;
    ChangedAt: CreationOptional<Date>;
}
export default function initUserModel(sequelize: Sequelize): typeof User;
//# sourceMappingURL=User.d.ts.map