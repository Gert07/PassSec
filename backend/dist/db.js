import { Sequelize } from "sequelize";
import { config } from "./config.js";
const sequelize = new Sequelize(config.database.name, config.database.username, config.database.password, {
    host: config.database.host,
    port: config.database.port,
    dialect: "mariadb",
    logging: false,
});
// Register models and their associations here before calling sync().
export const db = { Sequelize, sequelize };
export async function connect() {
    await sequelize.authenticate();
    console.log("MariaDB connection established.");
}
export async function sync() {
    await sequelize.sync();
    console.log("Database models synchronized.");
}
//# sourceMappingURL=db.js.map