import { DataList, Spinner, State } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { orderService } from '../services/orderService'

export function Overview() {
  const { data, error, loading, reload } = useAsync(orderService.adminStats)
  return (
    <section className="space-y-4"><h2 className="text-2xl">Overview</h2>
      {loading ? <Spinner /> : error || !data || !Object.keys(data).length ? <State error={error} empty="No statistics yet." retry={reload} /> : (
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Object.entries(data).map(([k, v]) => (
          <div key={k} className="card"><dt className="capitalize text-muted">{k.replace(/([A-Z])/g, ' $1')}</dt><dd className="text-3xl font-extrabold text-primary">{v}</dd></div>
        ))}</dl>
      )}
    </section>
  )
}
const page = (title: string, key: Parameters<typeof orderService.adminList>[0]) => () =>
  <DataList key={key} title={title} load={() => orderService.adminList(key)} empty={`Nothing in ${title.toLowerCase()} yet.`} />
export const AdminOrders = page('Orders', 'adminOrders')
export const Riders = page('Riders', 'adminRiders')
export const AdminRestaurants = page('Restaurants', 'adminRestaurants')
export const Dispatch = page('Dispatch monitoring', 'adminDispatch')
