import type { Request, Response, NextFunction } from "express"

const checkRequestBody = (req: Request, res: Response, next: NextFunction) => {
    //Kas päringuga saadeti andmeid kaasa?
    if (req.body === undefined) {
        return res.status(400).json({error: "Request body not found"})
    }
    //Ootame JSON-objekti, mitte massiivi või üksikut väärtust
    if (req.body === null || typeof req.body !== "object" || Array.isArray(req.body)) {
        return res.status(400).json({error: "Request body must be a JSON object"})
    }
    next()
}

export default checkRequestBody;
