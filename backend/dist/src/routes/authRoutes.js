import express from "express";
import checkRequestBody from "../controllers/middleware/checkRequestBody.js";
import AuthenticationsController from "../controllers/AuthenticationsController.js";
const router = express.Router();
router.post("/", checkRequestBody, AuthenticationsController.newToken);
export default router;
//# sourceMappingURL=authRoutes.js.map