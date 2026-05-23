import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const JWT_SECRET = process.env.JWT_SECRET ?? 'assignment-2-dev-secret'
const TOKEN_TTL_SECONDS = 60 * 60 * 3

function base64Url(input) {
  return Buffer.from(input).toString('base64url')
}

function parseBase64Url(input) {
  return Buffer.from(input, 'base64url').toString('utf8')
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

export function verifyPassword(password, storedHash) {
  const [salt, hash] = storedHash.split(':')

  if (!salt || !hash) {
    return false
  }

  const submittedHash = scryptSync(password, salt, 64)
  const savedHash = Buffer.from(hash, 'hex')

  return (
    savedHash.length === submittedHash.length &&
    timingSafeEqual(savedHash, submittedHash)
  )
}

export function signToken(user) {
  const header = { alg: 'HS256', typ: 'JWT' }
  const now = Math.floor(Date.now() / 1000)
  const payload = {
    sub: String(user.id),
    email: user.email,
    role: user.role,
    name: user.name,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS,
  }
  const encodedHeader = base64Url(JSON.stringify(header))
  const encodedPayload = base64Url(JSON.stringify(payload))
  const signature = createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url')

  return `${encodedHeader}.${encodedPayload}.${signature}`
}

export function verifyToken(token) {
  const [encodedHeader, encodedPayload, signature] = token.split('.')

  if (!encodedHeader || !encodedPayload || !signature) {
    throw new Error('Invalid token')
  }

  const expectedSignature = createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64url')

  if (expectedSignature !== signature) {
    throw new Error('Invalid token signature')
  }

  const payload = JSON.parse(parseBase64Url(encodedPayload))

  if (payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Token expired')
  }

  return payload
}
