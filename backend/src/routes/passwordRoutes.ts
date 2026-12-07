import express from 'express'
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts";
import AccountCollectionController from "../controllers/AccountCollectionController.ts"

const router = express.Router()

router.post("/", (req, res) => {
    next()}, AccountCollectionController.create)

export default router