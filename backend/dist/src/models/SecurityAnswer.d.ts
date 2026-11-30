import { Model } from "sequelize";
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize";
export declare class SecurityAnswer extends Model<InferAttributes<SecurityAnswer>, InferCreationAttributes<SecurityAnswer>> {
    ID: CreationOptional<string>;
    SecurityQuestionID: string;
    UserID: string;
    Answer: string;
    CreatedAt: CreationOptional<Date>;
    ChangedAt: CreationOptional<Date>;
}
export default function initSecurityAnswerModel(sequelize: Sequelize): typeof SecurityAnswer;
//# sourceMappingURL=SecurityAnswer.d.ts.map