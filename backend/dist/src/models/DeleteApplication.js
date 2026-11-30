import { DataTypes, Model } from "sequelize";
export class DeleteApplication extends Model {
}
export default function initDeleteApplicationModel(sequelize) {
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
    });
    return DeleteApplication;
}
//# sourceMappingURL=DeleteApplication.js.map