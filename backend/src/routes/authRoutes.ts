import express from "express"
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import AuthenticationsController from "../controllers/AuthenticationsController.ts"
import jwtAuth from "../controllers/middleware/jwtAuth.ts"

const router = express.Router()

router.post("/", checkRequestBody, AuthenticationsController.newToken)
router.get("/", jwtAuth, AuthenticationsController.refreshToken)
router.delete("/", AuthenticationsController.invalidateToken)

export default router
