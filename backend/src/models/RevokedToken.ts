import { DataTypes, Model } from "sequelize"
import type { InferAttributes, InferCreationAttributes, Sequelize } from "sequelize"

export class RevokedToken extends Model<InferAttributes<RevokedToken>, InferCreationAttributes<RevokedToken>> {
    declare ID: string
    declare ExpiresAt: Date
}

export default function initRevokedTokenModel(sequelize: Sequelize) {
    RevokedToken.init({
        //Salvestame ainult tokeni räsi, mitte tokenit ennast
        ID: { type: DataTypes.STRING(64), primaryKey: true, allowNull: false },
        ExpiresAt: { type: DataTypes.DATE, allowNull: false }
    }, {
        sequelize,
        modelName: "RevokedToken",
        tableName: "RevokedTokens",
        timestamps: false,
        indexes: [{ fields: ["ExpiresAt"] }]
    })
    return RevokedToken
}
