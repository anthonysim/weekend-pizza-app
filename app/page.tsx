import { menu, money } from '../lib/menu'
import { getSession } from '../lib/session'
import { isStaff } from '../lib/orders'
import { closedNotice, getStoreStatus } from '../lib/store'
import { AddPizza, MenuLink, Storefront } from './storefront'

export default async function Home() {
  const [session, storeStatus] = await Promise.all([getSession(), getStoreStatus()])
  const staff = session ? await isStaff(session.token) : false
  const notice = closedNotice(storeStatus)
  return <Storefront customerId={session?.user.id} staff={staff} orderingOpen={storeStatus.orderingOpen}>
    <main>
      <section className="hero">
        <div className="hero-photo">
          <img src="/hero.webp" alt="" fetchPriority="high" />
        </div>
        <div className="wrap hero-copy">
          <p className="eyebrow"><span aria-hidden="true">✳</span> WEEKEND CRUST PIZZA</p>
          <h1>THREE PIES.<br /><em>ONE GOOD NIGHT.</em></h1>
          <p className="hero-description">Three 12-inch pizzas, baked to order.<br />Order online and pick up at the counter.</p>
          <MenuLink className="button primary">Explore the menu</MenuLink>
        </div>
        {!storeStatus.orderingOpen ? <div className="hero-status" role="status">
          <p className="hero-status-title">Not taking orders right now</p>
          <p className="hero-status-note">{notice}</p>
        </div> : null}
      </section>

      <section id="menu" className="wrap menu-section" tabIndex={-1}>
        <div className="section-heading">
          <h2>THE MENU <span aria-hidden="true">✳</span></h2>
          <p>12″ pies <span aria-hidden="true">·</span> Pickup only</p>
        </div>
        {!storeStatus.orderingOpen ? <div className="store-banner" role="status">
          <strong>Ordering is currently closed.</strong>
          <p>{notice}</p>
        </div> : null}
        <div className="pizza-grid">
          {menu.map(pizza => <article className="pizza-card" key={pizza.id}>
            <div className="pizza-photo">
              <img src={pizza.image} alt={`${pizza.name} pizza`} loading="lazy" decoding="async" />
            </div>
            <div className="pizza-copy">
              <div className="pizza-name"><h3>{pizza.name}</h3><span>{money(pizza.cents)}</span></div>
              <p>{pizza.description}</p>
              <AddPizza id={pizza.id} name={pizza.name} />
            </div>
          </article>)}
        </div>
      </section>
    </main>
  </Storefront>
}
