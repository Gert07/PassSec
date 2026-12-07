import type { Request, Response } from "express"
import { UniqueConstraintError } from "sequelize"
import { v7 as uuidv7 } from "uuid"
import { db } from "../db.ts"
import Utilities, { publicUser } from "./Utilities.ts"

const UserController = {
    async create(req: Request, res: Response) {
        const requiredFields = ["EmailAddress", "Password", "PasswordConfirmation"]
        const missing = requiredFields.filter(field =>
            typeof req.body[field] !== "string" || req.body[field].trim().length === 0
        )
        if (missing.length > 0) {
            return res.status(400).json({ error: "Missing parameters, please review data", missing })
        }

        const { Password, PasswordConfirmation, AccountCollection = null, PhoneNumber = null } = req.body
        const EmailAddress = req.body.EmailAddress.trim().toLowerCase()
        if (EmailAddress.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EmailAddress)) {
            return res.status(400).json({ error: "Invalid email address" })
        }
        if (Password !== PasswordConfirmation) {
            return res.status(400).json({ error: "Passwords do not match!" })
        }
        // bcrypt only considers the first 72 bytes. Reject rather than truncate.
        if (Buffer.byteLength(Password, "utf8") > 72) {
            return res.status(400).json({ error: "Password must be at most 72 UTF-8 bytes" })
        }
        for (const [field, value] of Object.entries({ AccountCollection, PhoneNumber })) {
            if (value !== null && (typeof value !== "string" || value.length > 255)) {
                return res.status(400).json({ error: `${field} must be a string of at most 255 characters or null` })
            }
        }

        if (await db.users.findOne({ where: { EmailAddress } })) {
            return res.status(409).json({ error: "Email address is already registered" })
        }
        try {
            const result = await db.users.create({
                ID: uuidv7(),
                EmailAddress,
                Password: await Utilities.hashPassword(Password),
                Role: "user",
                AccountCollection,
                PhoneNumber
            })
            return res.location(`${Utilities.getBaseURL(req)}/users/${result.ID}`).sendStatus(201)
        } catch (error) {
            // The unique constraint also handles concurrent registrations.
            if (error instanceof UniqueConstraintError) {
                return res.status(409).json({ error: "Email address is already registered" })
            }
            throw error
        }
    },
    async getall(req: Request, res: Response) {
        const handler = await db.users.findByPk(res.locals.userId)
        if (!handler) {
            return res.status(403).json({ error: "Access denied" })
        }
        if (handler.Role === "admin") {
            const users = await db.users.findAll({ attributes: { exclude: ["Password"] } })
            return res.status(200).json(users.map(publicUser))
        }
        return res.status(200).json([publicUser(handler)])
    },
    async getone(req: Request, res: Response) {
        const handler = await db.users.findByPk(res.locals.userId)
        if (!handler || (handler.Role !== "admin" && handler.ID !== req.params.id)) {
            return res.status(403).json({ error: "Access denied" })
        }
        const user = handler.ID === req.params.id ? handler : await db.users.findByPk(String(req.params.id))
        if (!user) {
            return res.status(404).json({ error: "User not found" })
        }
        return res.status(200).json(publicUser(user))
    }
}

export default UserController
