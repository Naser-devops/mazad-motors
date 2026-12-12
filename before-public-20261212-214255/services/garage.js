import { advance, makeOrder } from '../utils/orderFlow'
import { useSyncExternalStore } from 'react'
import { cars } from '../data/cars.js'
const key = 'mazad:garage:v1'
const seller = 'demo-seller',
  buyer = 'demo-buyer'
const now = Date.now()
const sample = {
  listings: [
    {
      ...cars[3],
      id: 'review-r8',
      year: 2023,
      price: 177000,
      mileage: 6100,
      location: 'Aqaba',
      seller,
      status: 'Pending',
      photo: cars[3].id,
      image: null,
      description: 'Daytona gray. Full service history and both factory keys.',
      created: now - 3200000,
    },
  ],
  saved: { [buyer]: [cars[0].id, cars[1].id, cars[2].id] },
  offers: [
    {
      id: 'OF-102',
      car: cars[1].id,
      buyer,
      seller,
      amount: 84000,
      status: 'Pending',
      time: now - 810000,
    },
  ],
  orders: [
    {
      id: 'MZ-203',
      car: 'past-m4',
      buyer,
      seller,
      amount: 79000,
      status: 'In transit',
      time: now - 2 * 86400000,
    },
  ],
  threads: [
    {
      id: 'D-109',
      kind: 'Dispute',
      subject: 'Delivery delay · MZ-203',
      order: 'MZ-203',
      buyer,
      seller,
      status: 'Open',
      messages: [
        {
          from: buyer,
          body: 'Delivery was scheduled for yesterday. Can we confirm a new time?',
          time: now - 5400000,
        },
      ],
    },
    {
      id: 'Q-120',
      kind: 'Inquiry',
      subject: 'Vehicle inspections',
      buyer,
      status: 'Open',
      messages: [
        { from: buyer, body: 'Can I arrange an inspection before bidding?', time: now - 1800000 },
      ],
    },
    {
      id: 'M-141',
      kind: 'Message',
      subject: 'BMW M4 Competition',
      car: cars[1].id,
      buyer,
      seller,
      status: 'Open',
      messages: [
        { from: buyer, body: 'Is the service history available for the M4?', time: now - 980000 },
      ],
    },
  ],
  blocked: [],
  hidden: [],
}
export const previousCar = { ...cars[1], id: 'past-m4', year: 2021, mileage: 30500, seller }
export const stock = cars.map((car) => ({ ...car, seller, status: 'Published' }))
export const title = (car) => car.make + ' ' + car.model
export const details = (car) =>
  (car.type === 'auction' ? '/auctions' : '/marketplace') + '?car=' + car.id
export const uid = () => crypto.randomUUID()
export const openOffer = (o) => ['Pending', 'Countered'].includes(o.status)

function load() {
  try {
    return JSON.parse(localStorage.getItem(key)) || sample
  } catch {
    return sample
  }
}
let data = load()
const listeners = new Set()
function notify() {
  listeners.forEach((listener) => listener())
}
function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
window.addEventListener('storage', (event) => {
  if (event.key === key) {
    data = load()
    notify()
  }
})
export function useGarage() {
  return useSyncExternalStore(subscribe, () => data)
}
export function blocked(id) {
  return data.blocked.includes(id)
}
export function save(changes) {
  const next = { ...data, ...changes }
  try {
    localStorage.setItem(key, JSON.stringify(next))
  } catch {
    window.alert('Could not save changes. Check storage space or choose a smaller photo.')
    return false
  }
  data = next
  notify()
  return true
}
export function toggle(items, id) {
  return items.includes(id) ? items.filter((x) => x !== id) : [id, ...items]
}
export function watch(user, car) {
  return save({ saved: { ...data.saved, [user.id]: toggle(data.saved[user.id] || [], car.id) } })
}
export function replace(list, row) {
  return list.map((item) => (item.id === row.id ? row : item))
}
export function listings(db) {
  return db.listings
    .map((car) => ({ ...car, image: car.image || cars.find((x) => x.id === car.photo)?.image || null }))
    .concat(stock)
}
// A negotiated price reserves the car. Only the buyer can pay.
export function reserveOffer(car, offer, actor) {
  const current = data.offers.find((o) => o.id === offer.id)
  if (
    !current ||
    current.amount !== offer.amount ||
    current.status !== offer.status ||
    car.id !== current.car
  )
    return false
  const authorized =
    (actor.role === 'seller' && actor.id === current.seller && current.status === 'Pending') ||
    (actor.role === 'buyer' && actor.id === current.buyer && current.status === 'Countered')
  if (!authorized) return false
  return publishOrder(
    makeOrder(orderId(), car, current.buyer, current.amount, Date.now(), 'Negotiated offer'),
    offer.id,
  )
}
function orderId() {
  return 'MZ-' + uid().slice(0, 8).toUpperCase()
}
function publishOrder(order, acceptedId) {
  if (data.orders.some((o) => o.car === order.car) || data.hidden.includes(order.car)) return false
  const offers = data.offers.map((o) =>
    o.car === order.car && openOffer(o)
      ? { ...o, status: o.id === acceptedId ? 'Accepted' : 'Closed' }
      : o,
  )
  return save({ orders: [order, ...data.orders], offers }) ? order.id : false
}
export function payNew(car, user, payment) {
  const draft = makeOrder(
    orderId(),
    car,
    user.id,
    car.price,
    Date.now(),
    car.type === 'auction' ? 'Auction win' : 'Direct sale',
  )
  const order = advance(draft, user, 'pay', payment)
  return order && publishOrder(order)
}
export function updateOrder(order, user, action, payload) {
  const current = data.orders.find((o) => o.id === order.id)
  if (!current || current.status !== order.status) return false
  if (data.threads.some((t) => t.order === order.id && t.kind === 'Dispute' && t.status === 'Open'))
    return false
  const next = advance(current, user, action, payload)
  return next && save({ orders: replace(data.orders, next) }) ? order.id : false
}
export function message(user, body, thread, resolve = false) {
  if (!body.trim()) return false
  const updated = {
    ...thread,
    id: thread.id || uid(),
    status: resolve ? 'Resolved' : 'Open',
    messages: [...(thread.messages || []), { from: user.id, body: body.trim(), time: Date.now() }],
  }
  return save({ threads: [updated, ...data.threads.filter((t) => t.id !== updated.id)] })
}
