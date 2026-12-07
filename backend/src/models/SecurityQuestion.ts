import { DataTypes, Model } from "sequelize"
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize"

export class SecurityQuestion extends Model<InferAttributes<SecurityQuestion>, InferCreationAttributes<SecurityQuestion>> {
    declare ID: CreationOptional<string>
    //ERD-s on seos kasutajaga, siin hoiame selle jaoks kasutaja ID-d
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
