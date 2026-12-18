import { useState } from 'react'
import {
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  Home,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  Ticket,
  WalletCards,
} from 'lucide-react'
import './App.css'

const tripDays = [
  { day: 'Tue', date: '14', active: false },
  { day: 'Wed', date: '15', active: true },
  { day: 'Thu', date: '16', active: false },
  { day: 'Fri', date: '17', active: false },
  { day: 'Sat', date: '18', active: false },
]

const activities = [
  {
    time: '8:30',
    period: 'AM',
    title: 'Fushimi Inari shrine',
    detail: 'Walk the torii gates',
    meta: '1 hr 30 min',
    image: 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?auto=format&fit=crop&w=600&q=85',
    tone: 'coral',
  },
  {
    time: '11:00',
    period: 'AM',
    title: 'Lunch at Gion',
    detail: 'Traditional wagyu & tea',
    meta: 'Reservation confirmed',
    image: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=600&q=85',
    tone: 'green',
  },
]

function App() {
  const [activeDay, setActiveDay] = useState(1)
  const [saved, setSaved] = useState(false)

  return (
    <div className="app-shell">
      <aside className="nav-rail" aria-label="Primary navigation">
        <button className="brand-mark" aria-label="Home">
          <Compass size={23} strokeWidth={2.2} />
        </button>
        <nav>
          <button className="nav-button" aria-label="Dashboard"><Home size={20} /></button>
          <button className="nav-button active" aria-label="Explore trips"><MapPin size={20} /></button>
          <button className="nav-button" aria-label="Bookings"><Ticket size={20} /></button>
          <button className="nav-button" aria-label="Messages"><MessageCircle size={20} /></button>
          <button className="nav-button" aria-label="Saved trips" onClick={() => setSaved(!saved)}>
            <Heart size={20} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </nav>
        <button className="nav-button nav-bottom" aria-label="Settings"><Settings size={20} /></button>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="title-block">
            <button className="back-button" aria-label="Back"><ChevronLeft size={18} /></button>
            <div>
              <p className="eyebrow">MY TRIP</p>
              <h1>Kyoto, Japan <span>•</span></h1>
            </div>
          </div>
          <div className="header-actions">
            <button className="icon-button" aria-label="Search"><Search size={19} /></button>
            <button className="icon-button notification" aria-label="Notifications"><Bell size={19} /></button>
            <button className="avatar" aria-label="User profile">MK</button>
          </div>
        </header>

        <div className="dashboard">
          <section className="itinerary">
            <div className="trip-summary">
              <div className="destination-cover">
                <img
                  src="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1000&q=88"
                  alt="Traditional Kyoto street"
                />
                <div className="cover-gradient" />
                <div className="cover-copy">
                  <span>SPRING 2026</span>
                  <strong>14—19 April</strong>
                </div>
                <button className="cover-menu" aria-label="Trip options"><MoreHorizontal size={20} /></button>
              </div>

              <div className="trip-meta">
                <div>
                  <p className="meta-label">TRAVELERS</p>
                  <div className="traveler-row">
                    <span className="traveler peach">MK</span>
                    <span className="traveler blue">JL</span>
                    <span className="traveler moss">AN</span>
                    <button aria-label="Add traveler"><Plus size={14} /></button>
                  </div>
                </div>
                <div className="trip-budget">
                  <p className="meta-label">TRIP BUDGET</p>
                  <strong>$2,840 <span>/ $3,500</span></strong>
                  <div className="budget-track"><span /></div>
                </div>
              </div>
            </div>

            <div className="day-header">
              <div>
                <p className="section-kicker">YOUR ITINERARY</p>
                <h2>Wednesday, 15 April</h2>
              </div>
              <div className="day-controls">
                <button aria-label="Previous day"><ChevronLeft size={16} /></button>
                <button aria-label="Next day"><ChevronRight size={16} /></button>
              </div>
            </div>

            <div className="day-strip">
              {tripDays.map((item, index) => (
                <button
                  key={item.date}
                  className={activeDay === index ? 'day-pill active' : 'day-pill'}
                  onClick={() => setActiveDay(index)}
                >
                  <span>{item.day}</span>
                  <strong>{item.date}</strong>
                </button>
              ))}
              <button className="add-day" aria-label="Add day"><Plus size={17} /></button>
            </div>

            <div className="timeline">
              {activities.map((activity) => (
                <article className="activity-card" key={activity.title}>
                  <div className="time-column">
                    <strong>{activity.time}</strong>
                    <span>{activity.period}</span>
                  </div>
                  <div className="activity-image">
                    <img src={activity.image} alt="" />
                  </div>
                  <div className="activity-copy">
                    <div className={`activity-dot ${activity.tone}`} />
                    <p>{activity.detail}</p>
                    <h3>{activity.title}</h3>
                    <span className="activity-meta"><CalendarDays size={14} /> {activity.meta}</span>
                  </div>
                  <button className="activity-menu" aria-label={`Options for ${activity.title}`}>
                    <MoreHorizontal size={18} />
                  </button>
                </article>
              ))}
              <button className="add-activity"><Plus size={17} /> Add activity</button>
            </div>
          </section>

          <aside className="side-panel">
            <section className="weather-card">
              <div className="weather-heading">
                <div>
                  <p>LOCAL WEATHER</p>
                  <strong>Wednesday</strong>
                </div>
                <button aria-label="Expand weather"><ChevronDown size={17} /></button>
              </div>
              <div className="weather-main">
                <div className="sun"><span /></div>
                <div>
                  <strong>21°</strong>
                  <p>Mostly sunny</p>
                </div>
              </div>
              <div className="weather-details">
                <div><span>HIGH</span><strong>24°</strong></div>
                <div><span>LOW</span><strong>16°</strong></div>
                <div><span>RAIN</span><strong>5%</strong></div>
              </div>
            </section>

            <section className="booking-card">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker">UP NEXT</p>
                  <h2>Reservations</h2>
                </div>
                <button aria-label="All reservations"><ChevronRight size={17} /></button>
              </div>
              <div className="reservation">
                <div className="reservation-icon"><Ticket size={17} /></div>
                <div>
                  <strong>Fushimi Inari</strong>
                  <p>Wed, 8:30 AM</p>
                </div>
                <span>Confirmed</span>
              </div>
              <div className="reservation">
                <div className="reservation-icon green"><WalletCards size={17} /></div>
                <div>
                  <strong>Gion restaurant</strong>
                  <p>Wed, 11:00 AM</p>
                </div>
                <span className="pending">Pending</span>
              </div>
            </section>

            <section className="ideas-card">
              <img
                src="https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=800&q=85"
                alt="Kyoto temple at sunset"
              />
              <div className="ideas-overlay">
                <Sparkles size={16} />
                <p>TRIP IDEA</p>
                <strong>Golden hour at Kiyomizu-dera</strong>
                <button>View suggestion</button>
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  )
}

export default App
