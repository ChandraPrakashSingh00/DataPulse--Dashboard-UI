import { ChartColumn, FileText, LayoutDashboard, Settings, Users } from 'lucide-react'
import type { NavItem } from '../types/common'

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, description: 'Overview of key metrics' },
  { label: 'Users', path: '/users', icon: Users, description: 'Manage and search users' },
  { label: 'Analytics', path: '/analytics', icon: ChartColumn, description: 'Traffic & audience insights' },
  { label: 'Reports', path: '/reports', icon: FileText, description: 'Generate and export reports' },
  { label: 'Settings', path: '/settings', icon: Settings, description: 'Profile & preferences' },
]
