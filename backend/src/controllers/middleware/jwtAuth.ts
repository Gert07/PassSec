import { type Request, type Response, type NextFunction, response } from "express"
import JWT from "jsonwebtoken"

const jwtAuth = (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.accessToken


    if (!token || typeof token !== "string") {
        return res.status(401).send({
            error: "You must be logged in"
        })
    }

    const secret = process.env.JWT_SECRET

    if (!secret) {
        return res.status(500).send({
            error: "JWT secret is not configured properly"
        })
    }

    try {
        const decoded = JWT.verify(token, secret, {algorithms: ["HS256"]})

        if (typeof decoded === "string" || !decoded.sub) {
            return res.status(401).send({error: "Token is invalid"})
        }

        res.locals.userId = String(decoded.sub)

        next();
    } catch (error) {
        return res.status(401).send({error: "Session is either invalid or expired"})
    }
}

export default jwtAuth;