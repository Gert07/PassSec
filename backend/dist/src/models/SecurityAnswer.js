import { DataTypes, Model } from "sequelize";
export class SecurityAnswer extends Model {
}
export default function initSecurityAnswerModel(sequelize) {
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
    });
    return SecurityAnswer;
}
//# sourceMappingURL=SecurityAnswer.js.map