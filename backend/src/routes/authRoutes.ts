import express from "express"
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import AuthenticationsController from "../controllers/AuthenticationsController.ts"
import jwtAuth from "../controllers/middleware/jwtAuth.ts"

const router = express.Router()

//Sisselogimine
router.post("/", checkRequestBody, AuthenticationsController.newToken)
//Sessiooni kontroll, token peab kehtima
router.get("/", jwtAuth, AuthenticationsController.refreshToken)
//Väljalogimine
router.delete("/", AuthenticationsController.invalidateToken)

export default router
