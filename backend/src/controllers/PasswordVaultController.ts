import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import type { ModelStatic } from "sequelize";
import type { Password } from "../models/Password.ts";
import type { VaultCipherService } from "../services/VaultCipherService.ts";

const CREATE_FIELDS = new Set([
    "password",
    "securityLevelId",
    "email",
    "webAddress",
    "userName",
]);

const UPDATE_FIELDS = CREATE_FIELDS;

const OPTIONAL_TEXT_LIMITS = {
    email: 255,
    webAddress: 2048,
    userName: 255,
} as const;

// MariaDB TEXT is limited to 65,535 bytes; this leaves room for base64, IV, tag and separators.
const MAX_PASSWORD_UTF8_BYTES = 49_000;

type RequestBody = Record<string, unknown>;

function isRequestBody(value: unknown): value is RequestBody {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function unknownFields(body: RequestBody, allowed: Set<string>): string[] {
    return Object.keys(body).filter((field) => !allowed.has(field));
}

function validOptionalText(value: unknown, maxLength: number): value is string | null {
    return value === null || (typeof value === "string" && value.length <= maxLength);
}

function validVaultPassword(value: unknown): value is string {
    return typeof value === "string" && value.length > 0 &&
        Buffer.byteLength(value, "utf8") <= MAX_PASSWORD_UTF8_BYTES;
}

function publicRecord(record: Password) {
    return {
        id: record.id,
        securityLevelId: record.securityLevelId,
        email: record.email,
        webAddress: record.webAddress,
        userName: record.userName,
        createdAt: record.createdAt,
        changedAt: record.changedAt,
    };
}

export class PasswordVaultController {
    constructor(
        private readonly cipherService: VaultCipherService,
        private readonly passwordModel: ModelStatic<Password>,
    ) {}

    private authenticatedUserId(res: Response): string | null {
        const userId: unknown = res.locals.userId;
        return typeof userId === "string" && userId.length > 0 ? userId : null;
    }

    private async findOwnedPassword(id: string, userId: string): Promise<Password | null> {
        return this.passwordModel.findOne({ where: { id, userId } });
    }

    public getall = async (_req: Request, res: Response) => {
        const userId = this.authenticatedUserId(res);
        if (!userId) {
            return res.status(401).json({ error: "You must be logged in" });
        }

        const records = await this.passwordModel.findAll({ where: { userId } });
        return res.status(200).json(records.map(publicRecord));
    };

    public create = async (req: Request, res: Response) => {
        const userId = this.authenticatedUserId(res);
        if (!userId) {
            return res.status(401).json({ error: "You must be logged in" });
        }
        if (!isRequestBody(req.body)) {
            return res.status(400).json({ error: "Request body must be a JSON object" });
        }

        const extraFields = unknownFields(req.body, CREATE_FIELDS);
        if (extraFields.length > 0) {
            return res.status(400).json({ error: "Unexpected fields in request body", fields: extraFields });
        }

        const { password, securityLevelId } = req.body;
        if (!validVaultPassword(password)) {
            return res.status(400).json({ error: `password must be a non-empty string of at most ${MAX_PASSWORD_UTF8_BYTES} UTF-8 bytes` });
        }
        if (typeof securityLevelId !== "string" || securityLevelId.trim().length === 0) {
            return res.status(400).json({ error: "securityLevelId must be a non-empty string" });
        }

        for (const [field, maxLength] of Object.entries(OPTIONAL_TEXT_LIMITS)) {
            const value = req.body[field];
            if (value !== undefined && !validOptionalText(value, maxLength)) {
                return res.status(400).json({ error: `${field} must be a string of at most ${maxLength} characters or null` });
            }
        }

        const id = randomUUID();
        const encrypted = this.cipherService.encryptPassword({
            plainPassword: password,
            userId,
            passwordId: id,
        });

        const record = await this.passwordModel.create({
            id,
            userId,
            securityLevelId,
            email: req.body.email === undefined ? null : req.body.email as string | null,
            webAddress: req.body.webAddress === undefined ? null : req.body.webAddress as string | null,
            userName: req.body.userName === undefined ? null : req.body.userName as string | null,
            encryptedPassword: encrypted.encryptedPassword,
            stringEncryptionMethod: encrypted.stringEncryptionMethod,
            keyVersion: encrypted.keyVersion,
        });

        return res.status(201).json(publicRecord(record));
    };

    public getById = async (req: Request, res: Response) => {
        const userId = this.authenticatedUserId(res);
        if (!userId) {
            return res.status(401).json({ error: "You must be logged in" });
        }

        const id = req.params.id;
        if (typeof id !== "string" || id.length === 0) {
            return res.status(400).json({ error: "A valid password ID is required" });
        }

        const record = await this.findOwnedPassword(id, userId);
        if (!record) {
            return res.status(404).json({ error: "Password entry not found" });
        }

        const password = this.cipherService.decryptPassword({
            encryptedPassword: record.encryptedPassword,
            userId,
            passwordId: record.id,
            stringEncryptionMethod: record.stringEncryptionMethod,
            keyVersion: record.keyVersion,
        });

        return res.status(200).json({ ...publicRecord(record), password });
    };

    public modifyById = async (req: Request, res: Response) => {
        const userId = this.authenticatedUserId(res);
        if (!userId) {
            return res.status(401).json({ error: "You must be logged in" });
        }
        if (!isRequestBody(req.body)) {
            return res.status(400).json({ error: "Request body must be a JSON object" });
        }

        const extraFields = unknownFields(req.body, UPDATE_FIELDS);
        if (extraFields.length > 0) {
            return res.status(400).json({ error: "Unexpected fields in request body", fields: extraFields });
        }
        if (Object.keys(req.body).length === 0) {
            return res.status(400).json({ error: "No editable data supplied" });
        }

        const id = req.params.id;
        if (typeof id !== "string" || id.length === 0) {
            return res.status(400).json({ error: "A valid password ID is required" });
        }

        const { password, securityLevelId } = req.body;
        if (password !== undefined && !validVaultPassword(password)) {
            return res.status(400).json({ error: `password must be a non-empty string of at most ${MAX_PASSWORD_UTF8_BYTES} UTF-8 bytes` });
        }
        if (securityLevelId !== undefined && (typeof securityLevelId !== "string" || securityLevelId.trim().length === 0)) {
            return res.status(400).json({ error: "securityLevelId must be a non-empty string" });
        }
        for (const [field, maxLength] of Object.entries(OPTIONAL_TEXT_LIMITS)) {
            const value = req.body[field];
            if (value !== undefined && !validOptionalText(value, maxLength)) {
                return res.status(400).json({ error: `${field} must be a string of at most ${maxLength} characters or null` });
            }
        }

        const record = await this.findOwnedPassword(id, userId);
        if (!record) {
            return res.status(404).json({ error: "Password entry not found" });
        }

        const changes: Partial<Password> = {};
        if (securityLevelId !== undefined) changes.securityLevelId = securityLevelId;
        if (req.body.email !== undefined) changes.email = req.body.email as string | null;
        if (req.body.webAddress !== undefined) changes.webAddress = req.body.webAddress as string | null;
        if (req.body.userName !== undefined) changes.userName = req.body.userName as string | null;

        if (typeof password === "string") {
            const encrypted = this.cipherService.encryptPassword({
                plainPassword: password,
                userId,
                passwordId: record.id,
            });
            changes.encryptedPassword = encrypted.encryptedPassword;
            changes.stringEncryptionMethod = encrypted.stringEncryptionMethod;
            changes.keyVersion = encrypted.keyVersion;
        }

        await record.update(changes);
        return res.status(200).json(publicRecord(record));
    };

    public deleteById = async (req: Request, res: Response) => {
        const userId = this.authenticatedUserId(res);
        if (!userId) {
            return res.status(401).json({ error: "You must be logged in" });
        }

        const id = req.params.id;
        if (typeof id !== "string" || id.length === 0) {
            return res.status(400).json({ error: "A valid password ID is required" });
        }

        const record = await this.findOwnedPassword(id, userId);
        if (!record) {
            return res.status(404).json({ error: "Password entry not found" });
        }

        await record.destroy();
        return res.sendStatus(204);
    };
}

export default PasswordVaultController;
