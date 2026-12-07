import type express from "express"
import authRoutes from "./authRoutes.ts"
import userRoutes from "./userRoutes.ts"

export default (app: express.Application): void => {
    app.use("/authentication", authRoutes)
    app.use("/users", userRoutes)
}
