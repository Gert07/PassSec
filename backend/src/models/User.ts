import { DataTypes, Model } from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional, Sequelize } from "sequelize";

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
    declare ID: CreationOptional<string>;
    declare EmailAddress: string;
    // Store the password hash in the ERD's Password column.
    declare Password: string;
    declare AccountCollection: string | null;
    declare Role: string;
    declare PhoneNumber: string | null;

    // Sequelize manages these timestamps automatically.
    declare CreatedAt: CreationOptional<Date>;
    declare ChangedAt: CreationOptional<Date>;
}

export default function initUserModel(sequelize: Sequelize) {
    User.init({
        ID: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
            primaryKey: true
        },
        EmailAddress: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        Password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        AccountCollection: {
            type: DataTypes.STRING,
            allowNull: true
        },
        Role: {
            type: DataTypes.STRING,
            allowNull: false
        },
        PhoneNumber: {
            type: DataTypes.STRING,
            allowNull: true
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        ChangedAt: {
            type: DataTypes.DATE,
            allowNull: false
        }
    },
    {
        sequelize,
        modelName: "User",
        tableName: "User",
        timestamps: true,
        createdAt: "CreatedAt",
        updatedAt: "ChangedAt"
    });

    return User;
}
