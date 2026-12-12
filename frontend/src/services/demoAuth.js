import { blocked } from './garage.js'
// Frontend sandbox only. Every identity and role here is controlled by the browser.
export const demos = [
  { id: 'demo-buyer', name: 'Naser Bader', role: 'buyer', email: 'buyer@mazad.test' },
  { id: 'demo-seller', name: 'Apex Motors', role: 'seller', email: 'seller@mazad.test' },
  { id: 'demo-admin', name: 'Operations', role: 'admin', email: 'admin@mazad.test' },
]
export const demoPassword = 'MazadDemo1'
const accountsKey = 'mazad:accounts:v1'
const sessionKey = 'mazad:session:v1'
const cleanEmail = (email) => email.trim().toLowerCase()

function accounts() {
  try {
    const rows = JSON.parse(sessionStorage.getItem(accountsKey))
    return Array.isArray(rows) ? rows.filter((a) => a?.id && ['buyer', 'seller'].includes(a.role)) : []
  } catch {
    return []
  }
}

function profile(account) {
  const { id, name, email, role } = account
  const storage = id.startsWith('demo-') ? localStorage : sessionStorage
  let prefs
  try {
    prefs = JSON.parse(storage.getItem('mazad:profile:' + id))
  } catch {
    prefs = null
  }
  return {
    id,
    name: prefs?.name || name,
    email,
    role,
    contact: prefs?.contact || email,
    city: prefs?.city || (id.startsWith('demo-')?'Amman':''),
  }
}

export function editProfile(input) {
  const user = readSession()
  if (!user) throw Error('Sign in again to update your profile.')
  const name = input.name.trim().replace(/\s+/g, ' ')
  const city = input.city.trim()
  const contact = cleanEmail(input.contact)
  if (name.length < 2 || name.length > 60) throw Error('Use a name between 2 and 60 characters.')
  if (city.length < 2 || city.length > 40) throw Error('Enter a city between 2 and 40 characters.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) || contact.length > 100)
    throw Error('Enter a valid contact email.')
  try {
    const storage = user.id.startsWith('demo-') ? localStorage : sessionStorage
    storage.setItem('mazad:profile:' + user.id, JSON.stringify({ name, contact, city }))
  } catch {
    throw Error('Could not save changes. Check browser storage.')
  }
  return { ...user, name, contact, city }
}

export function readSession() {
  try {
    const id = sessionStorage.getItem(sessionKey)
    const account = [...demos, ...accounts()].find((row) => row.id === id)
    return account && !blocked(account.id) ? profile(account) : null
  } catch {
    return null
  }
}

// Do not persist the typed password. Use dummy details in this prototype.
async function verifier(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Open the demo on localhost or HTTPS to register.')
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: encoder.encode(salt),
      iterations: 600000,
    },
    key,
    256,
  )
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function startSession(account) {
  if (blocked(account.id)) throw new Error('This demo account is suspended. Contact the administrator.')
  sessionStorage.setItem(sessionKey, account.id)
  return profile(account)
}

export async function login(email, password) {
  const address = cleanEmail(email)
  const preset = demos.find((a) => a.email === address)
  if (preset && password === demoPassword) return startSession(preset)
  const account = accounts().find((a) => a.email === address)
  if (account && (await verifier(password, account.salt)) === account.digest)
    return startSession(account)
  throw new Error('Email or password is incorrect. Try a demo account below.')
}

export async function register({ name, email, password, confirm, role }) {
  const address = cleanEmail(email)
  if (!['buyer', 'seller'].includes(role)) throw new Error('Choose Buyer or Seller.')
  if (name.trim().length < 2) throw new Error('Enter a name with at least two characters.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new Error('Enter a valid email address.')
  if (password.length < 8) throw new Error('Use at least eight characters.')
  if (password !== confirm) throw new Error('The passwords do not match.')
  const rows = accounts()
  if ([...demos, ...rows].some((a) => a.email === address))
    throw new Error('This email is registered. Sign in instead.')
  if (!globalThis.crypto?.randomUUID) throw new Error('Open the demo on localhost or HTTPS to register.')
  const salt = crypto.randomUUID()
  const account = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: address,
    role,
    salt,
    digest: await verifier(password, salt),
  }
  sessionStorage.setItem(accountsKey, JSON.stringify([...rows, account]))
  return startSession(account)
}

export function logout() {
  sessionStorage.removeItem(sessionKey)
}

export function destination(role, params) {
  // Only build known internal paths. Preserve the vehicle the visitor came from.
  const car = params.get('car')
  const intent = params.get('intent')
  if (role === 'buyer' && car && /^[a-z0-9-]+$/i.test(car)) {
    if (intent === 'bid') return '/auctions?car=' + car
    if (['buy', 'offer'].includes(intent)) return '/marketplace?car=' + car
  }
  if (role === 'seller' && params.get('next') === '/seller/add-car') return '/seller/add-car'
  return '/' + role
}
export function people() {
  return [...demos, ...accounts()].map(profile)
}
