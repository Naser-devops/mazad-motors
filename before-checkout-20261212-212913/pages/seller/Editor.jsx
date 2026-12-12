import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router'
import { Action, Panel, Empty } from '../../components/dashboard/Kit'
import { cars } from '../../data/cars'
import { save, replace, uid, title } from '../../services/garage'
import { formatUsd } from '../../utils/auctionEngine'
function oldDraft(id) {
  try {
    return JSON.parse(sessionStorage.getItem('mazad:draft:' + id)) || {}
  } catch {
    return {}
  }
}
async function readPhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8000000)
    throw Error('Use a JPG, PNG or WebP up to 8 MB.')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 1280 / bitmap.width, 900 / bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width * scale
  canvas.height = bitmap.height * scale
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.78)
}
export default function Editor({ d }) {
  const [params] = useSearchParams()
  const id = params.get('id')
  const target = d.db.listings.find(
    (c) => c.id === id && c.seller === d.user.id && ['Rejected', 'Draft'].includes(c.status),
  )
  if (id && !target) return <Empty>This listing is unavailable for editing.</Empty>
  return <Form key={id || 'new'} d={d} target={target} />
}
function Form({ d, target }) {
  const { user, db } = d,
    navigate = useNavigate()
  const [form, setForm] = useState(
    () =>
      target || {
        make: '',
        model: '',
        year: '',
        mileage: '',
        price: '',
        reserve: '',
        location: 'Amman',
        type: 'sale',
        timeLeft: '24:00:00',
        description: '',
        photo: '',
        image: null,
        ...oldDraft(user.id),
      },
  )
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const update = (changes) => setForm((prev) => ({ ...prev, ...changes }))
  const bind = (key) => ({
    name: key,
    value: form[key] ?? '',
    onChange: (e) => update({ [key]: e.target.value }),
  })
  const image = form.image || cars.find((c) => c.id === form.photo)?.image
  const auction = form.type === 'auction'
  async function upload(e) {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ''
    setBusy(true)
    setError('')
    try {
      update({ image: await readPhoto(file), photo: '' })
    } catch (e) {
      setError(e.message || 'Cannot read image.')
    } finally {
      setBusy(false)
    }
  }
  function submit(e) {
    e.preventDefault()
    const draft = e.nativeEvent.submitter?.value === 'draft'
    if (!form.make.trim() || !form.model.trim()) return setError('Enter a make and model to continue.')
    if (!draft && !form.location.trim()) return setError('Enter the vehicle location.')
    if (!draft && !image) return setError('Choose or upload a cover photo.')
    if (!draft && auction && Number(form.reserve) < Number(form.price))
      return setError('Reserve cannot be below the starting price.')
    const car = {
      ...form,
      make: form.make.trim(),
      model: form.model.trim(),
      location: form.location.trim(),
      id: target?.id || uid(),
      seller: user.id,
      status: draft ? 'Draft' : 'Pending',
      reason: '',
      created: Date.now(),
    }
    if (!draft)
      for (const field of ['year', 'mileage', 'price', 'reserve']) car[field] = Number(car[field])
    if (save({ listings: target ? replace(db.listings, car) : [car, ...db.listings] })) {
      if (!target) sessionStorage.removeItem('mazad:draft:' + user.id)
      navigate('/seller/listings?id=' + car.id)
    }
  }
  return (
    <form onSubmit={submit} className="mz-split">
      <div className="mz-stack">
        <Panel name="01  /  Vehicle details">
          <div className="mz-pad mz-fields">
            <label>
              Make
              <input required maxLength="25" placeholder="Porsche" {...bind('make')} />
            </label>
            <label>
              Model
              <input required maxLength="50" placeholder="911 GT3 RS" {...bind('model')} />
            </label>
            <label>
              Year
              <input
                type="number"
                min="1886"
                max={new Date().getFullYear() + 1}
                required
                {...bind('year')}
              />
            </label>
            <label>
              Mileage (km)
              <input type="number" min="0" max="9999999" required {...bind('mileage')} />
            </label>
            <label>
              Location
              <input required maxLength="40" {...bind('location')} />
            </label>
            <label>
              Listing type
              <select {...bind('type')}>
                <option value="sale">Direct sale</option>
                <option value="auction">Timed auction</option>
              </select>
            </label>
            <label className="wide">
              Description
              <textarea
                maxLength="600"
                placeholder="Condition, service history, optional equipment…"
                {...bind('description')}
              />
            </label>
          </div>
        </Panel>
        <Panel name="02  /  Pricing">
          <div className="mz-pad mz-fields">
            <label>
              {auction ? 'Starting' : 'Asking'} price (USD)
              <input type="number" min="2" max="999999999" required {...bind('price')} />
            </label>
            {auction && (
              <>
                <label>
                  Reserve (USD)
                  <input
                    type="number"
                    min={form.price || 2}
                    max="999999999"
                    required
                    {...bind('reserve')}
                  />
                </label>
                <label>
                  Duration
                  <select {...bind('timeLeft')}>
                    {[1, 6, 24, 48, 72].map((n) => (
                      <option key={n} value={String(n).padStart(2, '0') + ':00:00'}>
                        {n} hours
                      </option>
                    ))}
                  </select>
                </label>
                <small>The timer starts on approval. Bids rise by at least $1,000.</small>
              </>
            )}
          </div>
        </Panel>
      </div>
      <Panel name="Listing preview">
        {image ? (
          <img className="mz-cover" src={image} alt="Cover preview" />
        ) : (
          <Empty>Choose a cover image below.</Empty>
        )}
        <div className="mz-pad mz-stack">
          <h2>{title(form).trim() || 'Your vehicle'}</h2>
          <p>
            {form.year} · {form.location} · {formatUsd(form.price)}
          </p>
          <label>
            Upload cover photo
            <input
              type="file"
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={upload}
            />
          </label>
          <small>Or choose a sample photo</small>
          <div className="mz-photos">
            {cars.map((c) => (
              <button
                type="button"
                key={c.id}
                disabled={busy}
                onClick={() => {
                  update({ photo: c.id, image: null })
                  setError('')
                }}
                aria-pressed={form.photo === c.id}
              >
                <img src={c.image} alt={title(c)} />
              </button>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <Action tone="primary" disabled={busy} type="submit" value="pending">
            Submit for review
          </Action>
          <Action disabled={busy} type="submit" formNoValidate value="draft">
            Save draft
          </Action>
        </div>
      </Panel>
    </form>
  )
}
