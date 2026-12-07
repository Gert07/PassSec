import { DataTypes, Model } from "sequelize"
import type { CreationOptional, InferAttributes, InferCreationAttributes, Sequelize } from "sequelize"

export class DeleteApplication extends Model<InferAttributes<DeleteApplication>, InferCreationAttributes<DeleteApplication>> {
    declare ID: CreationOptional<string>
    declare UserID: string
    //Admin ja töötlemise aeg võivad enne taotluse läbivaatamist puududa
    declare AdminID: string | null
    declare State: string
    declare Reason: string | null
    declare Requested: CreationOptional<Date>
    declare Processed: Date | null
}

export default function initDeleteApplicationModel(sequelize: Sequelize) {
    DeleteApplication.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        UserID: { type: DataTypes.UUID, allowNull: false },
        AdminID: { type: DataTypes.UUID, allowNull: true },
        State: { type: DataTypes.STRING, allowNull: false },
        Reason: { type: DataTypes.TEXT, allowNull: true },
        Requested: { type: DataTypes.DATE, defaultValue: DataTypes.NOW, allowNull: false },
        Processed: { type: DataTypes.DATE, allowNull: true }
    }, {
        sequelize,
        modelName: "DeleteApplication",
        tableName: "DeleteApplications",
        timestamps: false
    })
    return DeleteApplication
}
