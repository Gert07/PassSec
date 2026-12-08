import { Sequelize } from "sequelize"

//modelpaths
import UserModel from "./models/User.ts"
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
const _AccountCollections = AccountCollectionModel(sequelize)

const db = {
    Sequelize, sequelize,
    users: _User,
    accountCollections: _AccountCollections,
}

const sync = async(): Promise<void> => {
    //Viime andmebaasi tabelid mudelitega vastavusse
    await sequelize.sync({alter:true})
    console.log("Synchronization comp1337")
}

export {db, sync, connect}
