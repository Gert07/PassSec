import type { Request, Response, NextFunction } from "express"
import JWT from "jsonwebtoken"
import { isTokenRevoked } from "../TokenRevocation.ts"

const jwtAuth = async (req: Request, res: Response, next: NextFunction) => {
    //Võtame sisselogimise tokeni küpsisest
    const token = req.cookies?.accessToken


    if (!token || typeof token !== "string") {
        return res.status(401).send({
            error: "You must be logged in"
        })
    }

    //Tokeni kontrollimiseks on vaja serveri salajast võtit
    const secret = process.env.JWT_SECRET

    if (!secret) {
        return res.status(500).send({
            error: "JWT secret is not configured properly"
        })
    }

    let decoded
    try {
        //Kontrollime tokeni allkirja ja aegumist
        decoded = JWT.verify(token, secret, {algorithms: ["HS256"]})
    } catch (error) {
        return res.status(401).send({error: "Session is either invalid or expired"})
    }

    if (typeof decoded === "string" || !decoded.sub) {
        return res.status(401).send({error: "Token is invalid"})
    }
    if (await isTokenRevoked(token)) {
        return res.status(401).send({error: "Session is either invalid or expired"})
    }
    //Jätame kasutaja ID järgmistele päringu töötlejatele meelde
    res.locals.userId = String(decoded.sub)
    next()
}

export default jwtAuth;
