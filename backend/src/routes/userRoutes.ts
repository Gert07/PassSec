import express from "express"
import checkRequestBody from "../controllers/middleware/checkRequestBody.ts"
import jwtAuth from "../controllers/middleware/jwtAuth.ts"
import UserController from "../controllers/UserController.ts"

const router = express.Router()

//Uue kasutaja registreerimine
router.post("/", checkRequestBody, UserController.create)
//Kasutajate nimekiri, sisse peab olema logitud
router.get("/", jwtAuth, UserController.getall)
//Ühe kasutaja andmed ID järgi
router.get("/:id", jwtAuth, UserController.getone)
//Enda konto andmete muutmine
router.put("/:id", jwtAuth, checkRequestBody, UserController.modifyById)
router.delete("/:id", jwtAuth, UserController.deleteById)

export default router
