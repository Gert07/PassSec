import assert from "node:assert/strict"
import { after, before, mock, test } from "node:test"
import { once } from "node:events"
import express from "express"
import cookieParser from "cookie-parser"
import JWT from "jsonwebtoken"

// Use model stubs; never connect to or modify the configured database.
process.env.DB_NAME = "passsec_test"
process.env.DB_USERNAME = "test"
process.env.DB_PASSWORD = "test"
process.env.DB_HOSTNAME = "127.0.0.1"
process.env.JWT_SECRET = "passsec-test-secret-only"
process.env.FRONTEND_URL = "http://localhost:5173"
process.env.NODE_ENV = "test"

const { app } = await import("../src/index.ts")
const { db } = await import("../src/db.ts")
const { default: Utilities } = await import("../src/controllers/Utilities.ts")
const { default: jwtAuth } = await import("../src/controllers/middleware/jwtAuth.ts")

let server
let baseURL
let passwordHash
const user = {
    ID: "d82c1d84-bc5e-48cb-9232-3ae74c4839ab",
    EmailAddress: "user@example.com",
    Role: "user",
    AccountCollection: null,
    PhoneNumber: null
}

before(async () => {
    mock.method(db.revokedTokens, "findByPk", async () => null)
    mock.method(db.revokedTokens, "upsert", async values => [db.revokedTokens.build(values), true])
    passwordHash = await Utilities.hashPassword("correct-password")
    server = app.listen(0, "127.0.0.1")
    await once(server, "listening")
    baseURL = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
    await db.sequelize.close()
})

function stubUser(t, result = { ...user, Password: passwordHash }) {
    const stub = mock.method(db.users, "findOne", async () => result)
    t.after(() => stub.mock.restore())
    return stub
}

function login(body, headers = {}) {
    return fetch(`${baseURL}/authentication`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body)
    })
}

test("login verifies the stored hash and returns PassSec fields and a JWT cookie", async t => {
    const stub = stubUser(t)
    const response = await login({ EmailAddress: user.EmailAddress, Password: "correct-password" }, {
        Origin: "http://localhost:5173"
    })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { message: "Login successful", user })
    assert.deepEqual(stub.mock.calls[0].arguments, [{ where: { EmailAddress: user.EmailAddress } }])
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5173")
    assert.equal(response.headers.get("access-control-allow-credentials"), "true")
    const cookie = response.headers.get("set-cookie")
    assert.match(cookie, /HttpOnly/)
    assert.match(cookie, /SameSite=Strict/)
    assert.match(cookie, /Max-Age=3600/)
    const token = cookie.match(/^accessToken=([^;]+)/)[1]
    const claims = JWT.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] })
    assert.equal(claims.sub, user.ID)
    assert.equal(claims.exp - claims.iat, 3600)
})

test("wrong password cannot create a session", async t => {
    stubUser(t)
    const response = await login({ EmailAddress: user.EmailAddress, Password: "wrong-password" })
    assert.equal(response.status, 401)
    assert.equal(response.headers.get("set-cookie"), null)
    assert.deepEqual(await response.json(), { error: "Invalid email address or password" })
})

test("unknown email cannot create a session", async t => {
    stubUser(t, null)
    const response = await login({ EmailAddress: "unknown@example.com", Password: "correct-password" })
    assert.equal(response.status, 401)
    assert.equal(response.headers.get("set-cookie"), null)
})

test("missing and wrongly typed credentials are rejected before querying the database", async t => {
    const stub = stubUser(t)
    for (const body of [{}, { EmailAddress: user.EmailAddress }, { EmailAddress: 123, Password: "password" }]) {
        const response = await login(body)
        assert.equal(response.status, 400)
    }
    const response = await fetch(`${baseURL}/authentication`, { method: "POST" })
    assert.equal(response.status, 400)
    assert.equal(stub.mock.callCount(), 0)
})

test("malformed JSON is rejected", async () => {
    const response = await fetch(`${baseURL}/authentication`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: "{"
    })
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { error: "Invalid JSON body" })
})

test("login cannot issue a token without the JWT secret", async t => {
    stubUser(t)
    const secret = process.env.JWT_SECRET
    delete process.env.JWT_SECRET
    t.after(() => { process.env.JWT_SECRET = secret })
    const response = await login({ EmailAddress: user.EmailAddress, Password: "correct-password" })
    assert.equal(response.status, 500)
    assert.equal(response.headers.get("set-cookie"), null)
})

test("session check returns current PassSec fields without hashes or renewing the token", async t => {
    const stub = mock.method(db.users, "findByPk", async () => ({ ...user, Password: passwordHash }))
    t.after(() => stub.mock.restore())
    const token = JWT.sign({}, process.env.JWT_SECRET, { subject: user.ID, expiresIn: "1h" })
    const response = await fetch(`${baseURL}/authentication`, { headers: { Cookie: `accessToken=${token}` } })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), user)
    assert.deepEqual(stub.mock.calls[0].arguments, [user.ID])
    assert.equal(response.headers.get("set-cookie"), null)
})

test("session check rejects missing sessions and deleted accounts", async t => {
    const stub = mock.method(db.users, "findByPk", async () => null)
    t.after(() => stub.mock.restore())
    assert.equal((await fetch(`${baseURL}/authentication`)).status, 401)
    assert.equal(stub.mock.callCount(), 0)
    const token = JWT.sign({}, process.env.JWT_SECRET, { subject: user.ID, expiresIn: "1h" })
    assert.equal((await fetch(`${baseURL}/authentication`, { headers: { Cookie: `accessToken=${token}` } })).status, 401)
})

test("logout completes and clears the cookie even if the session has expired", async () => {
    const response = await fetch(`${baseURL}/authentication`, { method: "DELETE" })
    assert.equal(response.status, 204)
    assert.equal(await response.text(), "")
    const cookie = response.headers.get("set-cookie")
    assert.match(cookie, /^accessToken=;/)
    assert.match(cookie, /Expires=Thu, 01 Jan 1970/)
    assert.match(cookie, /Path=\//)
    assert.match(cookie, /HttpOnly/)
    assert.match(cookie, /SameSite=Strict/)
})

test("production login and logout use secure cookies", async t => {
    stubUser(t)
    process.env.NODE_ENV = "production"
    t.after(() => { process.env.NODE_ENV = "test" })
    const response = await login({ EmailAddress: user.EmailAddress, Password: "correct-password" })
    assert.equal(response.status, 200)
    assert.match(response.headers.get("set-cookie"), /; Secure/)
    const logout = await fetch(`${baseURL}/authentication`, { method: "DELETE" })
    assert.equal(logout.status, 204)
    assert.match(logout.headers.get("set-cookie"), /; Secure/)
})

test("JWT middleware accepts a signed cookie and rejects missing, expired, and forged cookies", async t => {
    const protectedApp = express()
    protectedApp.use(cookieParser())
    protectedApp.get("/", jwtAuth, (req, res) => res.json({ ID: res.locals.userId }))
    const protectedServer = protectedApp.listen(0, "127.0.0.1")
    await once(protectedServer, "listening")
    t.after(() => new Promise(resolve => protectedServer.close(resolve)))
    const url = `http://127.0.0.1:${protectedServer.address().port}`
    const token = JWT.sign({}, process.env.JWT_SECRET, { subject: user.ID, expiresIn: "1h", algorithm: "HS256" })
    const accepted = await fetch(url, { headers: { Cookie: `accessToken=${token}` } })
    assert.equal(accepted.status, 200)
    assert.deepEqual(await accepted.json(), { ID: user.ID })
    const expired = JWT.sign({}, process.env.JWT_SECRET, { subject: user.ID, expiresIn: -1 })
    const forged = JWT.sign({}, "wrong-secret", { subject: user.ID })
    for (const invalidToken of ["", "invalid", expired, forged]) {
        const response = await fetch(url, { headers: { Cookie: `accessToken=${invalidToken}` } })
        assert.equal(response.status, 401)
    }
})
