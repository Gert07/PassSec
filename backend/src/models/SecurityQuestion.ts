import { DataTypes, Model } from "sequelize"
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize"

export class SecurityQuestion extends Model<InferAttributes<SecurityQuestion>, InferCreationAttributes<SecurityQuestion>> {
    declare ID: CreationOptional<string>
    // The ERD draws User -> SecurityQuestions without listing its foreign key.
    declare UserID: string
    declare Question: string
}

export default function initSecurityQuestionModel(sequelize: Sequelize) {
    SecurityQuestion.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        UserID: { type: DataTypes.UUID, allowNull: false },
        Question: { type: DataTypes.STRING, allowNull: false }
    }, {
        sequelize,
        modelName: "SecurityQuestion",
        tableName: "SecurityQuestions",
        timestamps: false
    })
    return SecurityQuestion
}
