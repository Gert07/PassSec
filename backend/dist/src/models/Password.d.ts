import { Model } from "sequelize";
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize";
export declare class Password extends Model<InferAttributes<Password>, InferCreationAttributes<Password>> {
    ID: CreationOptional<string>;
    UserID: string;
    SecurityLevelID: string;
    Name: string;
    WebAddress: string | null;
    UserName: string;
    CreatedAt: CreationOptional<Date>;
    ChangedAt: CreationOptional<Date>;
    PasswordHASH: string;
    StringEncryptionMethod: string;
}
export default function initPasswordModel(sequelize: Sequelize): typeof Password;
//# sourceMappingURL=Password.d.ts.map