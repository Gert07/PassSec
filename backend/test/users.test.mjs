import assert from "node:assert/strict"
import { after, before, mock, test } from "node:test"
import { once } from "node:events"
import JWT from "jsonwebtoken"
import { UniqueConstraintError } from "sequelize"

process.env.DB_NAME = "passsec_test"
process.env.DB_USERNAME = "test"
process.env.DB_PASSWORD = "test"
process.env.DB_HOSTNAME = "127.0.0.1"
process.env.JWT_SECRET = "passsec-test-secret-only"
process.env.NODE_ENV = "test"

const { app } = await import("../src/index.ts")
const { db } = await import("../src/db.ts")
const { default: Utilities } = await import("../src/controllers/Utilities.ts")
const user = {
    ID: "d82c1d84-bc5e-48cb-9232-3ae74c4839ab",
    EmailAddress: "user@example.com",
    Role: "user",
    AccountCollection: null,
    PhoneNumber: null
}
const credentials = { EmailAddress: user.EmailAddress, Password: "test-password", PasswordConfirmation: "test-password" }
let server, baseURL

before(async () => {
    server = app.listen(0, "127.0.0.1")
    await once(server, "listening")
    baseURL = `http://127.0.0.1:${server.address().port}`
})
after(async () => {
    await new Promise(resolve => server.close(resolve))
    await db.sequelize.close()
})

function stub(t, method, implementation) {
    const result = mock.method(db.users, method, implementation)
    t.after(() => result.mock.restore())
    return result
}
function cookie(ID = user.ID) {
    return `accessToken=${JWT.sign({}, process.env.JWT_SECRET, { subject: ID, expiresIn: "1h", algorithm: "HS256" })}`
}
function register(body = credentials) {
    return fetch(`${baseURL}/users`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    })
}

test("registration maps PassSec fields, hashes the password, and ignores client roles and IDs", async t => {
    const lookup = stub(t, "findOne", async () => null)
    let created
    stub(t, "create", async values => { created = values; return values })
    const response = await register({ ...credentials, EmailAddress: " User@EXAMPLE.com ", Role: "admin", ID: "injected", AccountCollection: "Personal", PhoneNumber: "+37255555555" })
    assert.equal(response.status, 201)
    assert.match(created.ID, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    assert.equal(created.Role, "user")
    assert.equal(created.EmailAddress, user.EmailAddress)
    assert.equal(created.AccountCollection, "Personal")
    assert.equal(created.PhoneNumber, "+37255555555")
    assert.equal(await Utilities.verifyPassword(credentials.Password, created.Password), true)
    assert.deepEqual(lookup.mock.calls[0].arguments, [{ where: { EmailAddress: user.EmailAddress } }])
    assert.equal(response.headers.get("location"), `${baseURL}/users/${created.ID}`)
    assert.equal((await response.text()).includes(created.Password), false)
})

test("registration defaults optional fields to null", async t => {
    stub(t, "findOne", async () => null)
    const create = stub(t, "create", async values => values)
    assert.equal((await register()).status, 201)
    assert.equal(create.mock.calls[0].arguments[0].AccountCollection, null)
    assert.equal(create.mock.calls[0].arguments[0].PhoneNumber, null)
})

test("registration rejects missing, mismatched, invalid, and oversized input before database access", async t => {
    const lookup = stub(t, "findOne", async () => null)
    const create = stub(t, "create", async () => { throw new Error("must not create") })
    for (const body of [
        {}, [], null, { ...credentials, Password: 123 }, { ...credentials, PasswordConfirmation: "wrong" },
        { ...credentials, EmailAddress: "not-an-email" }, { ...credentials, EmailAddress: " " },
        { ...credentials, Password: "a".repeat(73), PasswordConfirmation: "a".repeat(73) },
        { ...credentials, Password: "é".repeat(37), PasswordConfirmation: "é".repeat(37) },
        { ...credentials, PhoneNumber: 123 }, { ...credentials, AccountCollection: {} },
        { ...credentials, PhoneNumber: "a".repeat(256) }
    ]) {
        assert.equal((await register(body)).status, 400)
    }
    assert.equal((await fetch(`${baseURL}/users`, { method: "POST" })).status, 400)
    assert.equal(lookup.mock.callCount(), 0)
    assert.equal(create.mock.callCount(), 0)
})

test("duplicate email is rejected without creating another account", async t => {
    stub(t, "findOne", async () => user)
    const create = stub(t, "create", async () => { throw new Error("must not create") })
    assert.equal((await register()).status, 409)
    assert.equal(create.mock.callCount(), 0)
})

test("concurrent duplicate registration is reported as a conflict", async t => {
    stub(t, "findOne", async () => null)
    stub(t, "create", async () => { throw new UniqueConstraintError({}) })
    assert.equal((await register()).status, 409)
    assert.equal(db.users.getAttributes().EmailAddress.unique, true)
})

test("regular users see only themselves and never receive password hashes", async t => {
    stub(t, "findByPk", async () => ({ ...user, Password: "private-hash" }))
    const list = stub(t, "findAll", async () => { throw new Error("must not list") })
    const response = await fetch(`${baseURL}/users`, { headers: { Cookie: cookie() } })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), [user])
    assert.equal(list.mock.callCount(), 0)
})

test("admins can list all users without exposing password hashes", async t => {
    stub(t, "findByPk", async () => ({ ...user, Role: "admin" }))
    const other = { ...user, ID: "another-user", EmailAddress: "other@example.com" }
    const list = stub(t, "findAll", async () => [{ ...user, Password: "private" }, { ...other, Password: "private" }])
    const response = await fetch(`${baseURL}/users`, { headers: { Cookie: cookie() } })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), [user, other])
    assert.deepEqual(list.mock.calls[0].arguments, [{ attributes: { exclude: ["Password"] } }])
})

test("user endpoints require a signed session and an existing account", async t => {
    const lookup = stub(t, "findByPk", async () => null)
    for (const path of ["/users", `/users/${user.ID}`]) {
        assert.equal((await fetch(`${baseURL}${path}`)).status, 401)
        assert.equal((await fetch(`${baseURL}${path}`, { headers: { Cookie: "accessToken=forged" } })).status, 401)
    }
    assert.equal(lookup.mock.callCount(), 0)
    assert.equal((await fetch(`${baseURL}/users`, { headers: { Cookie: cookie() } })).status, 403)
    assert.equal((await fetch(`${baseURL}/users/${user.ID}`, { headers: { Cookie: cookie() } })).status, 403)
})

test("registration Location supports owner access and denies access to other accounts", async t => {
    const lookup = stub(t, "findByPk", async () => ({ ...user, Password: "private" }))
    const own = await fetch(`${baseURL}/users/${user.ID}`, { headers: { Cookie: cookie() } })
    assert.equal(own.status, 200)
    assert.deepEqual(await own.json(), user)
    assert.equal((await fetch(`${baseURL}/users/another-user`, { headers: { Cookie: cookie() } })).status, 403)
    assert.equal(lookup.mock.callCount(), 2)
})

test("admins can read an individual account and receive 404 for missing users", async t => {
    stub(t, "findByPk", async ID => ID === user.ID ? { ...user, Role: "admin" } : ID === "other" ? { ...user, ID, Password: "private" } : null)
    const response = await fetch(`${baseURL}/users/other`, { headers: { Cookie: cookie() } })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { ...user, ID: "other" })
    assert.equal((await fetch(`${baseURL}/users/missing`, { headers: { Cookie: cookie() } })).status, 404)
})

test("newly registered accounts can log in and check their session", async t => {
    let saved = null
    stub(t, "findOne", async () => saved)
    stub(t, "create", async values => { saved = values; return values })
    stub(t, "findByPk", async ID => saved?.ID === ID ? saved : null)
    assert.equal((await register()).status, 201)
    const login = await fetch(`${baseURL}/authentication`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ EmailAddress: " USER@EXAMPLE.COM ", Password: credentials.Password })
    })
    assert.equal(login.status, 200)
    const sessionCookie = login.headers.get("set-cookie").split(";")[0]
    const session = await fetch(`${baseURL}/authentication`, { headers: { Cookie: sessionCookie } })
    assert.equal(session.status, 200)
    assert.deepEqual(await session.json(), { ...user, ID: saved.ID })
    const logout = await fetch(`${baseURL}/authentication`, { method: "DELETE", headers: { Cookie: sessionCookie } })
    assert.equal(logout.status, 204)
    assert.match(logout.headers.get("set-cookie"), /^accessToken=;/)
})
