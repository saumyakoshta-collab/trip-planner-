import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CloudSun,
  Compass,
  Heart,
  Home,
  LogOut,
  MapPin,
  MessageCircle,
  Mountain,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings,
  Share2,
  Sparkles,
  Sun,
  Ticket,
  Trash2,
  Users,
  WalletCards,
  X,
} from 'lucide-react'
import { supabase } from './lib/supabase'
import AuthPage from './components/authpage'
import RouteMap, { type MapPlace } from './components/RouteMap'
import './App.css'

type Activity = {
  id: string
  time: string
  period: string
  title: string
  detail: string
  meta: string
  image: string
  tone: 'terracotta' | 'sage' | 'blue'
}

type TripDay = {
  date: string
  activities: Activity[]
}

type Reservation = {
  id: string
  name: string
  time: string
  status: 'Confirmed' | 'Pending'
  kind: 'ticket' | 'dining'
}

type Destination = {
  id: string
  city: string
  region: string
  category: string
  season: string
  coverTitle: string
  image: string
  imageAlt: string
  days: TripDay[]
  reservations: Reservation[]
  budget: number
  spent: number
  weather: {
    temperature: string
    description: string
    high: string
    low: string
    rain: string
    note: string
  }
  ideaTitle: string
  ideaLead: string
  ideaDescription: string
  ideaMeta: string
  ideaImage: string
  ideaAlt: string
}

const indiaDestinations: Destination[] = [
  {
    id: 'goa',
    city: 'Goa',
    region: 'India',
    category: 'COAST & CULTURE',
    season: 'ARABIAN SEA · WINTER 2027',
    coverTitle: 'Goa, at your pace.',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1400&q=88',
    imageAlt: 'A sunny stretch of coastline in Goa, India',
    days: [
      {
        date: '2027-01-12',
        activities: [
          { id: 'goa-arrival', time: '2:00', period: 'PM', title: 'Check in near Panjim', detail: 'Settle in, then take it slow', meta: 'Fontainhas guesthouse', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
          { id: 'fontainhas', time: '5:00', period: 'PM', title: 'Fontainhas lanes', detail: 'Portuguese-era homes & pastel streets', meta: 'Easy evening walk', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
        ],
      },
      {
        date: '2027-01-13',
        activities: [
          { id: 'aguada', time: '9:00', period: 'AM', title: 'Fort Aguada', detail: 'Sea views from the old ramparts', meta: 'Allow 1 hr 30 min', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
          { id: 'candolim', time: '4:30', period: 'PM', title: 'Candolim Beach', detail: 'Stay for a west-coast sunset', meta: 'Golden hour · 6:10 PM', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
        ],
      },
      {
        date: '2027-01-14',
        activities: [
          { id: 'old-goa', time: '10:00', period: 'AM', title: 'Old Goa heritage walk', detail: 'Basilicas, courtyards & quiet lanes', meta: 'Heritage district', image: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
          { id: 'spice-farm', time: '1:30', period: 'PM', title: 'A spice plantation lunch', detail: 'Local thali under the palms', meta: 'Book ahead', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
        ],
      },
      {
        date: '2027-01-15',
        activities: [
          { id: 'palolem', time: '9:00', period: 'AM', title: 'Palolem by the sea', detail: 'One last barefoot morning', meta: 'South Goa · Beach time', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
        ],
      },
    ],
    reservations: [
      { id: 'goa-stay', name: 'Fontainhas guesthouse', time: 'Tue, 2:00 PM', status: 'Confirmed', kind: 'dining' },
      { id: 'goa-dinner', name: 'Panjim dinner table', time: 'Tue, 7:30 PM', status: 'Pending', kind: 'dining' },
      { id: 'goa-transfer', name: 'Airport transfer', time: 'Tue, 12:30 PM', status: 'Confirmed', kind: 'ticket' },
    ],
    budget: 35000,
    spent: 28400,
    weather: { temperature: '29°', description: 'Warm & mostly sunny', high: '32°', low: '22°', rain: '5%', note: 'Pack light layers, sunscreen and something for a breezy beach evening.' },
    ideaTitle: 'Sunset at Chapora Fort',
    ideaLead: 'A view worth the climb.',
    ideaDescription: 'Go just before sunset for a breezy walk along the old laterite walls and a wide-open view over the Arabian Sea.',
    ideaMeta: 'North Goa · Best near sunset',
    ideaImage: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85',
    ideaAlt: 'The Arabian Sea coast near Goa',
  },
  {
    id: 'manali',
    city: 'Manali',
    region: 'Himachal Pradesh',
    category: 'HIMALAYAN ESCAPE',
    season: 'HIMACHAL · WINTER 2027',
    coverTitle: 'Find your mountain air.',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1400&q=88',
    imageAlt: 'Snowy Himalayan mountains near Manali, India',
    days: [
      { date: '2027-02-14', activities: [
        { id: 'manali-arrival', time: '1:00', period: 'PM', title: 'Check in by the Beas', detail: 'Mountain views and a warm cup of chai', meta: 'Old Manali', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
        { id: 'old-manali', time: '4:30', period: 'PM', title: 'Old Manali wander', detail: 'Wooden homes, cafés & cedar air', meta: 'Easy afternoon stroll', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
      ] },
      { date: '2027-02-15', activities: [
        { id: 'hadimba', time: '9:00', period: 'AM', title: 'Hadimba Devi Temple', detail: 'A cedar forest and a quiet shrine', meta: 'Allow 1 hr', image: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
        { id: 'solang', time: '12:30', period: 'PM', title: 'Solang Valley', detail: 'Snowy peaks and wide-open views', meta: 'Check road conditions', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
      ] },
      { date: '2027-02-16', activities: [
        { id: 'vashisht', time: '10:00', period: 'AM', title: 'Vashisht village', detail: 'Hot springs and mountain paths', meta: 'Take it at an easy pace', image: 'https://images.unsplash.com/photo-1605640840605-14ac1855827b?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
      ] },
      { date: '2027-02-17', activities: [
        { id: 'manali-chai', time: '9:30', period: 'AM', title: 'One last chai in the hills', detail: 'A slow morning before heading home', meta: 'Old Manali', image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
      ] },
    ],
    reservations: [
      { id: 'manali-stay', name: 'Riverside mountain stay', time: 'Sun, 1:00 PM', status: 'Confirmed', kind: 'dining' },
      { id: 'solang-ride', name: 'Solang Valley transfer', time: 'Mon, 8:30 AM', status: 'Pending', kind: 'ticket' },
      { id: 'manali-cab', name: 'Volvo bus pickup', time: 'Wed, 9:30 AM', status: 'Confirmed', kind: 'ticket' },
    ],
    budget: 42000,
    spent: 31800,
    weather: { temperature: '6°', description: 'Crisp, with snowy spells', high: '10°', low: '-2°', rain: '20%', note: 'Carry warm layers and check local road updates before heading to Solang.' },
    ideaTitle: 'A quiet walk in Old Manali',
    ideaLead: 'Take the cedar-lined way.',
    ideaDescription: 'Cross the wooden bridge and follow the forest path above Old Manali for crisp air, river sounds and a slower start to the day.',
    ideaMeta: 'Old Manali · Easy forest walk',
    ideaImage: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85',
    ideaAlt: 'Himalayan peaks around Manali',
  },
  {
    id: 'jaipur',
    city: 'Jaipur',
    region: 'Rajasthan',
    category: 'PINK CITY HERITAGE',
    season: 'RAJASTHAN · SPRING 2027',
    coverTitle: 'A little colour in Jaipur.',
    image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1400&q=88',
    imageAlt: 'Hawa Mahal in Jaipur, Rajasthan',
    days: [
      { date: '2027-03-05', activities: [
        { id: 'jaipur-arrival', time: '2:00', period: 'PM', title: 'Settle into the Pink City', detail: 'Check in, then explore the old lanes', meta: 'Old City', image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
        { id: 'hawa-mahal', time: '4:30', period: 'PM', title: 'Hawa Mahal at golden hour', detail: 'The Palace of Winds from the street', meta: 'Best light late afternoon', image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
      ] },
      { date: '2027-03-06', activities: [
        { id: 'amer-fort', time: '9:00', period: 'AM', title: 'Amber Fort', detail: 'Courtyards above Maota Lake', meta: 'Allow 2–3 hours', image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
        { id: 'panna-meena', time: '1:00', period: 'PM', title: 'Panna Meena ka Kund', detail: 'A beautiful old stepwell nearby', meta: 'Short walk from Amber Fort', image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
      ] },
      { date: '2027-03-07', activities: [
        { id: 'city-palace', time: '10:00', period: 'AM', title: 'City Palace & Jantar Mantar', detail: 'A morning among royal courtyards', meta: 'Old City · Book tickets ahead', image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
        { id: 'bazaars', time: '4:00', period: 'PM', title: 'Bapu Bazaar', detail: 'Textiles, block prints & local snacks', meta: 'Bring time to browse', image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
      ] },
      { date: '2027-03-08', activities: [
        { id: 'nahargarh', time: '8:00', period: 'AM', title: 'A final city-view chai', detail: 'One more look over the rooftops', meta: 'Nahargarh viewpoint', image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
      ] },
    ],
    reservations: [
      { id: 'jaipur-stay', name: 'Haveli stay in the Old City', time: 'Fri, 2:00 PM', status: 'Confirmed', kind: 'dining' },
      { id: 'amber-ticket', name: 'Amber Fort entry', time: 'Sat, 9:00 AM', status: 'Pending', kind: 'ticket' },
      { id: 'jaipur-dinner', name: 'Rajasthani thali dinner', time: 'Fri, 7:30 PM', status: 'Confirmed', kind: 'dining' },
    ],
    budget: 28000,
    spent: 19500,
    weather: { temperature: '27°', description: 'Sunny & pleasantly warm', high: '31°', low: '16°', rain: '2%', note: 'Start forts early, keep water handy and save the bazaars for late afternoon.' },
    ideaTitle: 'Sunset from Nahargarh Fort',
    ideaLead: 'Watch the city turn rose-gold.',
    ideaDescription: 'Head up to Nahargarh before sunset for a sweeping view of Jaipur’s rooftops and the Aravalli hills.',
    ideaMeta: 'Aravalli Hills · Go before sunset',
    ideaImage: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85',
    ideaAlt: 'Pink sandstone architecture in Jaipur',
  },
  {
    id: 'kerala',
    city: 'Kerala',
    region: 'South India',
    category: 'BACKWATERS & TEA HILLS',
    season: 'KERALA · WINTER 2027',
    coverTitle: 'Follow the green.',
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=88',
    imageAlt: 'A palm-lined backwater in Kerala, India',
    days: [
      { date: '2027-12-18', activities: [
        { id: 'kochi-arrival', time: '1:00', period: 'PM', title: 'Fort Kochi check-in', detail: 'A shady lane near the waterfront', meta: 'Fort Kochi', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
        { id: 'kochi-evening', time: '5:00', period: 'PM', title: 'Along the harbour', detail: 'Watch the Chinese fishing nets at dusk', meta: 'Easy waterfront stroll', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
      ] },
      { date: '2027-12-19', activities: [
        { id: 'tea-gardens', time: '9:00', period: 'AM', title: 'Munnar tea gardens', detail: 'Rolling green hills and cool air', meta: 'Plan for a scenic drive', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
        { id: 'tea-tasting', time: '2:30', period: 'PM', title: 'A tea tasting in Munnar', detail: 'Learn how the leaves make the cup', meta: 'Local tea estate', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=600&q=85', tone: 'blue' },
      ] },
      { date: '2027-12-20', activities: [
        { id: 'alleppey', time: '10:00', period: 'AM', title: 'Alleppey backwaters', detail: 'Glide past village life and palms', meta: 'Houseboat day trip', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=85', tone: 'sage' },
      ] },
      { date: '2027-12-21', activities: [
        { id: 'kerala-breakfast', time: '9:00', period: 'AM', title: 'One last appam & stew', detail: 'A slow breakfast before the journey home', meta: 'Fort Kochi', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=85', tone: 'terracotta' },
      ] },
    ],
    reservations: [
      { id: 'kerala-stay', name: 'Fort Kochi homestay', time: 'Sat, 1:00 PM', status: 'Confirmed', kind: 'dining' },
      { id: 'munnar-drive', name: 'Munnar car & driver', time: 'Sun, 7:30 AM', status: 'Pending', kind: 'ticket' },
      { id: 'backwater-boat', name: 'Alleppey boat day', time: 'Mon, 10:00 AM', status: 'Confirmed', kind: 'ticket' },
    ],
    budget: 45000,
    spent: 32600,
    weather: { temperature: '28°', description: 'Tropical & bright', high: '31°', low: '23°', rain: '8%', note: 'Light cottons are comfortable; bring a layer for cooler Munnar mornings.' },
    ideaTitle: 'A slow morning on the backwaters',
    ideaLead: 'Let the river set the pace.',
    ideaDescription: 'Choose a small boat ride through the quieter canals near Alleppey and watch daily life unfold along the banks.',
    ideaMeta: 'Alleppey · Early morning is calmest',
    ideaImage: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85',
    ideaAlt: 'A quiet palm-lined Kerala backwater',
  },
]

const defaultCoords: Record<string, { lat: number; lng: number }> = {
  goa: { lat: 15.4909, lng: 73.8278 },
  manali: { lat: 32.2432, lng: 77.1892 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  kerala: { lat: 9.9312, lng: 76.2673 },
}

function formatRupees(amount: number) {
  return `₹${amount.toLocaleString('en-IN')}`
}

const dayFormatter = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' })
const shortDayFormatter = new Intl.DateTimeFormat('en', { weekday: 'short' })
const dateNumberFormatter = new Intl.DateTimeFormat('en', { day: 'numeric' })
const tripStartFormatter = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' })
const tripEndFormatter = new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric' })

function getDate(date: string) {
  return new Date(`${date}T12:00:00`)
}

function formatTripDateRange(tripDays: TripDay[]) {
  const firstDay = tripDays[0]
  const lastDay = tripDays[tripDays.length - 1]
  return `${tripStartFormatter.format(getDate(firstDay.date))} — ${tripEndFormatter.format(getDate(lastDay.date))} · ${tripDays.length} days`
}

type ModalProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [selectedDestination, setSelectedDestination] = useState(indiaDestinations[0])
  const [days, setDays] = useState(indiaDestinations[0].days)
  const [activeDay, setActiveDay] = useState(0)
  const [activeView, setActiveView] = useState<'overview' | 'itinerary' | 'explore' | 'bookings'>('itinerary')
  const [saved, setSaved] = useState(false)
  const [nightTheme, setNightTheme] = useState(false)
  const [budget, setBudget] = useState(indiaDestinations[0].budget)
  const [showWeather, setShowWeather] = useState(false)
  const [showAllBookings, setShowAllBookings] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showTripMenu, setShowTripMenu] = useState(false)
  const [activeActivityMenu, setActiveActivityMenu] = useState<string | null>(null)
  const [dialog, setDialog] = useState<'search' | 'activity' | 'idea' | 'settings' | 'messages' | null>(null)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [travelerCount, setTravelerCount] = useState(3)
  const [reservations, setReservations] = useState(indiaDestinations[0].reservations)
  const [activityTitle, setActivityTitle] = useState('')
  const [activityTime, setActivityTime] = useState('12:00')
  const [activityNote, setActivityNote] = useState('')
  const [messages, setMessages] = useState([`What should we explore first in ${indiaDestinations[0].city}?`])
  const [messageDraft, setMessageDraft] = useState('')
  const [activeNav, setActiveNav] = useState('itinerary')

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => listener.subscription.unsubscribe()
  }, [])

  const currentDay = days[activeDay] ?? days[0]
  const budgetProgress = budget > 0 ? Math.min(100, (selectedDestination.spent / budget) * 100) : 100
  const filteredActivities = useMemo(() => {
    const searchTerm = query.trim().toLowerCase()
    return days.flatMap((day, dayIndex) =>
      day.activities
        .filter((activity) =>
          `${activity.title} ${activity.detail} ${activity.meta}`.toLowerCase().includes(searchTerm),
        )
        .map((activity) => ({ ...activity, dayIndex, date: day.date })),
    )
  }, [days, query])

  const mapPlaces: MapPlace[] = useMemo(() => {
    const base = defaultCoords[selectedDestination.id] ?? { lat: 20.5937, lng: 78.9629 }
    return (currentDay?.activities ?? []).map((activity, idx) => ({
      id: activity.id,
      name: activity.title,
      category: activity.meta,
      best_time_to_visit: `${activity.time} ${activity.period}`,
      lat: base.lat + idx * 0.015,
      lng: base.lng + idx * 0.015,
    }))
  }, [currentDay, selectedDestination.id])

  function showMessage(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }

  function goToSection(navId: 'overview' | 'itinerary' | 'explore' | 'bookings') {
    if (navId === 'overview' || navId === 'itinerary' || navId === 'explore' || navId === 'bookings') {
      setActiveView(navId)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    setShowNotifications(false)
    setShowProfile(false)
    setActiveNav(navId)
  }

  function changeDay(direction: number) {
    setActiveDay((day) => Math.min(days.length - 1, Math.max(0, day + direction)))
  }

  function selectDestination(destination: Destination) {
    setSelectedDestination(destination)
    setDays(destination.days)
    setReservations(destination.reservations)
    setBudget(destination.budget)
    setActiveDay(0)
    setSaved(false)
    setShowAllBookings(false)
    setShowWeather(false)
    setShowTripMenu(false)
    setActiveActivityMenu(null)
    setQuery('')
    setDialog(null)
    setMessages([`What should we explore first in ${destination.city}?`])
    setActiveView('itinerary')
    setActiveNav('itinerary')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showMessage(`${destination.city} trip opened.`)
  }

  function addDay() {
    const lastDate = getDate(days[days.length - 1].date)
    lastDate.setDate(lastDate.getDate() + 1)
    const nextDate = [
      lastDate.getFullYear(),
      String(lastDate.getMonth() + 1).padStart(2, '0'),
      String(lastDate.getDate()).padStart(2, '0'),
    ].join('-')
    setDays((allDays) => [...allDays, { date: nextDate, activities: [] }])
    setActiveDay(days.length)
    showMessage('A new day is ready for your plans.')
  }

  function addActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = activityTitle.trim()
    if (!title) return

    const [hourPart = '12', minutePart = '00'] = activityTime.split(':')
    const hour = Number(hourPart)
    const period = hour >= 12 ? 'PM' : 'AM'
    const time = `${hour % 12 || 12}:${minutePart}`
    const newActivity: Activity = {
      id: `activity-${Date.now()}`,
      time,
      period,
      title,
      detail: activityNote.trim() || `A new stop on your ${selectedDestination.city} journey`,
      meta: 'Added to your itinerary',
      image: selectedDestination.image,
      tone: 'blue',
    }

    setDays((allDays) =>
      allDays.map((day, index) =>
        index === activeDay ? { ...day, activities: [...day.activities, newActivity] } : day,
      ),
    )
    setActivityTitle('')
    setActivityNote('')
    setActivityTime('12:00')
    setDialog(null)
    showMessage(`${title} added to your itinerary.`)
  }

  function removeActivity(activityId: string, title: string) {
    setDays((allDays) =>
      allDays.map((day, index) =>
        index === activeDay
          ? { ...day, activities: day.activities.filter((activity) => activity.id !== activityId) }
          : day,
      ),
    )
    setActiveActivityMenu(null)
    showMessage(`${title} removed from your day.`)
  }

  function addIdeaToItinerary() {
    const idea: Activity = {
      id: `idea-${Date.now()}`,
      time: '5:30',
      period: 'PM',
      title: selectedDestination.ideaTitle,
      detail: selectedDestination.ideaDescription,
      meta: 'A local trip idea',
      image: selectedDestination.ideaImage,
      tone: 'terracotta',
    }
    setDays((allDays) =>
      allDays.map((day, index) =>
        index === activeDay ? { ...day, activities: [...day.activities, idea] } : day,
      ),
    )
    setDialog(null)
    goToSection('itinerary')
    showMessage(`${selectedDestination.ideaTitle} added to your itinerary.`)
  }

  function toggleReservation(reservationId: string) {
    setReservations((items) =>
      items.map((reservation) =>
        reservation.id === reservationId
          ? { ...reservation, status: reservation.status === 'Confirmed' ? 'Pending' : 'Confirmed' }
          : reservation,
      ),
    )
  }

  function addTraveler() {
    setTravelerCount((count) => count + 1)
    showMessage('Traveler added to your trip.')
  }

  function shareTrip() {
    setShowTripMenu(false)
    if (!navigator.clipboard) {
      showMessage(`Trip link: india-trip.local/${selectedDestination.id}`)
      return
    }
    void navigator.clipboard
      .writeText(window.location.href)
      .then(() => showMessage('Trip link copied to clipboard.'))
      .catch(() => showMessage('Could not copy the trip link.'))
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = messageDraft.trim()
    if (!message) return
    setMessages((items) => [...items, message])
    setMessageDraft('')
  }

  const visibleReservations = showAllBookings ? reservations : reservations.slice(0, 2)
  const userEmail = session?.user?.email ?? ''
  const userInitials = userEmail ? userEmail.slice(0, 2).toUpperCase() : 'MK'

  if (!session) {
    return <AuthPage />
  }

  return (
    <div className={nightTheme ? 'app-shell theme-night' : 'app-shell'}>
      <aside className="nav-rail" aria-label="Primary navigation">
        <button className="brand-mark" type="button" aria-label="Go to trip overview" onClick={() => goToSection('overview')}>
          <Compass size={22} strokeWidth={1.8} />
        </button>
        <nav>
          <button
            className={activeNav === 'overview' ? 'nav-button active' : 'nav-button'}
            type="button"
            aria-label="Trip overview"
            title="Overview"
            onClick={() => goToSection('overview')}
          >
            <Home size={19} />
          </button>
          <button
            className={activeNav === 'itinerary' ? 'nav-button active' : 'nav-button'}
            type="button"
            aria-label="Itinerary"
            title="Itinerary"
            onClick={() => goToSection('itinerary')}
          >
            <MapPin size={19} />
          </button>
          <button
            className={activeNav === 'explore' ? 'nav-button active' : 'nav-button'}
            type="button"
            aria-label="Explore India"
            title="Explore India"
            onClick={() => goToSection('explore')}
          >
            <Mountain size={19} />
          </button>
          <button
            className={activeNav === 'bookings' ? 'nav-button active' : 'nav-button'}
            type="button"
            aria-label="Reservations"
            title="Reservations"
            onClick={() => goToSection('bookings')}
          >
            <Ticket size={19} />
          </button>
          <button
            className={activeNav === 'messages' ? 'nav-button active' : 'nav-button'}
            type="button"
            aria-label="Trip messages"
            title="Messages"
            onClick={() => {
              setActiveNav('messages')
              setDialog('messages')
            }}
          >
            <MessageCircle size={19} />
          </button>
          <button
            className={saved ? 'nav-button active' : 'nav-button'}
            type="button"
            aria-label={saved ? 'Remove trip from saved' : 'Save trip'}
            title={saved ? 'Saved trip' : 'Save trip'}
            onClick={() => {
              setSaved((value) => !value)
              showMessage(saved ? `${selectedDestination.city} removed from saved trips.` : `${selectedDestination.city} saved for later.`)
            }}
          >
            <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
          </button>
        </nav>
        <button
          className="nav-button nav-bottom"
          type="button"
          aria-label="Settings"
          title="Settings"
          onClick={() => setDialog('settings')}
        >
          <Settings size={19} />
        </button>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div className="title-block">
            <button
              className="back-button"
              type="button"
              aria-label="Back to overview"
              onClick={() => goToSection('overview')}
            >
              <ChevronLeft size={17} />
            </button>
            <div>
              <p className="eyebrow">YOUR INDIA TRAVEL JOURNAL</p>
              <h1>{selectedDestination.city} <span>/</span> {selectedDestination.region}</h1>
            </div>
          </div>
          <div className="header-actions">
            <button className="icon-button" type="button" aria-label="Search your trip" onClick={() => setDialog('search')}>
              <Search size={18} />
            </button>
            <div className="popover-anchor">
              <button
                className="icon-button notification"
                type="button"
                aria-label="Notifications"
                aria-expanded={showNotifications}
                onClick={() => {
                  setShowNotifications((show) => !show)
                  setShowProfile(false)
                }}
              >
                <Bell size={18} />
              </button>
              {showNotifications && (
                <div className="header-popover notification-popover">
                  <p className="popover-label">YOUR NEXT RESERVATION</p>
                  <strong>{reservations[0]?.name ?? 'Your next stop'}</strong>
                  <span>{reservations[0]?.time ?? 'No time set yet'}</span>
                  <button type="button" onClick={() => goToSection('bookings')}>
                    View reservations <ArrowUpRight size={14} />
                  </button>
                </div>
              )}
            </div>
            <div className="popover-anchor">
              <button
                className="avatar"
                type="button"
                aria-label="Your profile"
                aria-expanded={showProfile}
                onClick={() => {
                  setShowProfile((show) => !show)
                  setShowNotifications(false)
                }}
              >
                {userInitials}
              </button>
              {showProfile && (
                <div className="header-popover profile-popover">
                  <strong>{userEmail || 'Traveler'}</strong>
                  <span>Traveling with {travelerCount - 1} friends</span>
                  <button type="button" onClick={() => setDialog('settings')}>
                    Trip preferences <Settings size={14} />
                  </button>
                  <button type="button" onClick={() => supabase.auth.signOut()}>
                    Log out <LogOut size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="dashboard" data-view={activeView}>
          <section className="itinerary-column" aria-label="Trip itinerary">
            <section className="trip-summary" id="overview" aria-label="Trip overview">
              <div className="destination-cover">
                <img
                  src={selectedDestination.image}
                  alt={selectedDestination.imageAlt}
                />
                <div className="cover-gradient" />
                <div className="cover-topline"><span>{selectedDestination.season}</span><span className="cover-dot" /></div>
                <div className="cover-copy">
                  <span>{selectedDestination.category}</span>
                  <strong>{selectedDestination.coverTitle}</strong>
                  <p>{formatTripDateRange(days)}</p>
                </div>
                <div className="cover-menu-wrap">
                  <button
                    className="cover-menu"
                    type="button"
                    aria-label="Trip options"
                    aria-expanded={showTripMenu}
                    onClick={() => setShowTripMenu((show) => !show)}
                  >
                    <MoreHorizontal size={19} />
                  </button>
                  {showTripMenu && (
                    <div className="cover-popover">
                      <button type="button" onClick={() => {
                        setSaved((value) => !value)
                        setShowTripMenu(false)
                        showMessage(saved ? `${selectedDestination.city} removed from saved trips.` : `${selectedDestination.city} saved for later.`)
                      }}>
                        <Heart size={15} /> {saved ? 'Unsave this trip' : 'Save this trip'}
                      </button>
                      <button type="button" onClick={shareTrip}><Share2 size={15} /> Share itinerary</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="trip-meta">
                <div className="traveler-meta">
                  <div className="meta-heading">
                    <p className="meta-label">TRAVEL COMPANIONS</p>
                    <span>{travelerCount} travelers</span>
                  </div>
                  <div className="traveler-row" aria-label={`${travelerCount} travelers`}>
                    <span className="traveler peach" title="Mina Kim">MK</span>
                    <span className="traveler blue" title="Jules Lee">JL</span>
                    <span className="traveler moss" title="Ari Nguyen">AN</span>
                    {travelerCount > 3 && <span className="traveler extra" title="New traveler">+{travelerCount - 3}</span>}
                    <button type="button" aria-label="Add a traveler" onClick={addTraveler}><Plus size={15} /></button>
                  </div>
                </div>
                <div className="trip-budget">
                  <div className="budget-topline">
                    <p className="meta-label">TRIP BUDGET</p>
                    <button type="button" onClick={() => setDialog('settings')}>Edit</button>
                  </div>
                  <strong>{formatRupees(selectedDestination.spent)} <span>of {formatRupees(budget)}</span></strong>
                  <div className="budget-track" aria-label={`${Math.round(budgetProgress)} percent of trip budget used`}>
                    <span style={{ width: `${budgetProgress}%` }} />
                  </div>
                  <p className="budget-note">{formatRupees(Math.max(0, budget - selectedDestination.spent))} left to wander</p>
                </div>
              </div>
            </section>

            <section className="day-section" id="itinerary">
              <div className="day-header">
                <div>
                  <p className="section-kicker"><span>01</span> THE PLAN</p>
                  <h2>{currentDay ? dayFormatter.format(getDate(currentDay.date)) : 'Your itinerary'}</h2>
                </div>
                <div className="day-controls">
                  <button type="button" aria-label="Previous day" disabled={activeDay === 0} onClick={() => changeDay(-1)}>
                    <ChevronLeft size={17} />
                  </button>
                  <button type="button" aria-label="Next day" disabled={activeDay === days.length - 1} onClick={() => changeDay(1)}>
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>

              <div className="day-strip" aria-label="Choose a day">
                {days.map((day, index) => (
                  <button
                    key={day.date}
                    className={activeDay === index ? 'day-pill active' : 'day-pill'}
                    type="button"
                    aria-pressed={activeDay === index}
                    onClick={() => setActiveDay(index)}
                  >
                    <span>{shortDayFormatter.format(getDate(day.date))}</span>
                    <strong>{dateNumberFormatter.format(getDate(day.date))}</strong>
                  </button>
                ))}
                <button className="add-day" type="button" aria-label="Add another trip day" onClick={addDay}>
                  <Plus size={17} />
                </button>
              </div>

              <div className="timeline">
                {currentDay?.activities.length ? currentDay.activities.map((activity) => (
                  <article className="activity-card" key={activity.id}>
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
                      <span className="activity-meta"><Clock3 size={13} /> {activity.meta}</span>
                    </div>
                    <div className="activity-actions">
                      <button
                        className="activity-menu"
                        type="button"
                        aria-label={`Options for ${activity.title}`}
                        aria-expanded={activeActivityMenu === activity.id}
                        onClick={() => setActiveActivityMenu((id) => id === activity.id ? null : activity.id)}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                      {activeActivityMenu === activity.id && (
                        <div className="activity-popover">
                          <button type="button" onClick={() => removeActivity(activity.id, activity.title)}>
                            <Trash2 size={14} /> Remove from day
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                )) : (
                  <div className="empty-day">
                    <Compass size={22} />
                    <strong>A day with room to roam</strong>
                    <span>Add a place, a meal, or leave it wonderfully open.</span>
                  </div>
                )}
                <button className="add-activity" type="button" onClick={() => setDialog('activity')}>
                  <Plus size={16} /> Add a stop to this day
                </button>
              </div>

              <div style={{ marginTop: 24 }}>
                <RouteMap
                  destination={`${selectedDestination.city}, ${selectedDestination.region}`}
                  places={mapPlaces}
                  onAddPlace={(rec: MapPlace) => {
                    const newActivity: Activity = {
                      id: `map-${Date.now()}`,
                      time: '4:00',
                      period: 'PM',
                      title: rec.name,
                      detail: rec.reason || `Recommended stop in ${selectedDestination.city}`,
                      meta: rec.category || 'Added from RouteMap',
                      image: selectedDestination.image,
                      tone: 'sage',
                    }
                    setDays((allDays) =>
                      allDays.map((day, index) =>
                        index === activeDay ? { ...day, activities: [...day.activities, newActivity] } : day,
                      ),
                    )
                    showMessage(`${rec.name} added to your itinerary.`)
                  }}
                />
              </div>
            </section>

            <section className="destinations-section" id="explore">
              <div className="destinations-heading">
                <div>
                  <p className="section-kicker"><span>03</span> EXPLORE INDIA</p>
                  <h2>Where will the road take you?</h2>
                  <p>Beach mornings, mountain air and old-city evenings.</p>
                </div>
                <span className="destination-count">{indiaDestinations.length} TRIP IDEAS</span>
              </div>
              <div className="destination-grid">
                {indiaDestinations.map((destination) => (
                  <button
                    className={selectedDestination.id === destination.id ? 'destination-choice selected' : 'destination-choice'}
                    key={destination.id}
                    type="button"
                    aria-pressed={selectedDestination.id === destination.id}
                    onClick={() => selectDestination(destination)}
                  >
                    <img src={destination.image} alt="" />
                    <span className="destination-shade" />
                    <span className="destination-card-copy">
                      <span>{destination.category}</span>
                      <strong>{destination.city}</strong>
                      <small>{destination.region}</small>
                    </span>
                    <span className="destination-arrow"><ArrowUpRight size={15} /></span>
                  </button>
                ))}
              </div>
            </section>
          </section>

          <aside className="side-panel" aria-label="Trip details">
            <section className="weather-card">
              <div className="weather-heading">
                <div>
                  <p className="section-kicker"><span>SEASON NOTES</span></p>
                  <strong>{selectedDestination.city} · {selectedDestination.region}</strong>
                </div>
                <button
                  type="button"
                  aria-label={showWeather ? 'Collapse weather forecast' : 'Expand weather forecast'}
                  aria-expanded={showWeather}
                  onClick={() => setShowWeather((show) => !show)}
                >
                  <ChevronDown className={showWeather ? 'chevron-open' : ''} size={17} />
                </button>
              </div>
              <div className="weather-main">
                <div className="weather-symbol"><Sun size={33} strokeWidth={1.5} /></div>
                <div>
                  <strong>{selectedDestination.weather.temperature}</strong>
                  <p>{selectedDestination.weather.description}</p>
                </div>
              </div>
              <div className="weather-details">
                <div><span>HIGH</span><strong>{selectedDestination.weather.high}</strong></div>
                <div><span>LOW</span><strong>{selectedDestination.weather.low}</strong></div>
                <div><span>RAIN</span><strong>{selectedDestination.weather.rain}</strong></div>
              </div>
              {showWeather && (
                <div className="forecast-note">
                  <CloudSun size={16} />
                  <span>{selectedDestination.weather.note}</span>
                </div>
              )}
            </section>

            <section className="booking-card" id="bookings">
              <div className="panel-heading">
                <div>
                  <p className="section-kicker"><span>02</span> THE DETAILS</p>
                  <h2>Reservations</h2>
                </div>
                <button
                  type="button"
                  aria-label={showAllBookings ? 'Show fewer reservations' : 'Show all reservations'}
                  aria-expanded={showAllBookings}
                  onClick={() => setShowAllBookings((show) => !show)}
                >
                  <ChevronRight className={showAllBookings ? 'chevron-open' : ''} size={17} />
                </button>
              </div>
              <div className="reservation-list">
                {visibleReservations.map((reservation) => (
                  <div className="reservation" key={reservation.id}>
                    <div className={reservation.kind === 'ticket' ? 'reservation-icon' : 'reservation-icon green'}>
                      {reservation.kind === 'ticket' ? <Ticket size={16} /> : <WalletCards size={16} />}
                    </div>
                    <div className="reservation-copy">
                      <strong>{reservation.name}</strong>
                      <p>{reservation.time}</p>
                    </div>
                    <button
                      className={reservation.status === 'Pending' ? 'status-pill pending' : 'status-pill'}
                      type="button"
                      aria-label={`${reservation.status}. Click to change status for ${reservation.name}`}
                      onClick={() => toggleReservation(reservation.id)}
                    >
                      {reservation.status}
                    </button>
                  </div>
                ))}
              </div>
              <button className="text-link" type="button" onClick={() => setShowAllBookings((show) => !show)}>
                {showAllBookings ? 'Show fewer' : 'See all reservations'} <ArrowUpRight size={14} />
              </button>
            </section>

            <section className="ideas-card" id="ideas">
              <img
                src={selectedDestination.ideaImage}
                alt={selectedDestination.ideaAlt}
              />
              <div className="ideas-overlay">
                <div className="idea-label"><Sparkles size={14} /><span>A LOCAL'S TIP</span></div>
                <p>{selectedDestination.ideaLead}</p>
                <strong>{selectedDestination.ideaTitle}</strong>
                <button type="button" onClick={() => setDialog('idea')}>
                  Explore this idea <ArrowUpRight size={14} />
                </button>
              </div>
            </section>

            <div className="travel-note">
              <MapPin size={15} />
              <span>Made for wandering, not rushing.</span>
            </div>
          </aside>
        </div>
      </main>

      {dialog === 'search' && (
        <Modal title="Find a moment in your trip" onClose={() => setDialog(null)}>
          <div className="search-field">
            <Search size={17} />
            <input
              autoFocus
              type="search"
              placeholder="Try a place, meal, or note"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="search-results">
            {filteredActivities.length ? filteredActivities.map((activity) => (
              <button
                type="button"
                className="search-result"
                key={`${activity.date}-${activity.id}`}
                onClick={() => {
                  setActiveDay(activity.dayIndex)
                  setDialog(null)
                  goToSection('itinerary')
                }}
              >
                <img src={activity.image} alt="" />
                <span><strong>{activity.title}</strong><small>{dayFormatter.format(getDate(activity.date))}</small></span>
                <ChevronRight size={16} />
              </button>
            )) : <p className="no-results">No itinerary stops match that search yet.</p>}
          </div>
        </Modal>
      )}

      {dialog === 'activity' && (
        <Modal title="Add a stop to your day" onClose={() => setDialog(null)}>
          <form className="activity-form" onSubmit={addActivity}>
            <label>
              Place or activity
              <input autoFocus required maxLength={70} value={activityTitle} onChange={(event) => setActivityTitle(event.target.value)} placeholder="e.g. Philosopher's Path" />
            </label>
            <div className="form-row">
              <label>
                Start time
                <input type="time" value={activityTime} onChange={(event) => setActivityTime(event.target.value)} />
              </label>
              <label>
                A little note
                <input maxLength={90} value={activityNote} onChange={(event) => setActivityNote(event.target.value)} placeholder="Optional" />
              </label>
            </div>
            <button className="primary-button" type="submit"><Plus size={16} /> Add to itinerary</button>
          </form>
        </Modal>
      )}

      {dialog === 'idea' && (
        <Modal title={`A little ${selectedDestination.city} inspiration`} onClose={() => setDialog(null)}>
          <div className="idea-modal">
            <img src={selectedDestination.ideaImage} alt={selectedDestination.ideaAlt} />
            <p>{selectedDestination.ideaDescription}</p>
            <div className="idea-meta"><MapPin size={15} /> {selectedDestination.ideaMeta}</div>
            <button className="primary-button" type="button" onClick={addIdeaToItinerary}><Plus size={16} /> Add to this day's plan</button>
          </div>
        </Modal>
      )}

      {dialog === 'settings' && (
        <Modal title="Trip preferences" onClose={() => setDialog(null)}>
          <div className="settings-content">
            <div className="settings-row">
              <div><strong>Quiet evening theme</strong><span>Switch to a deeper, low-light palette.</span></div>
              <button
                className={nightTheme ? 'switch active' : 'switch'}
                type="button"
                role="switch"
                aria-checked={nightTheme}
                aria-label="Toggle quiet evening theme"
                onClick={() => setNightTheme((enabled) => !enabled)}
              ><span /></button>
            </div>
            <div className="settings-row">
              <div><strong>Trip budget</strong><span>Set a spending target for this journey.</span></div>
              <label className="budget-control">
                <span>₹</span>
                <input
                  type="number"
                  aria-label="Trip budget"
                  min="0"
                  step="50"
                  value={budget}
                  onChange={(event) => setBudget(Math.max(0, Number(event.target.value)))}
                />
              </label>
            </div>
            <div className="settings-row">
              <div><strong>Trip dates</strong><span>{formatTripDateRange(days)} · {selectedDestination.city}, {selectedDestination.region}</span></div>
              <CalendarDays size={18} />
            </div>
            <div className="settings-row">
              <div><strong>Travel companions</strong><span>{travelerCount} people on this journey</span></div>
              <button className="subtle-button" type="button" onClick={addTraveler}><Users size={15} /> Add</button>
            </div>
          </div>
        </Modal>
      )}

      {dialog === 'messages' && (
        <Modal title="Trip notes with your crew" onClose={() => setDialog(null)}>
          <div className="message-thread">
            <div className="message-system"><Users size={14} /> Mina, Jules & Ari · {selectedDestination.city} trip</div>
            {messages.map((message, index) => (
              <div className={index === 0 ? 'message-bubble received' : 'message-bubble sent'} key={`${message}-${index}`}>
                {message}
              </div>
            ))}
          </div>
          <form className="message-form" onSubmit={sendMessage}>
            <input aria-label="Write a trip message" value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} placeholder="Share a thought with your crew…" />
            <button type="submit" aria-label="Send message" disabled={!messageDraft.trim()}><Send size={16} /></button>
          </form>
        </Modal>
      )}

      {showNotifications && (
        <button className="dismiss-layer" type="button" aria-label="Dismiss notifications" onClick={() => setShowNotifications(false)} />
      )}

      {toast && <div className="toast" role="status"><Check size={16} /> {toast}</div>}
    </div>
  )
}

export default App