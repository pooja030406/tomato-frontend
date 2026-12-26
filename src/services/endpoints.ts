/**
 * Fill in from the Spring Boot controllers. `null` = pending integration (no request is sent).
 * Use `:id` for path parameters, e.g. '/your/orders/:id'.
 */
export type Endpoint = string | null
const keys = [
  'login', 'register',
  'restaurants', 'menu', 'menuCreate', 'menuDelete', 'restaurantOrders', 'restaurantHistory', 'restaurantStatus',
  'placeOrder', 'myOrders', 'tracking',
  'offers', 'acceptOffer', 'rejectOffer', 'deliveries', 'deliveryStatus', 'riderLocation',
  'adminStats', 'adminOrders', 'adminRiders', 'adminRestaurants', 'adminDispatch',
] as const
export type EndpointKey = (typeof keys)[number]
export const endpoints = Object.fromEntries(keys.map(k => [k, null])) as Record<EndpointKey, Endpoint>
// Override here, e.g. endpoints.login = '/path/from/your/controller'
endpoints.restaurants = '/api/restaurants'
