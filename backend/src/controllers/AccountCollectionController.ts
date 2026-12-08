import type { Request, Response } from "express"
import { UniqueConstraintError } from "sequelize"
import { db } from "../db.ts"
import Utilities from "./Utilities.ts"
import type { AccountCollection } from "../models/AccountCollection.ts"

function entryDetails(entry: AccountCollection) {
    return {
        ID: entry.ID,
        Username: entry.Username,
        EmailAddress: entry.EmailAddress,
        WebsiteURL: entry.WebsiteURL,
        CreatedAt: entry.CreatedAt,
        UpdatedAt: entry.UpdatedAt,
        StringEncryptionMethod: entry.StringEncryptionMethod
    }
}

const AccountCollectionController = {
    async getall(req: Request, res: Response) {
        const handler = await db.users.findByPk(res.locals.userId)
        if (handler?.Role !== "admin") {
            return res.status(403).json({ error: "Access denied, missing credentials" })
        }

        const entries = await db.accountCollections.findAll({ attributes: { exclude: ["PasswordHash"] } })
        return res.status(200).json(entries.map(entryDetails))
    },
    async getById(req: Request, res: Response) {
        const handler = await db.users.findByPk(res.locals.userId)
        if (handler?.Role !== "admin") {
            return res.status(403).json({ error: "Access denied, missing credentials" })
        }

        const entry = await db.accountCollections.findByPk(String(req.params.id), {
            attributes: { exclude: ["PasswordHash"] }
        })
        if (!entry) {
            return res.status(404).json({ error: "Account collection entry not found" })
        }
        return res.status(200).json(entryDetails(entry))
    },
    async create(req: Request, res: Response) {
        const handler = await db.users.findByPk(res.locals.userId)
        if (handler?.Role !== "admin") {
            return res.status(403).json({ error: "Access denied, missing credentials" })
        }

        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            return res.status(400).json({ error: "Request body must be a JSON object" })
        }

        const requiredFields = ["EmailAddress", "PasswordHash", "StringEncryptionMethod"]
        const missing = requiredFields.filter(field =>
            typeof req.body[field] !== "string" || req.body[field].trim().length === 0
        )
        if (missing.length > 0) {
            return res.status(400).json({ error: "Missing parameters, please review your input", missing })
        }

        const { PasswordHash, StringEncryptionMethod, Username = null, WebsiteURL = null } = req.body
        const EmailAddress = req.body.EmailAddress.trim().toLowerCase()
        if (EmailAddress.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(EmailAddress)) {
            return res.status(400).json({ error: "Invalid email address" })
        }
        for (const [field, value] of Object.entries({ PasswordHash, StringEncryptionMethod, Username, WebsiteURL })) {
            if (value !== null && (typeof value !== "string" || value.length > 255)) {
                return res.status(400).json({ error: `${field} must be a string of at most 255 characters or null` })
            }
        }

        try {
            const createdEntry = await db.accountCollections.create({
                EmailAddress,
                PasswordHash,
                StringEncryptionMethod,
                Username,
                WebsiteURL
            })
            return res
                .location(`${Utilities.getBaseURL(req)}/entries/${createdEntry.ID}`)
                .status(201)
                .json({ OK: "OK" })
        } catch (error) {
            if (error instanceof UniqueConstraintError) {
                return res.status(409).json({ error: "Email address already exists in the account collection" })
            }
            throw error
        }
    }
}

export default AccountCollectionController
