import type { Request, Response } from "express"
import { ForeignKeyConstraintError } from "sequelize"
import { db } from "../db.ts"

const MAX_QUESTION_LENGTH = 500

const SecurityQuestionController = {
    async create(req: Request, res: Response) {
        //Küsimuse omanik määratakse tokenist saadud kasutaja ID järgi
        const userId: string = res.locals.userId
        const { question, userId: requestedUserId } = req.body

        if (requestedUserId !== undefined && requestedUserId !== userId) {
            return res.status(403).json({ error: "Access denied" })
        }

        const extraFields = Object.keys(req.body).filter(field =>
            field !== "question" && field !== "userId"
        )
        if (extraFields.length > 0) {
            return res.status(400).json({ error: "Unexpected fields in request body", fields: extraFields })
        }

        const trimmedQuestion = typeof question === "string" ? question.trim() : ""
        if (trimmedQuestion.length === 0 || trimmedQuestion.length > MAX_QUESTION_LENGTH) {
            return res.status(400).json({
                error: `question must be a non-empty string of at most ${MAX_QUESTION_LENGTH} characters`
            })
        }

        try {
            const createdQuestion = await db.securityQuestions.create({
                userId,
                question: trimmedQuestion
            })
            return res
                .location(`/security-questions/${createdQuestion.id}`)
                .status(201)
                .json({
                    id: createdQuestion.id,
                    question: createdQuestion.question
                })
        } catch (error) {
            if (error instanceof ForeignKeyConstraintError) {
                return res.status(401).json({ error: "User no longer exists" })
            }
            throw error
        }
    }
}

export default SecurityQuestionController
