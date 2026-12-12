// All monetary values in this local demo are whole US dollars.
export const DEPOSIT = 5000
export const orderUrl = (role, id) => '/' + role + '/orders?id=' + encodeURIComponent(id)
export const payable = (o) => ['Awaiting payment', 'Reserved', 'Quote ready'].includes(o.status)
export const total = (o) => o.amount + (o.shippingFee || 0)
export const balance = (o) => total(o) - (o.paid ?? o.amount)
export function due(o, deposit = false) {
  if (o.status === 'Quote ready') return o.quote
  if (!payable(o)) return 0
  return deposit && o.status === 'Awaiting payment' && balance(o) > DEPOSIT ? DEPOSIT : balance(o)
}
export function makeOrder(id, car, buyer, amount, time, source) {
  return {
    id,
    car: car.id,
    buyer,
    seller: car.seller,
    amount,
    source,
    paid: 0,
    status: 'Awaiting payment',
    time,
    payments: [],
    events: [{ status: 'Awaiting payment', time }],
  }
}
export function localDate(time) {
  const day = new Date(time)
  return new Date(time - day.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
// One place to check who may move a vehicle to its next stage.
export function advance(o, actor, action, payload = {}, time = Date.now()) {
  const buyer = actor.role === 'buyer' && actor.id === o.buyer
  const seller = actor.role === 'seller' && actor.id === o.seller
  const admin = actor.role === 'admin'
  const stage = o.status
  function move(status, patch = {}) {
    return {
      ...o,
      ...patch,
      status,
      events: [...(o.events || [{ status: o.status, time: o.time }]), { status, time }],
    }
  }
  if (action === 'pay' && buyer && payable(o)) {
    const amount = due(o, payload.deposit)
    if (amount !== payload.amount || !Number.isSafeInteger(amount) || amount <= 0) return null
    const shipping = stage === 'Quote ready'
    const kind = shipping
      ? 'Delivery fee'
      : stage === 'Reserved'
        ? 'Balance'
        : amount < balance(o)
          ? 'Deposit'
          : 'Full price'
    const paid = o.paid + amount
    return move(shipping ? 'Preparing' : paid === o.amount ? 'Paid' : 'Reserved', {
      paid,
      payments: [...o.payments, { amount, kind, time }],
      ...(shipping ? { shippingFee: amount, method: 'Delivery' } : {}),
    })
  }
  if (action === 'pickup' && buyer && ['Paid', 'Quote ready', 'Quote requested'].includes(stage)) {
    return move('Pickup scheduled', { method: 'Pickup', quote: null, destination: null })
  }
  if (action === 'request' && buyer && stage === 'Paid') {
    const { name, city, area, date } = payload
    if (
      ![name, city, area].every((x) => typeof x === 'string' && x.trim().length >= 2) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      date < localDate(time)
    )
      return null
    return move('Quote requested', { method: 'Delivery', destination: { name, city, area, date } })
  }
  if (
    action === 'quote' &&
    admin &&
    stage === 'Quote requested' &&
    Number.isSafeInteger(payload.fee) &&
    payload.fee >= 1 &&
    payload.fee <= 10000
  ) {
    return move('Quote ready', { quote: payload.fee })
  }
  if (action === 'ready' && seller && stage === 'Pickup scheduled') return move('Ready for pickup')
  if (action === 'dispatch' && seller && stage === 'Preparing') return move('In transit')
  if (action === 'receive' && buyer && ['In transit', 'Ready for pickup'].includes(stage))
    return move('Delivered')
  return null
}
