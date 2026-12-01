import { performanceData } from './data'
import { useERPStore } from './store'

const delay = (ms = 280) => new Promise(resolve => setTimeout(resolve, ms))

export const api = {
  investments: async () => { await delay(); return useERPStore.getState().investments },
  requests: async () => { await delay(240); return useERPStore.getState().requests },
  portfolio: async () => { await delay(260); return useERPStore.getState().portfolio },
  transactions: async () => { await delay(220); return useERPStore.getState().transactions },
  audit: async () => { await delay(200); return useERPStore.getState().audit },
  users: async () => { await delay(180); return useERPStore.getState().users },
  roles: async () => { await delay(180); return useERPStore.getState().roles },
  permissions: async () => { await delay(180); return useERPStore.getState().permissions },
  performance: async () => { await delay(220); return performanceData },
}
