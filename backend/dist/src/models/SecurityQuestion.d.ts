import { Model } from "sequelize";
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize";
export declare class SecurityQuestion extends Model<InferAttributes<SecurityQuestion>, InferCreationAttributes<SecurityQuestion>> {
    ID: CreationOptional<string>;
    UserID: string;
    Question: string;
}
export default function initSecurityQuestionModel(sequelize: Sequelize): typeof SecurityQuestion;
//# sourceMappingURL=SecurityQuestion.d.ts.map