import type { Metadata } from 'next'
import { getSession } from '../../lib/session'
import { isStaff } from '../../lib/orders'
import { DoughCalculator } from '../dough-calculator'
import { Storefront } from '../storefront'

export const metadata: Metadata = {
  title: 'Dough Calculator · Weekend Crust Pizza',
  description: 'Calculate pizza dough ingredient weights in grams using baker’s percentages.',
}

export default async function DoughPage() {
  const session = await getSession()
  const staff = session ? await isStaff(session.token) : false
  return (
    <Storefront customerId={session?.user.id} staff={staff}>
      <main className="wrap internal-page dough-page">
        <div className="section-heading dough-heading">
          <h1>DOUGH CALCULATOR <span aria-hidden="true">✳</span></h1>
          <p>Baker’s percentages <span aria-hidden="true">·</span> Home batch</p>
        </div>
        <DoughCalculator />
      </main>
    </Storefront>
  )
}
