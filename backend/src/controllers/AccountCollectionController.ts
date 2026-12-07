import * as express from "express"
import { db } from "../db.ts"
import Utilities from "./Utilities.ts";
import {v7 as uuidv7} from "uuid";

const AccountCollectionController = {
    async create(req: express.Request, res: express.Response) {
        // TODO this section should be reviewed ----------
        if(!res.locals.account) {
            return res.status(403).send({error: "Access denied"})
        }

        const handler  = await db.users.findByPk(res.locals.userId)

        if (handler?.UserStatus !== "admin") {
            return res.status(403).send({error: "Access denied, missing credentials"})
        }

        // -------------------------------------------

        const requiredFields = ["Email", "PasswordHash", "WebSiteURL"];

        const missingFields = requiredFields.filter(field => !req.body(field))

        if (missingFields.length > 0) {
            return res.status(400).send({
                error: "Missing parameters, please review your input",
                missing: missingFields
            })
        }

        const newEntry = {
            id: uuidv7(),
            email: req.body.email,
            passwordHash: req.body.passwordHash,
            websiteURL: req.body.websiteURL,
            username: req.body.username,
            createdAt: new Date(),
            updatedAt: new Date(),
            stringEncryptionMethod: req.body.stringEncryptionMethod,
        }

        // @ts-ignore
        const createdEntry = await db.accountCollections.create(newEntry)

        return res
            .location(`${Utilities.getBaseURL(req)}/entries/${createdEntry.ID}`)
            .status(201)
            .send({"OK": "OK"})

    }
}

export default AccountCollectionController
