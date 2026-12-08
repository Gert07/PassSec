import {
    type CreationOptional,
    DataTypes,
    type InferAttributes,
    type InferCreationAttributes,
    Model,
    type Sequelize
} from "sequelize";

export class AccountCollection extends Model<InferAttributes<AccountCollection>, InferCreationAttributes<AccountCollection>> {
    declare id: CreationOptional<string>;
    declare username: string | null;
    declare emailAddress: string;
    declare passwordHash: string;
    declare websiteURL: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare stringEncryptionMethod: string;
}

export default function initAccountCollectionModel(sequelize: Sequelize) {
    AccountCollection.init({
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
            allowNull: false
        },
        username: {
            type: DataTypes.STRING,
            allowNull: true
        },
        emailAddress: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        passwordHash: {
            type: DataTypes.STRING,
            allowNull: false
        },
        websiteURL: {
            type: DataTypes.STRING,
            allowNull: true
        },
        stringEncryptionMethod:{
            type: DataTypes.STRING,
            allowNull: false
        },
        createdAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        updatedAt: {
            type: DataTypes.DATE,
            allowNull: false
        }
    }, {
        sequelize,
        modelName: "AccountCollection",
        tableName: "AccountCollection",
        timestamps: true,
        createdAt: "createdAt",
        updatedAt: "updatedAt",
    })

    return AccountCollection;
}
