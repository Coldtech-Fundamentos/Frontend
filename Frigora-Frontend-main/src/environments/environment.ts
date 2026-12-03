import { apiBaseUrl } from './api-base-url';

export const environment = {
  production: true,

  apiBaseUrl,

  tenantsEndpointPath: '/tenants',
  dashboardConfigsEndpointPath: '/dashboard-configs',
  usersEndpointPath: '/users',
  sitesEndpointPath: '/sites',
  equipmentsEndpointPath: '/equipment',
  reportsEndpointPath: '/reports',
  serviceRequestsEndpointPath: '/service-requests',
  interventionsEndpointPath: '/interventions',
  alertsEndpointPath: '/alert',

  authEndpointPath: '/authentication',
  techniciansEndpointPath: '/technicians',
  notificationsEndpointPath: '/notifications',
  reviewsEndpointPath: '/reviews'

};
