import * as express from "express"
import {db} from "../db.ts"
import Utilities, { publicUser } from "./Utilities.ts"
import JWT from "jsonwebtoken"
import { randomUUID } from "node:crypto"
import { revokeToken } from "./TokenRevocation.ts"

const AuthenticationsController = {
    async newToken(req: express.Request, res: express.Response) {

        //Kas info on?
        const requiredFields = ["EmailAddress", "Password"]
        const missingFields = requiredFields.filter(field => !req.body?.[field])

        //Kui ei, karju
        if (missingFields.length > 0) {
            return res.status(400).send({error: "Some or all parameters missing"})
        }
        //Paneme andmed muutujatesse
        const {EmailAddress, Password} = req.body

        //Kui andmed ei ole õiged, karjume valjemini
        if(typeof EmailAddress !== "string" || typeof Password !== "string") {
            return res.status(400).send({error: "Some or all parameters missing"})
        }
        //a kui on siis otsime kasutajat
        const user = await db.users.findOne({
            where: {
                EmailAddress: EmailAddress.trim().toLowerCase()
            }
        })
        //Kas kasutaja on olemas ja sisestatud parool õige?
        if (!user || !await Utilities.verifyPassword(Password, user.Password)) {
            return res.status(401).send({
                error: "Invalid email address or password"
            })
        }
        // otsi secret 
        const secret = process.env.JWT_SECRET
        //kui pole, server karjub
        if (!secret) {
            return res.status(500).send({
                error: "JWT secret is not configured."
            })
        }
        //generate token
        const newToken = JWT.sign(
            {},
            secret,{
                subject: user.ID,
                jwtid: randomUUID(),
                expiresIn: "1h",
                algorithm: "HS256"
            }
        )
        //Salvestame tokeni küpsisesse, millele brauseri JavaScript ligi ei pääse
        res.cookie("accessToken", newToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 60*60*1000,
            path: "/"
        })
        return res.status(200).send({
            message: "Login successful",
            user: publicUser(user)
        })
    },
    async refreshToken(req: express.Request, res: express.Response) {
        //Kontrollime sessiooni ja tagastame kasutaja praegused andmed
        const user = await db.users.findByPk(res.locals.userId)
        if (!user) {
            return res.status(401).json({ error: "User who this session belonged to no longer exists" })
        }
        return res.status(200).json(publicUser(user))
    },
    async invalidateToken(req: express.Request, res: express.Response) {
        const token = req.cookies?.accessToken
        if (typeof token === "string" && token) await revokeToken(token)
        //Kustutame sisselogimise küpsise ja lõpetame päringu
        res.clearCookie("accessToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/"
        })
        return res.sendStatus(204)
    }
}

export default AuthenticationsController
