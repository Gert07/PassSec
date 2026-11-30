import { DataTypes, Model } from "sequelize";
export class SecurityLevel extends Model {
}
export default function initSecurityLevelModel(sequelize) {
    SecurityLevel.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        Name: { type: DataTypes.STRING, allowNull: false },
        Details: { type: DataTypes.TEXT, allowNull: true }
    }, {
        sequelize,
        modelName: "SecurityLevel",
        tableName: "SecurityLevel",
        timestamps: false
    });
    return SecurityLevel;
}
//# sourceMappingURL=SecurityLevel.js.map