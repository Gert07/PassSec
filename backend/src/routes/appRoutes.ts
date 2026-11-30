import type express from "express"
import authRoutes from "./authRoutes.ts"

export default (app: express.Application): void => {
    app.use("/authentication", authRoutes)
}
