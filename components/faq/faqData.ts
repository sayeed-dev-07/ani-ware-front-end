export interface FaqItem {
  id: string;
  index: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    index: '01',
    question: 'How do Aniwear garments fit?',
    answer:
      'Most pieces are cut with a relaxed, boxy silhouette and slightly dropped shoulders. For our intended drape, take your regular size. If you prefer a closer fit, size down one.',
  },
  {
    id: 'faq-2',
    index: '02',
    question: 'How long does dispatch and delivery take?',
    answer:
      'Orders are packed and dispatched within 24 hours from our studio. Domestic deliveries typically arrive in 2–4 business days, and international orders take 5–9 business days with full tracking.',
  },
  {
    id: 'faq-3',
    index: '03',
    question: 'What is your return and exchange policy?',
    answer:
      'Unworn items in their original packaging with tags attached can be returned or exchanged within 14 days of delivery. Reach out with your order number and we will arrange the rest.',
  },
  {
    id: 'faq-4',
    index: '04',
    question: 'How should I care for heavyweight cotton and knits?',
    answer:
      'Machine wash cold on a gentle cycle, inside out, with mild detergent. Reshape while damp and dry flat—avoid tumble drying to preserve the 420gsm fabric density and structure.',
  },
  {
    id: 'faq-5',
    index: '05',
    question: 'Do sold-out drops get restocked?',
    answer:
      'Core essentials are restocked periodically, while seasonal archive pieces are produced in limited runs. Join the early drop list in the footer to get notified before restocks go live.',
  },
];