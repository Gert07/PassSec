import express from 'express'
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import AccountCollectionController from "../controllers/AccountCollectionController.ts"
import jwtAuth from "../controllers/middleware/jwtAuth.ts"

const router = express.Router()

router.post("/", jwtAuth, checkRequestBody, AccountCollectionController.create)
router.get("/", jwtAuth, AccountCollectionController.getall)
router.get("/:id", jwtAuth, AccountCollectionController.getById)
router.delete("/:id", jwtAuth, AccountCollectionController.deleteById)
router.put("/:id", jwtAuth, checkRequestBody, AccountCollectionController.modifyById)

export default router
