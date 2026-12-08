import {
    type CreationOptional,
    DataTypes,
    type InferAttributes,
    type InferCreationAttributes,
    Model,
    type Sequelize
} from "sequelize";


export class AccountCollection extends Model<InferAttributes<AccountCollection>, InferCreationAttributes<AccountCollection>> {
    declare ID: CreationOptional<string>;
    declare Username: string | null;
    declare EmailAddress: string;
    declare PasswordHash: string;
    declare WebsiteURL: string | null;
    declare CreatedAt: CreationOptional<Date>;
    declare UpdatedAt: CreationOptional<Date>;
    declare StringEncryptionMethod: string;
}

export default function initAccountCollectionModel(sequelize: Sequelize) {
    AccountCollection.init({
        ID: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true,
            allowNull: false
        },
        Username: {
            type: DataTypes.STRING,
            allowNull: true
        },
        EmailAddress: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        PasswordHash: {
            type: DataTypes.STRING,
            allowNull: false
        },
        WebsiteURL:{
            type: DataTypes.STRING,
            allowNull: true
        },
        StringEncryptionMethod:{
            type: DataTypes.STRING,
            allowNull: false
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        UpdatedAt: {
            type: DataTypes.DATE,
            allowNull: false
        }

    }, {
        sequelize,
        modelName: "AccountCollection",
        tableName: "AccountCollection",
        timestamps: true,
        createdAt: "CreatedAt",
        updatedAt: "UpdatedAt",
    })

    return AccountCollection;
}
