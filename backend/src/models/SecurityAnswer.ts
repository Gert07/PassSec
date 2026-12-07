import { DataTypes, Model } from "sequelize"
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize"

export class SecurityAnswer extends Model<InferAttributes<SecurityAnswer>, InferCreationAttributes<SecurityAnswer>> {
    declare ID: CreationOptional<string>
    declare SecurityQuestionID: string
    //ERD-s on seos kasutajaga, siin hoiame selle jaoks kasutaja ID-d
    declare UserID: string
    declare Answer: string
    declare CreatedAt: CreationOptional<Date>
    declare ChangedAt: CreationOptional<Date>
}

export default function initSecurityAnswerModel(sequelize: Sequelize) {
    SecurityAnswer.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        SecurityQuestionID: { type: DataTypes.UUID, allowNull: false },
        UserID: { type: DataTypes.UUID, allowNull: false },
        Answer: { type: DataTypes.TEXT, allowNull: false },
        CreatedAt: { type: DataTypes.DATE, allowNull: false },
        ChangedAt: { type: DataTypes.DATE, allowNull: false }
    }, {
        sequelize,
        modelName: "SecurityAnswer",
        tableName: "SecurityAnswers",
        timestamps: true,
        createdAt: "CreatedAt",
        updatedAt: "ChangedAt"
    })
    return SecurityAnswer
}
