import { createHash } from "node:crypto"
import JWT from "jsonwebtoken"
import { db } from "../db.ts"

function tokenHash(token: string): string {
    return createHash("sha256").update(token).digest("hex")
}

export async function isTokenRevoked(token: string): Promise<boolean> {
    return await db.revokedTokens.findByPk(tokenHash(token)) !== null
}

export async function revokeToken(token: string): Promise<void> {
    const secret = process.env.JWT_SECRET
    if (!secret) throw new Error("JWT secret is not configured")

    let decoded
    try {
        decoded = JWT.verify(token, secret, { algorithms: ["HS256"] })
    } catch (error) {
        //Vigane või aegunud token ei anna niigi ligipääsu
        if (error instanceof JWT.JsonWebTokenError) return
        throw error
    }
    if (typeof decoded === "string" || !decoded.sub || !decoded.exp) return

    //Andmebaasis püsib väljalogimine ka pärast serveri taaskäivitamist
    await db.revokedTokens.upsert({ ID: tokenHash(token), ExpiresAt: new Date(decoded.exp * 1000) })
}
