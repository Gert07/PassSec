import { DataTypes, Model } from "sequelize";
export class SecurityQuestion extends Model {
}
export default function initSecurityQuestionModel(sequelize) {
    SecurityQuestion.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        UserID: { type: DataTypes.UUID, allowNull: false },
        Question: { type: DataTypes.STRING, allowNull: false }
    }, {
        sequelize,
        modelName: "SecurityQuestion",
        tableName: "SecurityQuestions",
        timestamps: false
    });
    return SecurityQuestion;
}
//# sourceMappingURL=SecurityQuestion.js.map