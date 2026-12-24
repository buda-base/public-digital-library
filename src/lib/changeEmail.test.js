/**
 * @jest-environment jsdom
 */

jest.mock('../index', () => ({
   __esModule: true,
   default: { getState: () => ({ data: { config: { editserv: { endpoints: ["//editserv.example.org"], index: 0 } } } }) }
}))
jest.mock('../routes', () => ({ auth: {} }))
jest.mock('../components/App', () => ({ shortUri: (u) => u, isAdmin: () => false, isProxied: () => false }))
jest.mock('./searchkit/api/LabelAPI', () => ({ fetchLabels: jest.fn() }))
jest.mock('query-string', () => ({ parse: () => ({}), stringify: () => "" }))
jest.mock('rdflib', () => ({}))

import bdrcApi from './api'

const response = (status, body) => Promise.resolve({ status, json: () => Promise.resolve(body) })

describe('changeEmail', () => {
   let api, calls

   beforeEach(() => {
      localStorage.setItem('id_token', 'ID-TOKEN-OF-A')
      api = new bdrcApi()
      calls = []
      api._fetch = (url, opts) => { calls.push({ url, opts }); return response(200, { status: "verification_email_sent" }) }
   })

   test('only talks to editserv, with the caller\'s token and no user id', async () => {
      const res = await api.changeEmail("new@example.org")
      expect(res.status).toBe(200)
      expect(calls).toHaveLength(1)
      const { url, opts } = calls[0]
      expect(url).toBe("https://editserv.example.org/me/email")
      expect(opts.method).toBe("POST")
      expect(JSON.parse(opts.body)).toEqual({ email: "new@example.org" })
      expect(opts.headers.get("authorization")).toBe("Bearer ID-TOKEN-OF-A")
   })

   test('never calls the Auth0 token or Management API endpoints', async () => {
      await api.changeEmail("new@example.org")
      expect(calls.some(c => /auth0\.com/.test(c.url))).toBe(false)
      expect(typeof api.updateEmail).toBe("undefined")
      expect(typeof api.getPasswordResetLink).toBe("undefined")
   })

   test('returns the editserv error code', async () => {
      api._fetch = () => response(401, { error: "reauth_required" })
      expect(await api.changeEmail("new@example.org")).toEqual({ status: 401, error: "reauth_required" })
   })

   test('the default config has no Management API credentials', () => {
      const config = require('../../public/config-defaults.json')
      expect(config["password-reset"]).toBeUndefined()
      expect(JSON.stringify(config)).not.toMatch(/client_secret|client_credentials/)
   })

   test('reports network failures', async () => {
      api._fetch = () => Promise.reject(new Error("offline"))
      jest.spyOn(console, 'error').mockImplementation(() => {})
      expect(await api.changeEmail("new@example.org")).toEqual({ status: -1, error: "network" })
   })
})
