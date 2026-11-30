import "dotenv/config";
function port(name, fallback) {
    const value = process.env[name] ?? String(fallback);
    const parsed = Number(value);
    if (!/^\d+$/.test(value) || !Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
        throw new Error(`${name} must be an integer between 1 and 65535.`);
    }
    return parsed;
}
function flag(name) {
    const value = process.env[name] ?? "false";
    if (value !== "true" && value !== "false") {
        throw new Error(`${name} must be true or false.`);
    }
    return value === "true";
}
export const config = {
    host: process.env.HOST ?? "127.0.0.1",
    port: port("PORT", 8080),
    corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    databaseEnabled: flag("DB_ENABLED"),
    sync: flag("SYNC"),
    database: {
        name: process.env.DB_NAME ?? "passsec",
        host: process.env.DB_HOSTNAME ?? "127.0.0.1",
        port: port("DB_PORT", 3306),
        username: process.env.DB_USERNAME ?? "passsec",
        password: process.env.DB_PASSWORD ?? "",
    },
};
if (config.sync && !config.databaseEnabled) {
    throw new Error("SYNC=true requires DB_ENABLED=true.");
}
//# sourceMappingURL=config.js.map