import { Sequelize } from "sequelize"

//modelpaths
import UserModel from "./models/User.ts"
import PasswordModel from "./models/Password.ts"
import SecurityQuestionModel from "./models/SecurityQuestion.ts"
import SecurityAnswerModel from "./models/SecurityAnswer.ts"
import SecurityLevelModel from "./models/SecurityLevel.ts"
import DeleteApplicationModel from "./models/DeleteApplication.ts"
import RevokedTokenModel from "./models/RevokedToken.ts"
import AccountCollectionModel from "./models/AccountCollection.ts";

//Andmebaasi seaded tulevad .env failist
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

//andmebaasiühendus
const connect = async (): Promise<void> => {
    try{
        await sequelize.authenticate();
        console.log("Connection established")
    } catch (error){
        console.log("db connection error", error)
        throw error
    }
}

//mudeli registratsioon
const _User = UserModel(sequelize)
const _Password = PasswordModel(sequelize)
const _SecurityQuestion = SecurityQuestionModel(sequelize)
const _SecurityAnswer = SecurityAnswerModel(sequelize)
const _SecurityLevel = SecurityLevelModel(sequelize)
const _DeleteApplication = DeleteApplicationModel(sequelize)
const _RevokedToken = RevokedTokenModel(sequelize)
const _AccountCollections = AccountCollectionModel(sequelize)

//andmebaasi instants ja seostused
//Kasutajal võib olla mitu parooli, iga parool kuulub ühele kasutajale
_User.hasMany(_Password, { foreignKey: "UserID", as: "Passwords" })
_Password.belongsTo(_User, { foreignKey: "UserID", as: "User" })
_SecurityLevel.hasMany(_Password, { foreignKey: "SecurityLevelID", as: "Passwords" })
_Password.belongsTo(_SecurityLevel, { foreignKey: "SecurityLevelID", as: "SecurityLevel" })

//Seome kasutaja turvaküsimuste ja vastustega
_User.hasMany(_SecurityQuestion, { foreignKey: "UserID", as: "SecurityQuestions" })
_SecurityQuestion.belongsTo(_User, { foreignKey: "UserID", as: "User" })
_User.hasMany(_SecurityAnswer, { foreignKey: "UserID", as: "SecurityAnswers" })
_SecurityAnswer.belongsTo(_User, { foreignKey: "UserID", as: "User" })
_SecurityQuestion.hasMany(_SecurityAnswer, { foreignKey: "SecurityQuestionID", as: "SecurityAnswers" })
_SecurityAnswer.belongsTo(_SecurityQuestion, { foreignKey: "SecurityQuestionID", as: "SecurityQuestion" })

//Kustutamistaotlusel on taotleja ja soovi korral taotlust töötlev admin
_User.hasMany(_DeleteApplication, { foreignKey: "UserID", as: "DeleteApplications" })
_DeleteApplication.belongsTo(_User, { foreignKey: "UserID", as: "User" })
_User.hasMany(_DeleteApplication, { foreignKey: "AdminID", as: "ProcessedApplications" })
_DeleteApplication.belongsTo(_User, { foreignKey: "AdminID", as: "Admin" })

const db = {
    Sequelize, sequelize, 
    users: _User,
    passwords: _Password,
    securityQuestions: _SecurityQuestion,
    securityAnswers: _SecurityAnswer,
    securityLevels: _SecurityLevel,
    deleteApplications: _DeleteApplication,
    revokedTokens: _RevokedToken,
    accountCollections: _AccountCollections,
}

const sync = async(): Promise<void> => {
    //Viime andmebaasi tabelid mudelitega vastavusse
    await sequelize.sync({alter:true})
    console.log("Synchronization comp1337")
}

export {db, sync, connect}
