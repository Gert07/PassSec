import express from "express"
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import AuthenticationsController from "../controllers/AuthenticationsController.ts"
import UserController from "../controllers/UserController.ts"

const router = express.Router()

//Projektikaartidel #19 ja #20 kirjeldatud aadressid
router.post("/register", checkRequestBody, UserController.create)
router.post("/login", checkRequestBody, AuthenticationsController.newToken)
router.post("/logout", AuthenticationsController.invalidateToken)

export default router
