export const CARD_TYPES = [
  { id: 'amazon',    label: 'Amazon',         icon: '🛒', color: '#FF9900' },
  { id: 'itunes',    label: 'iTunes / Apple',  icon: '🎵', color: '#FC3C44' },
  { id: 'steam',     label: 'Steam',           icon: '🎮', color: '#1b2838' },
  { id: 'google',    label: 'Google Play',     icon: '▶️', color: '#34A853' },
  { id: 'visa',      label: 'Visa Gift Card',  icon: '💳', color: '#1A1F71' },
  { id: 'nordstrom', label: 'Nordstrom',       icon: '🛍️', color: '#000000' },
] as const

export type CardTypeId = typeof CARD_TYPES[number]['id']

export const DEFAULT_RATES: Record<string, number> = {
  amazon:    0.82,
  itunes:    0.79,
  steam:     0.76,
  google:    0.77,
  visa:      0.80,
  nordstrom: 0.75,
}

export const DENOMINATIONS = [10, 25, 50, 100, 150, 200, 500] as const

export const WALLET_NETWORKS = [
  { id: 'TRC20',  label: 'TRON (TRC-20)',    note: 'Recommended – lowest fees' },
  { id: 'ERC20',  label: 'Ethereum (ERC-20)', note: 'Higher gas fees' },
  { id: 'BEP20',  label: 'BNB Chain (BEP-20)', note: 'Low fees' },
  { id: 'POLYGON', label: 'Polygon',          note: 'Very low fees' },
] as const

export const ORDER_STATUS_META = {
  PENDING:   { label: 'Pending',   color: '#f0c040', bg: 'rgba(240,192,64,0.1)',  icon: '⏳' },
  REVIEWING: { label: 'Reviewing', color: '#54a0ff', bg: 'rgba(84,160,255,0.1)',  icon: '🔍' },
  APPROVED:  { label: 'Approved',  color: '#00e87a', bg: 'rgba(0,232,122,0.1)',   icon: '✅' },
  PAID:      { label: 'Paid',      color: '#00e87a', bg: 'rgba(0,232,122,0.15)',  icon: '💸' },
  REJECTED:  { label: 'Rejected',  color: '#ff4444', bg: 'rgba(255,68,68,0.1)',   icon: '❌' },
} as const
