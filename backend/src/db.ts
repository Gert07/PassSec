import { Sequelize } from "sequelize"

//modelpaths
import UserModel from "./models/User.ts";
import PasswordModel from "./models/Password.ts";
import SecurityLevelModel from "./models/SecurityLevel.ts";
import SecurityAnswerModel from "./models/SecurityAnswer.ts";
import SecurityQuestionModel from "./models/SecurityQuestion.ts";
import AccountCollectionModel from "./models/AccountCollection.ts";
import DeleteApplicationModel from "./models/DeleteApplication.ts";
import UserEncryptionKeyModel from "./models/UserEncryptionKey.ts";

// Andmebaasi seaded tulevad .env failist
const sequelize = new Sequelize(
    process.env.DB_NAME!,
    process.env.DB_USERNAME!,
    process.env.DB_PASSWORD!,
    {
        host: process.env.DB_HOSTNAME!,
        dialect: "mariadb",
        logging: console.log
    }
)

// andmebaasiühendus
const connect = async (): Promise<void> => {
    try {
        await sequelize.authenticate();
        console.log("Connection established")
    } catch (error){
        console.error("db connection error", error)
        throw error
    }
}

// Mudelite registreerimine
const _User = UserModel(sequelize)
const _AccountCollections = AccountCollectionModel(sequelize)
const _Password = PasswordModel(sequelize)
const _SecurityQuestion = SecurityQuestionModel(sequelize)
const _SecurityAnswer = SecurityAnswerModel(sequelize)
const _SecurityLevel = SecurityLevelModel(sequelize)
const _AccountCollection = AccountCollectionModel(sequelize)
const _DeleteApplication = DeleteApplicationModel(sequelize)
const _UserEncryptionKey = UserEncryptionKeyModel(sequelize);

// Kasutaja ja paroolid
_User.hasMany(_Password, { foreignKey: "userId", as: "UserPasswords" });
_Password.belongsTo(_User, { foreignKey: "userId", as: "User" });

// Turvatase ja paroolid
_SecurityLevel.hasMany(_Password, { foreignKey: "securityLevelID", as: "LevelPasswords" });
_Password.belongsTo(_SecurityLevel, { foreignKey: "SecurityLevelID", as: "SecurityLevel" });

// Turvaküsimused ja vastused (ERD-s seotakse kasutajaga SecurityAnswers kaudu)
// Kasutajale kuuluvad turvaküsimused ja -vastused
_User.hasMany(_SecurityQuestion, {
    foreignKey: "userId",
    as: "SecurityQuestions",
    onDelete: "CASCADE",
});
_SecurityQuestion.belongsTo(_User, {
    foreignKey: "userId",
    as: "User",
    onDelete: "CASCADE",
});

_User.hasMany(_SecurityAnswer, { foreignKey: "userId", as: "SecurityAnswers" });
_SecurityAnswer.belongsTo(_User, { foreignKey: "userId", as: "User" });

_SecurityQuestion.hasMany(_SecurityAnswer, {
    foreignKey: "securityQuestionId",
    as: "SecurityAnswers",
});
_SecurityAnswer.belongsTo(_SecurityQuestion, {
    foreignKey: "securityQuestionId",
    as: "SecurityQuestion",
});

//Kustutamistaotlusel on taotleja ja soovi korral taotlust töötlev admin
_User.hasMany(_DeleteApplication, { foreignKey: "UserID", as: "DeleteApplications" });
_DeleteApplication.belongsTo(_User, { foreignKey: "UserID", as: "User" });
_User.hasMany(_DeleteApplication, { foreignKey: "AdminID", as: "ProcessedApplications" });
_DeleteApplication.belongsTo(_User, { foreignKey: "AdminID", as: "Admin" });

// Kasutaja krüpteerimine
_User.hasMany(_UserEncryptionKey, { foreignKey: "UserID", as: "EncryptionKeys" });
_UserEncryptionKey.belongsTo(_User, { foreignKey: "UserID", as: "User" });


const db = {
    Sequelize, sequelize,
    users: _User,
    passwords: _Password,
    securityQuestions: _SecurityQuestion,
    securityAnswers: _SecurityAnswer,
    securityLevels: _SecurityLevel,
    deleteApplications: _DeleteApplication,
    // revokedTokens: _RevokedToken,
    accountCollections: _AccountCollection,
}

const sync = async(): Promise<void> => {
    //Viime andmebaasi tabelid mudelitega vastavusse
    await sequelize.sync({alter:true})
    console.log("Synchronization complete")
}

export {db, sync, connect}
