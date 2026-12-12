import type express from "express"
import authRoutes from "./authRoutes.ts"
import authCardRoutes from "./authCardRoutes.ts"
import userRoutes from "./userRoutes.ts"
import passwordRoutes from "./passwordRoutes.ts"
import securityQuestionRoutes from "./securityQuestionRoutes.ts"

export default (app: express.Application): void => {
    app.use("/auth", authCardRoutes)
    //Autoriseerimise routid asuvad siin
    app.use("/authentication", authRoutes)
    //Kasutajate routid asuvad siin
    app.use("/users", userRoutes)
    app.use("/entries", passwordRoutes)
    app.use("/security-questions", securityQuestionRoutes)
}
