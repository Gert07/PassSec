import { DataTypes, Model } from "sequelize";
export class User extends Model {
}
export default function initUserModel(sequelize) {
    User.init({
        ID: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            allowNull: false,
            primaryKey: true
        },
        EmailAddress: {
            type: DataTypes.STRING,
            allowNull: false
        },
        Password: {
            type: DataTypes.STRING,
            allowNull: false
        },
        AccountCollection: {
            type: DataTypes.STRING,
            allowNull: true
        },
        Role: {
            type: DataTypes.STRING,
            allowNull: false
        },
        PhoneNumber: {
            type: DataTypes.STRING,
            allowNull: true
        },
        CreatedAt: {
            type: DataTypes.DATE,
            allowNull: false
        },
        ChangedAt: {
            type: DataTypes.DATE,
            allowNull: false
        }
    }, {
        sequelize,
        modelName: "User",
        tableName: "User",
        timestamps: true,
        createdAt: "CreatedAt",
        updatedAt: "ChangedAt"
    });
    return User;
}
//# sourceMappingURL=User.js.map