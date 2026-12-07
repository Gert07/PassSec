import { DataTypes, Model } from "sequelize"
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize"

export class Password extends Model<InferAttributes<Password>, InferCreationAttributes<Password>> {
    declare ID: CreationOptional<string>
    //Seosed kasutaja ja turvatasemega
    declare UserID: string
    declare SecurityLevelID: string
    declare Name: string
    declare WebAddress: string | null
    declare UserName: string
    declare CreatedAt: CreationOptional<Date>
    declare ChangedAt: CreationOptional<Date>
    //Salvestatud parooli räsi ja krüptimismeetod
    declare PasswordHASH: string
    declare StringEncryptionMethod: string
}

export default function initPasswordModel(sequelize: Sequelize) {
    Password.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        UserID: { type: DataTypes.UUID, allowNull: false },
        SecurityLevelID: { type: DataTypes.UUID, allowNull: false },
        Name: { type: DataTypes.STRING, allowNull: false },
        WebAddress: { type: DataTypes.STRING, allowNull: true },
        UserName: { type: DataTypes.STRING, allowNull: false },
        CreatedAt: { type: DataTypes.DATE, allowNull: false },
        ChangedAt: { type: DataTypes.DATE, allowNull: false },
        PasswordHASH: { type: DataTypes.TEXT, allowNull: false },
        StringEncryptionMethod: { type: DataTypes.STRING, allowNull: false }
    }, {
        sequelize,
        modelName: "Password",
        tableName: "Passwords",
        timestamps: true,
        createdAt: "CreatedAt",
        updatedAt: "ChangedAt"
    })
    return Password
}
