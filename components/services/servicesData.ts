export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  description: string;
  meta: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'srv-1',
    index: '01',
    title: 'Express Dispatch',
    description:
      'Orders ship within 24 hours from our studio with real-time tracking from pack to doorstep.',
    meta: 'Nationwide & Global',
  },
  {
    id: 'srv-2',
    index: '02',
    title: '14-Day Easy Returns',
    description:
      'Unworn pieces in original packaging can be exchanged or refunded with zero friction.',
    meta: 'Simple Exchanges',
  },
  {
    id: 'srv-3',
    index: '03',
    title: 'Heavyweight Quality',
    description:
      'Pre-shrunk 420gsm cotton and dense knits engineered to hold their structure wear after wear.',
    meta: 'Archival Standard',
  },
  {
    id: 'srv-4',
    index: '04',
    title: 'Secure Checkout',
    description:
      'Encrypted payments with guest checkout or instant order sync when signed into your account.',
    meta: 'Protected Orders',
  },
];