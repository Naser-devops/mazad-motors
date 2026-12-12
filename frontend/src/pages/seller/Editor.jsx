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
  const scale = Math.min(1, 1100 / bitmap.width, 800 / bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width * scale
  canvas.height = bitmap.height * scale
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.72)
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
        location: user.city || 'Amman',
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
  const uploaded = [form.image, ...(form.extraPhotos || [])].filter(Boolean)
  function applyPhotos(photos) {
    update({ image: photos[0] || null, photo: '', extraPhotos: photos.slice(1) })
    setError('')
  }
  async function upload(e) {
    const files = Array.from(e.target.files)
    e.target.value = ''
    if (!files.length) return
    if (files.length + uploaded.length > 5) return setError('Keep at most five photos per listing.')
    setBusy(true)
    setError('')
    try {
      const photos = [...uploaded]
      for (const file of files) {
        const src = await readPhoto(file)
        if (!photos.includes(src)) photos.push(src)
      }
      if (photos.join('').length > 1500000)
        throw Error('The photo set is too large for this demo. Choose fewer or smaller images.')
      applyPhotos(photos)
      if (photos.length < files.length + uploaded.length) setError('Duplicate photos were skipped.')
    } catch (e) {
      setError(e.message || 'Cannot read image.')
    } finally {
      setBusy(false)
    }
  }
  function submit(e) {
    e.preventDefault()
    if (busy) return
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
            Upload photos
            <input
              type="file"
              multiple
              disabled={busy}
              accept="image/jpeg,image/png,image/webp"
              onChange={upload}
            />
          </label>
          <small>
            Up to 5 images · JPG, PNG or WebP · 8 MB each before compression. The first image is your
            cover.
          </small>
          {uploaded.length > 0 ? (
            <div className="mp-upload">
              {uploaded.map((src, i) => (
                <div key={i}>
                  <img src={src} alt={'Uploaded photo ' + (i + 1)} />
                  {i === 0 ? (
                    <b>Cover</b>
                  ) : (
                    <Action
                      disabled={busy}
                      onClick={() => applyPhotos([src, ...uploaded.filter((_, j) => j !== i)])}
                    >
                      Make cover
                    </Action>
                  )}
                  <Action
                    disabled={busy}
                    aria-label={'Remove photo ' + (i + 1)}
                    onClick={() => applyPhotos(uploaded.filter((_, j) => j !== i))}
                  >
                    Remove
                  </Action>
                </div>
              ))}
            </div>
          ) : (
            <>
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
            </>
          )}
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
