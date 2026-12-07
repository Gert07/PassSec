import { DataTypes, Model } from "sequelize"
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize"

export class SecurityLevel extends Model<InferAttributes<SecurityLevel>, InferCreationAttributes<SecurityLevel>> {
    declare ID: CreationOptional<string>
    declare Name: string
    //Turvataseme kirjeldus võib ka puududa
    declare Details: string | null
}

export default function initSecurityLevelModel(sequelize: Sequelize) {
    SecurityLevel.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        Name: { type: DataTypes.STRING, allowNull: false },
        Details: { type: DataTypes.TEXT, allowNull: true }
    }, {
        sequelize,
        modelName: "SecurityLevel",
        tableName: "SecurityLevel",
        timestamps: false
    })
    return SecurityLevel
}
