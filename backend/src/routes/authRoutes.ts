import express from "express"
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import AuthenticationsController from "../controllers/AuthenticationsController.ts"
import jwtAuth from "../controllers/middleware/jwtAuth.ts"

const router = express.Router()

router.post("/", (req,res,next) => {
    next();
}, AuthenticationsController.newToken)

export default router