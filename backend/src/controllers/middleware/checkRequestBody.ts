import type { Request, Response, NextFunction } from "express"

const checkRequestBody = (req: Request, res: Response, next: NextFunction) => {
    if (req.body === undefined) {
        return res.status(400).json({error: "Request body not found"})
    }
    if (req.body === null || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({error: "Request body must be a JSON object"})
    }
    next()
}

export default checkRequestBody;
