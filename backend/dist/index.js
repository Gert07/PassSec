import { app } from "./app.js";
import { config } from "./config.js";
import { connect, db, sync } from "./db.js";
async function start() {
    if (config.databaseEnabled) {
        await connect();
        if (config.sync)
            await sync();
    }
    else {
        console.log("Database disabled. Set DB_ENABLED=true in .env to connect to MariaDB.");
    }
    const server = app.listen(config.port, config.host, () => {
        console.log(`PassSec API running at http://${config.host}:${config.port}`);
    });
    server.on("error", async (error) => {
        console.error("API server failed to start:", error.message);
        await db.sequelize.close();
        process.exitCode = 1;
    });
    const shutdown = () => {
        server.close(() => {
            void db.sequelize.close().catch((error) => {
                console.error("Failed to close the database connection:", error);
                process.exitCode = 1;
            });
        });
    };
    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
}
start().catch(async (error) => {
    console.error("API startup failed:", error instanceof Error ? error.message : error);
    await db.sequelize.close();
    process.exitCode = 1;
});
//# sourceMappingURL=index.js.map