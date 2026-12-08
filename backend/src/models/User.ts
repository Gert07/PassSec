import {DataTypes, Model, type NonAttribute} from "sequelize";
import type { InferAttributes, InferCreationAttributes, CreationOptional, Sequelize } from "sequelize";
import type {Password} from "./Password.ts";
import type {SecurityAnswer} from "./SecurityAnswer.ts";

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
    //Kasutaja ID ja konto põhiandmed
    declare ID: CreationOptional<string>;
    declare EmailAddress: string;
    //ERD Password väljas hoiame parooli räsi
    declare Password: string;
    declare AccountCollection: string | null;
    declare Role: string;
    declare PhoneNumber: string | null;
    declare KeyVersion: CreationOptional<number>;

    //Süsteemi väljad, tekivad ja uuenevad automaatselt
    declare CreatedAt: CreationOptional<Date>;
    declare ChangedAt: CreationOptional<Date>;

    // Turvaga seotud asjad
    declare Passwords?: NonAttribute<Password[]>;
    declare SecurityAnswers?: NonAttribute<SecurityAnswer[]>;
    // declare DeleteApplications?: NonAttribute<DeleteApplication[]>;
    // declare ProcessedApplications?: NonAttribute<DeleteApplication[]>;
    // declare EncryptionKeys?: NonAttribute<UserEncryptionKey[]>;
}

export default function initUserModel(sequelize: Sequelize) {
    User.init(
        {
            ID: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
                allowNull: false,
            },
            EmailAddress: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true,
            },
            Password: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            AccountCollection: {
                type: DataTypes.STRING(255),
                allowNull: true,
            },
            Role: {
                type: DataTypes.STRING(50),
                allowNull: false,
                defaultValue: "USER",
            },
            PhoneNumber: {
                type: DataTypes.STRING(50),
                allowNull: true,
            },
            KeyVersion: {
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 1,
            },
            CreatedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
            ChangedAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            tableName: "User",
            timestamps: false,
        }
    );

    return User;
}
