import type express from "express"
import authRoutes from "./authRoutes.ts"

export default (app: express.Application): Void => {
    app.use(
        (req, res, next) => {next();}
    )
    app.use("./authentication", (req, res, next) => {next();}, authRoutes
}