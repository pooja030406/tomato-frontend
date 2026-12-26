import { Bike, MapPin, Search, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DataList, Logo } from '../components/ui'
import { restaurantService } from '../services/restaurantService'

const categories = [['🍕', 'Pizza'], ['🍛', 'Biryani'], ['🍔', 'Burgers'], ['🥟', 'Momos'], ['🥗', 'Healthy'], ['🍨', 'Desserts']]
const steps = [
  { Icon: UtensilsCrossed, title: 'Choose your food', text: 'Browse menus and build your cart.' },
  { Icon: ShoppingBag, title: 'Restaurant cooks', text: 'Follow your order as it is accepted and prepared.' },
  { Icon: Bike, title: 'Track your rider', text: 'See status, rider details and ETA on the way.' },
]
export default function Landing() {
  const [address, setAddress] = useState('')
  const go = useNavigate()
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-primary/10 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center justify-between p-4"><Logo />
          <div className="flex items-center gap-3"><Link className="font-semibold" to="/login">Log in</Link><Link className="btn" to="/register">Sign up</Link></div>
        </nav>
      </header>
      <section className="overflow-hidden bg-primary text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-[1.4fr_1fr] md:py-24">
          <div>
            <h1 className="text-5xl leading-none md:text-7xl">Hot food, tracked live to your door.</h1>
            <form className="mt-8 flex flex-col gap-2 rounded-2xl bg-white p-2 text-ink sm:flex-row" onSubmit={e => { e.preventDefault(); go('/customer', { state: { address } }) }}>
              <label className="flex flex-1 items-center gap-2 px-3"><MapPin className="text-primary" /><input required value={address} onChange={e => setAddress(e.target.value)} placeholder="Enter delivery location" className="w-full py-2 outline-none" /></label>
              <button className="btn"><Search size={18} />Find food</button>
            </form>
          </div>
          <div aria-hidden className="relative mx-auto hidden aspect-square w-80 place-items-center rounded-full bg-dark md:grid">
            <div className="grid size-64 place-items-center rounded-full border-8 border-soft bg-white text-9xl shadow-2xl">🍅</div>
            <span className="absolute bottom-4 left-0 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 font-semibold text-ink shadow-xl"><Bike className="text-primary" />Live rider tracking</span>
          </div>
        </div>
      </section>
      <main className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        <section><h2 className="mb-5 text-2xl">What are you craving?</h2>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-6">{categories.map(([icon, name]) => (
            <Link key={name} to="/customer" className="card text-center font-semibold transition hover:-translate-y-1"><span className="block text-4xl">{icon}</span>{name}</Link>
          ))}</div>
        </section>
        <DataList title="Featured restaurants" load={restaurantService.list} empty="No restaurants are available yet." />
        <section><h2 className="mb-5 text-2xl">How it works</h2>
          <ol className="grid gap-4 md:grid-cols-3">{steps.map(({ Icon, title, text }, i) => (
            <li key={title} className="card"><Icon className="mb-3 text-primary" /><h3>{i + 1}. {title}</h3><p className="text-muted">{text}</p></li>
          ))}</ol>
        </section>
      </main>
      <footer className="bg-dark px-4 py-10 text-white"><div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4"><strong className="text-xl">Tomato Live</strong><p>Food delivery with live rider dispatch.</p><Link to="/register">Partner or ride with us</Link></div></footer>
    </>
  )
}
