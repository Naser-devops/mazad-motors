import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Plus } from 'lucide-react'
import tunnel from '../../assets/images/porsche-tunnel.webp'
import ferrari from '../../assets/images/ferrari-f8.webp'
import bmw from '../../assets/images/bmw-interior.webp'
import { useAuth } from '../../context/AuthContext'

const slides = [
  [tunnel, 'Porsche 911 GT3 RS', 'Porsche tail lights in an amber-lit tunnel'],
  [ferrari, 'Ferrari F8 Tributo', 'Red Ferrari on a mountain road'],
  [bmw, 'BMW M4 Competition', 'Inside the BMW M4 cockpit'],
]
const answers = [
  [
    'What happens when I make an offer?',
    'The seller can accept, decline or propose a different price. Open Offers in My Garage to respond. Accepting a price reserves the vehicle until you complete payment.',
  ],
  [
    'How do I win an auction?',
    'Place the highest bid before the clock reaches zero. The final price must also reach the seller’s reserve. Find your result and claim a win under My bids.',
  ],
  [
    'Can I pay a deposit?',
    'For a price above $5,000, you can try a $5,000 deposit and pay the rest from Purchases. All payments here are simulated.',
  ],
  [
    'How do I collect a vehicle?',
    'Once the car is paid in full, select pickup or request a delivery quote in Purchases. You can review the fee before accepting it.',
  ],
]
export default function About() {
  const [index, setIndex] = useState(0)
  const [photo, model, alt] = slides[index]
  const { user } = useAuth()
  const paths = [
    ['Find a car', 'Browse direct listings and talk to the seller.', '/marketplace'],
    ['Bid at auction', 'See the high bid and check the time left.', '/auctions'],
    ...(user?.role === 'admin'
      ? [
          [
            'Review a listing',
            'Check a seller submission before it goes live.',
            '/admin/listings?review=1',
          ],
        ]
      : user?.role === 'buyer'
        ? [['Track your purchases', 'Follow a vehicle from payment to handover.', '/buyer/orders']]
        : [['Sell your car', 'Choose a price or set up a timed auction.', '/seller/add-car']]),
  ]
  return (
    <article className="mz mp-wrap">
      <div className="mp-intro">
        <div>
          <span className="mz-kicker">
            <MapPin size={15} /> Amman / Jordan
          </span>
          <h1>
            Made for drivers<i>.</i>
          </h1>
        </div>
        <p>
          MAZAD brings direct sales and timed auctions together in Jordan. Compare cars, speak to the
          seller and follow your purchase all the way to handover.
        </p>
      </div>
      <section className="mp-stage" aria-label="Vehicle gallery">
        <img key={index} src={photo} alt={alt} />
        <div className="mp-caption">
          <div aria-live="polite">
            <small>0{index + 1}　/　03</small>
            <strong>{model}</strong>
          </div>
          <div className="mz-actions">
            <button
              aria-label="Previous photo"
              onClick={() => setIndex((index + slides.length - 1) % slides.length)}
            >
              <ArrowLeft />
            </button>
            <button aria-label="Next photo" onClick={() => setIndex((index + 1) % slides.length)}>
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <div className="mp-routes">
        {paths.map(([label, copy, url], i) => (
          <Link to={url} key={label}>
            <span>0{i + 1}</span>
            <h2>{label}</h2>
            <p>{copy}</p>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
      <section className="mp-faq">
        <div>
          <span className="mz-kicker">The essentials</span>
          <h2>
            Before you start<i>.</i>
          </h2>
          <Link className="mz-link" to="/contact">
            Ask a question <ArrowUpRight size={16} />
          </Link>
        </div>
        <div>
          {answers.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus size={19} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </article>
  )
}
