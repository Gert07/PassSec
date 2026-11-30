import assert from "node:assert/strict"
import { after, test } from "node:test"

process.env.DB_NAME = "passsec_test"
process.env.DB_USERNAME = "test"
process.env.DB_PASSWORD = "test"
process.env.DB_HOSTNAME = "127.0.0.1"
const { db } = await import("../src/db.ts")
after(() => db.sequelize.close())

test("all six ERD tables use the specified columns without implicit Sequelize timestamps", () => {
    const tables = [
        [db.users, "User", ["ID", "EmailAddress", "Password", "AccountCollection", "Role", "PhoneNumber", "CreatedAt", "ChangedAt"]],
        [db.passwords, "Passwords", ["ID", "UserID", "SecurityLevelID", "Name", "WebAddress", "UserName", "CreatedAt", "ChangedAt", "PasswordHASH", "StringEncryptionMethod"]],
        [db.securityQuestions, "SecurityQuestions", ["ID", "UserID", "Question"]],
        [db.securityAnswers, "SecurityAnswers", ["ID", "UserID", "SecurityQuestionID", "Answer", "CreatedAt", "ChangedAt"]],
        [db.securityLevels, "SecurityLevel", ["ID", "Name", "Details"]],
        [db.deleteApplications, "DeleteApplications", ["ID", "UserID", "AdminID", "State", "Reason", "Requested", "Processed"]]
    ]
    for (const [model, tableName, fields] of tables) {
        assert.equal(model.getTableName(), tableName)
        assert.deepEqual(Object.keys(model.getAttributes()).sort(), fields.sort())
        assert.equal(model.primaryKeyAttribute, "ID")
    }
})

test("ERD foreign keys reference the matching table and ID, including both deletion request roles", () => {
    const references = [
        [db.passwords, "UserID", "User"],
        [db.passwords, "SecurityLevelID", "SecurityLevel"],
        [db.securityQuestions, "UserID", "User"],
        [db.securityAnswers, "UserID", "User"],
        [db.securityAnswers, "SecurityQuestionID", "SecurityQuestions"],
        [db.deleteApplications, "UserID", "User"],
        [db.deleteApplications, "AdminID", "User"]
    ]
    for (const [model, field, tableName] of references) {
        const reference = model.getAttributes()[field].references
        assert.equal(reference.model, tableName)
        assert.equal(reference.key, "ID")
    }
    assert.equal(db.deleteApplications.getAttributes().AdminID.allowNull, true)
    assert.equal(db.deleteApplications.getAttributes().Processed.allowNull, true)
})
