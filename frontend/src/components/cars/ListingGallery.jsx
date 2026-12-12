import { useState } from 'react'
import { title } from '../../services/garage'
export default function ListingGallery({ car }) {
  const [active, setActive] = useState(0)
  const images = [car.image, ...(car.extraPhotos || [])]
  return (
    <>
      <img className="mz-cover" alt={title(car) + ' photo ' + (active + 1)} src={images[active]} />
      {images.length > 1 && (
        <div className="mp-tiles">
          {images.map((src, i) => (
            <button type="button" key={i} aria-pressed={active === i} onClick={() => setActive(i)}>
              <img alt={'Review photo ' + (i + 1)} src={src} />
            </button>
          ))}
        </div>
      )}
    </>
  )
}
