import { ApiTokens } from '../components/ApiTokens'
import { ReminderToggle } from '../components/ReminderToggle'

export function Options() {
  return (
    <>
      <h2>Benachrichtigungen</h2>
      <section className="card">
        <ReminderToggle />
      </section>

      <h2>Integrationen</h2>
      <section className="card">
        <ApiTokens />
      </section>
    </>
  )
}
