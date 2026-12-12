import express from "express"
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import jwtAuth from "../controllers/middleware/jwtAuth.ts"
import SecurityQuestionController from "../controllers/SecurityQuestionController.ts"

const router = express.Router()

//Turvaküsimuse loomine sisselogitud kasutajale
router.post("/", jwtAuth, checkRequestBody, SecurityQuestionController.create)

export default router
