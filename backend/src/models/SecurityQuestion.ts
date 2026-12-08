import {
    type CreationOptional, DataTypes,
    type InferAttributes,
    type InferCreationAttributes,
    Model,
    type NonAttribute, type Sequelize
} from "sequelize";
import type {SecurityAnswer} from "./SecurityAnswer.ts";

export class SecurityQuestion extends Model<InferAttributes<SecurityQuestion>,
    InferCreationAttributes<SecurityQuestion>>
{
    declare id: CreationOptional<string>;
    declare question: string;
    declare isActive: CreationOptional<boolean>;
    declare createdAt: CreationOptional<Date>;

    declare securityAnswers?: NonAttribute<SecurityAnswer[]>;
}

export default function InitSecurityQuestionModel(sequelize: Sequelize) {
    SecurityQuestion.init(
        {
            id: {
                type: DataTypes.UUID,
                defaultValue: DataTypes.UUIDV4,
                primaryKey: true,
            },
            question: {
                type: DataTypes.TEXT,
                allowNull: false,
            },
            isActive: {
                type: DataTypes.BOOLEAN,
                allowNull: false,
                defaultValue: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
            },
        },
        {
            sequelize,
            tableName: "SecurityQuestion",
            timestamps: false,
        }
    );

    return SecurityQuestion;
}