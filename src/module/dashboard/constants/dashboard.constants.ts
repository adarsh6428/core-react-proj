import type { DashboardStats } from '../types/dashboard.types'

export const DASHBOARD_STATS: DashboardStats = {
    totalViews: '1,234',
    totalViewsChange: '+12.3%',
    activeUsers: '567',
    activeUsersChange: '+8.1%',
    reportsGenerated: '89',
    reportsGeneratedChange: '+23.5%',
    conversionRate: '3.2%',
    avgSession: '4:32',
} as const
