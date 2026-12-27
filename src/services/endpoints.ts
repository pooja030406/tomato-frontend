export const endpoints = {
  login: '/api/auth/login',
  register: '/api/auth/register',
  restaurants: '/api/restaurants',
  restaurant: '/api/restaurants/:restaurantId',
  menu: '/api/restaurants/:restaurantId/menu',
  menuItem: '/api/restaurants/:restaurantId/menu/:itemId',
  restaurantOrders: '/api/restaurants/:restaurantId/orders',
  placeOrder: '/api/orders',
  myOrders: '/api/orders/my-orders',
  order: '/api/orders/:orderId',
  orderPayments: '/api/orders/:orderId/payments',
  orderStatus: '/api/orders/:orderId/status',
  tracking: '/api/orders/:orderId/track',
  offers: '/api/riders/:riderId/offers',
  acceptOffer: '/api/riders/:riderId/offers/:offerId/accept',
  rejectOffer: '/api/riders/:riderId/offers/:offerId/reject',
  riderLocation: '/api/riders/:riderId/location',
} as const

export type EndpointKey = keyof typeof endpoints
export type EndpointParams = Record<string, string | number>
