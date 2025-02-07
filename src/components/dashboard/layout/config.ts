import type { NavItemConfig } from '@/types/nav';
import { paths } from '@/paths';

export const navItems = [
  { key: 'Home', title: 'Home', href: paths.dashboard.Home, icon: 'chart-pie' },
  { key: 'ActivityOverview', title: 'Activity Overview', href: paths.dashboard.ActivityOverview, icon: 'chart-pie' },
  // { key: 'compareFarm', title: 'Compare IoT Farm', href: paths.dashboard.compareFarm, icon: 'chart-pie' },
  { key: 'cropRegister', title: 'Register Crop', href: paths.dashboard.cropregister, icon: 'chart-pie' },
  { key: 'support', title: 'Farmer support', href: paths.dashboard.support, icon: 'chart-pie' },
  { key: 'enquiry', title: 'Tractor enquiry', href: paths.dashboard.enquiry, icon: 'chart-pie' },
  {
    key: 'bpc',
    title: 'BPC',
    icon: 'chart-pie',
    children: [
      { key: 'chilli', title: 'Chilli', href: paths.dashboard.bpc.chilli, icon: 'chart-pie' },
      { key: 'grape', title: 'Grapes', href: paths.dashboard.bpc.grapes, icon: 'chart-pie' }
    ]
  },{
    key: 'Field Activity',
    title: 'Field Activity',
    icon: 'chart-pie',
    children: [
      { key: 'chilli', title: 'Chilli', href: paths.dashboard.fieldactivity.chilli, icon: 'chart-pie' },
      { key: 'grape', title: 'Grapes', href: paths.dashboard.fieldactivity.grapes, icon: 'chart-pie' }
    ]
  },
  {
    key: 'Scouting',
    title: 'Scouting',
    icon: 'chart-pie',
    children: [
      { key: 'chilli', title: 'Chilli', href: paths.dashboard.scouting.chilli, icon: 'chart-pie' },
      { key: 'grape', title: 'Grapes', href: paths.dashboard.scouting.grapes, icon: 'chart-pie' }
    ]
  },


  // { key: 'grape', title: 'Grape', href: paths.dashboard.grape, icon: 'users' },
  // { key: 'chilli', title: 'Chilli', href: paths.dashboard.grape, icon: 'users' },
  // { key: 'integrations', title: 'Integrations', href: paths.dashboard.integrations, icon: 'plugs-connected' },
  // { key: 'settings', title: 'Settings', href: paths.dashboard.settings, icon: 'gear-six' },
  // { key: 'account', title: 'Account', href: paths.dashboard.account, icon: 'user' },
  // { key: 'error', title: 'Error', href: paths.errors.notFound, icon: 'x-square' },
] satisfies NavItemConfig[];
