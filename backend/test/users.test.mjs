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
    mock.method(db.revokedTokens, "findByPk", async () => null)
    mock.method(db.revokedTokens, "upsert", async values => [db.revokedTokens.build(values), true])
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
function modify(body, ID = user.ID, sessionCookie = cookie()) {
    return fetch(`${baseURL}/users/${ID}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Cookie: sessionCookie },
        body: JSON.stringify(body)
    })
}
function stubEditableUser(t, values = {}) {
    const originalDate = new Date("2020-01-01T00:00:00Z")
    const account = db.users.build({
        ...user, Password: "unchanged-private-hash", CreatedAt: originalDate, ChangedAt: originalDate, ...values
    }, { isNewRecord: false, raw: true })
    const lookup = stub(t, "findByPk", async ID => ID === account.ID ? account : null)
    // Keep Sequelize's real validation and timestamp handling, but never execute SQL.
    const writes = mock.method(db.sequelize.getQueryInterface(), "update", async instance => [instance, 1])
    t.after(() => writes.mock.restore())
    return { account, lookup, writes, originalDate }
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

test("owners can update existing PassSec fields and ChangedAt is managed by Sequelize", async t => {
    const { account, writes, originalDate } = stubEditableUser(t)
    const response = await modify({
        EmailAddress: " Updated@EXAMPLE.com ", AccountCollection: "Personal", PhoneNumber: "+37255555555",
        ID: "injected", Role: "admin", CreatedAt: "2099-01-01", ChangedAt: "2099-01-01",
        UserCommentsIDs: "injected", ReviewListID: "injected"
    })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), {
        ...user, EmailAddress: "updated@example.com", AccountCollection: "Personal", PhoneNumber: "+37255555555"
    })
    assert.equal(account.Password, "unchanged-private-hash")
    assert.equal(account.Role, "user")
    assert.equal(account.ID, user.ID)
    assert.equal(account.CreatedAt.getTime(), originalDate.getTime())
    assert.ok(account.ChangedAt > originalDate)
    assert.ok(account.ChangedAt.getTime() <= Date.now())
    assert.equal(writes.mock.callCount(), 1)
    const [, tableName, saved, where] = writes.mock.calls[0].arguments
    assert.equal(tableName, "User")
    assert.equal(where.ID, user.ID)
    assert.equal(saved.EmailAddress, "updated@example.com")
    assert.equal(saved.ChangedAt.getTime(), account.ChangedAt.getTime())
    for (const field of ["UserCommentsIDs", "ReviewListID", "updatedAt"]) {
        assert.equal(Object.hasOwn(saved, field), false, `${field} must not be saved`)
    }
})

test("partial updates preserve omitted values and allow clearing optional fields", async t => {
    const { account, writes } = stubEditableUser(t, { AccountCollection: "Personal", PhoneNumber: "123" })
    const first = await modify({ PhoneNumber: "" })
    assert.equal(first.status, 200)
    assert.deepEqual(await first.json(), { ...user, AccountCollection: "Personal", PhoneNumber: "" })
    const second = await modify({ AccountCollection: null, PhoneNumber: null })
    assert.equal(second.status, 200)
    assert.deepEqual(await second.json(), user)
    assert.equal(account.Password, "unchanged-private-hash")
    assert.equal(writes.mock.callCount(), 2)
})

test("password updates hash the new password and keep it out of the response", async t => {
    const { account, writes } = stubEditableUser(t)
    const response = await modify({ Password: "new-password", PasswordConfirmation: "new-password" })
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), user)
    assert.notEqual(account.Password, "new-password")
    assert.notEqual(account.Password, "unchanged-private-hash")
    assert.equal(await Utilities.verifyPassword("new-password", account.Password), true)
    assert.equal(writes.mock.callCount(), 1)
})

test("invalid updates are rejected before reading or writing user data", async t => {
    const { lookup, writes } = stubEditableUser(t)
    for (const body of [
        {}, [], null, 123, "invalid", { Role: "admin" }, { UserName: "reference-field" },
        { EmailAddress: null }, { EmailAddress: 123 }, { EmailAddress: "not-an-email" },
        { EmailAddress: `${"a".repeat(250)}@example.com` },
        { Password: "" }, { Password: "new-password" }, { PasswordConfirmation: "new-password" },
        { Password: 123, PasswordConfirmation: 123 }, { Password: "one", PasswordConfirmation: "two" },
        { Password: " ", PasswordConfirmation: " " },
        { Password: "a".repeat(73), PasswordConfirmation: "a".repeat(73) },
        { Password: "é".repeat(37), PasswordConfirmation: "é".repeat(37) },
        { PhoneNumber: 123 }, { PhoneNumber: "a".repeat(256) }, { AccountCollection: {} },
        { AccountCollection: "a".repeat(256) }
    ]) {
        const response = await modify(body)
        assert.equal(response.status, 400, JSON.stringify(body))
    }
    const noBody = await fetch(`${baseURL}/users/${user.ID}`, { method: "PUT", headers: { Cookie: cookie() } })
    assert.equal(noBody.status, 400)
    assert.equal(lookup.mock.callCount(), 0)
    assert.equal(writes.mock.callCount(), 0)
})

test("updates require a valid session and cannot target another user's account", async t => {
    const { lookup, writes } = stubEditableUser(t)
    assert.equal((await modify({ PhoneNumber: "123" }, user.ID, "")).status, 401)
    assert.equal((await modify({ PhoneNumber: "123" }, user.ID, "accessToken=forged")).status, 401)
    assert.equal((await modify({ PhoneNumber: "123" }, "another-user")).status, 403)
    assert.equal(lookup.mock.callCount(), 0)
    assert.equal(writes.mock.callCount(), 0)
})

test("updates stop when the session's account no longer exists", async t => {
    const lookup = stub(t, "findByPk", async () => null)
    const response = await modify({ PhoneNumber: "123" })
    assert.equal(response.status, 403)
    assert.deepEqual(await response.json(), { error: "Access denied" })
    assert.equal(lookup.mock.callCount(), 1)
})

test("duplicate email updates return a conflict", async t => {
    const { writes } = stubEditableUser(t)
    writes.mock.mockImplementation(async () => { throw new UniqueConstraintError({}) })
    const response = await modify({ EmailAddress: "existing@example.com" })
    assert.equal(response.status, 409)
    assert.deepEqual(await response.json(), { error: "Email address is already registered" })
    assert.equal(writes.mock.callCount(), 1)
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

test("cards #19 and #20 support registration, login and browser logout at their documented URLs", async t => {
    let saved = null
    stub(t, "findOne", async () => saved)
    stub(t, "create", async values => { saved = values; return values })
    stub(t, "findByPk", async ID => saved?.ID === ID ? saved : null)
    const post = (path, body) => fetch(`${baseURL}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    })

    assert.equal((await post("/auth/register", { ...credentials, PasswordConfirmation: "wrong" })).status, 400)
    const created = await post("/auth/register", credentials)
    assert.equal(created.status, 201)
    assert.equal(created.headers.get("location"), `${baseURL}/users/${saved.ID}`)
    assert.equal((await created.text()).includes(saved.Password), false)
    assert.equal((await post("/auth/register", credentials)).status, 409)
    assert.equal((await post("/auth/login", { EmailAddress: credentials.EmailAddress, Password: "wrong" })).status, 401)
    const login = await post("/auth/login", credentials)
    assert.equal(login.status, 200)
    const sessionCookie = login.headers.get("set-cookie").split(";")[0]
    const session = await fetch(`${baseURL}/authentication`, { headers: { Cookie: sessionCookie } })
    assert.equal(session.status, 200)
    assert.equal((await session.json()).ID, saved.ID)
    const logout = await fetch(`${baseURL}/auth/logout`, { method: "POST", headers: { Cookie: sessionCookie } })
    assert.equal(logout.status, 204)
    assert.equal(await logout.text(), "")
    assert.match(logout.headers.get("set-cookie"), /^accessToken=;/)
    assert.match(logout.headers.get("set-cookie"), /Expires=Thu, 01 Jan 1970/)
    assert.equal((await fetch(`${baseURL}/authentication`)).status, 401)
})
