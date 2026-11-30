import "dotenv/config";
import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import { fileURLToPath } from "node:url"
import { resolve } from "node:path"
import { connect, sync } from "./db.ts"
import appRoutes from "./routes/appRoutes.ts"

const port = Number(process.env.PORT || 8080);
const host = "localhost";
const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";

const app = express();

app.use(cors({ origin: frontendURL, credentials: true }))
app.use(express.json())
app.use(cookieParser())

appRoutes(app)

app.use((error: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) return next(error)
    if (error instanceof SyntaxError && "status" in error && error.status === 400) {
        return res.status(400).json({ error: "Invalid JSON body" })
    }
    console.error("Request failed", error)
    return res.status(500).json({ error: "Internal server error" })
})

async function start() {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET must be configured in .env")
    }
    await connect()
    if (process.env.SYNC?.toLowerCase() === "true") {
        await sync()
    }
    app.listen(port, () => {
        console.log(`api jookseb aadressil http://${host}:${port}`)
    })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
    start().catch(error => {
        console.error("API startup failed", error)
        process.exitCode = 1
    })
}

export { app, start }
