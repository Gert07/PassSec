import { DataTypes, Model } from "sequelize";
export class Password extends Model {
}
export default function initPasswordModel(sequelize) {
    Password.init({
        ID: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true, allowNull: false },
        UserID: { type: DataTypes.UUID, allowNull: false },
        SecurityLevelID: { type: DataTypes.UUID, allowNull: false },
        Name: { type: DataTypes.STRING, allowNull: false },
        WebAddress: { type: DataTypes.STRING, allowNull: true },
        UserName: { type: DataTypes.STRING, allowNull: false },
        CreatedAt: { type: DataTypes.DATE, allowNull: false },
        ChangedAt: { type: DataTypes.DATE, allowNull: false },
        PasswordHASH: { type: DataTypes.TEXT, allowNull: false },
        StringEncryptionMethod: { type: DataTypes.STRING, allowNull: false }
    }, {
        sequelize,
        modelName: "Password",
        tableName: "Passwords",
        timestamps: true,
        createdAt: "CreatedAt",
        updatedAt: "ChangedAt"
    });
    return Password;
}
//# sourceMappingURL=Password.js.map