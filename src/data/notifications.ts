import type { AppNotification } from '../types/common'

/** Mock in-app notifications (the API has no notification feed). */
export const INITIAL_NOTIFICATIONS: readonly AppNotification[] = [
  {
    id: 'n1',
    title: 'Monthly revenue goal reached',
    description: 'Revenue crossed ₹4.5L for the last 30 days — 8% ahead of target.',
    minutesAgo: 12,
    read: false,
    kind: 'revenue',
  },
  {
    id: 'n2',
    title: 'New users signed up',
    description: 'Engineering and Product saw the most sign-ups this week.',
    minutesAgo: 95,
    read: false,
    kind: 'user',
  },
  {
    id: 'n3',
    title: 'Weekly report is ready',
    description: 'Your “User Directory” export finished generating.',
    minutesAgo: 60 * 5,
    read: false,
    kind: 'report',
  },
  {
    id: 'n4',
    title: 'Scheduled maintenance',
    description: 'Data sync will pause briefly on Sunday at 02:00 IST.',
    minutesAgo: 60 * 30,
    read: true,
    kind: 'system',
  },
]
