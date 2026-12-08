import {
    type CreationOptional, DataTypes,
    type ForeignKey,
    type InferAttributes,
    type InferCreationAttributes,
    Model, type NonAttribute, type Sequelize
} from "sequelize";
import type {User} from "./User.ts";

export type EncryptionKeyType = "PASSWORD" | "RECOVERY";

export class UserEncryptionKey extends Model<
    InferAttributes<UserEncryptionKey>,
    InferCreationAttributes<UserEncryptionKey>
> {
    declare id: CreationOptional<string>;
    declare userId: ForeignKey<User["id"]>;
    declare keyType: EncryptionKeyType;
    declare wrappedVaultKey: string;
    declare keyVersion: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;

    declare user?: NonAttribute<User>;
}

export default function initUserEncryptionKeyModel (sequelize : Sequelize) {
    UserEncryptionKey.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            userId: {
                type: DataTypes.UUID,
                allowNull: false,
            },
            keyType: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            wrappedVaultKey: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            keyVersion: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 1,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            tableName: "UserEncryptionKeys",
            timestamps: true,
            createdAt: "createdAt",
        }
    );

    return UserEncryptionKey;
}