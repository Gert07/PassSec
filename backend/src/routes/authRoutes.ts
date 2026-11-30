import express from "express"
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import AuthenticationsController from "../controllers/AuthenticationsController.ts"

const router = express.Router()

router.post("/", checkRequestBody, AuthenticationsController.newToken)

export default router
