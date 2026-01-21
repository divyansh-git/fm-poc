import type { NavItemConfig } from '@/types/nav';
import { paths } from '@/paths';

export const navItems1 = [
  { key: 'Home', title: 'Home', href: paths.dashboard.Home, icon: 'chart-pie' },
  { key: 'ActivityOverview', title: 'Activity Overview', href: paths.dashboard.ActivityOverview, icon: 'chart-pie' },
  { key: 'cropRegister', title: 'Register Crop', href: paths.dashboard.cropregister, icon: 'chart-pie' },
  {
    key: 'bpc',
    title: 'BPC',
    icon: 'chart-pie',
    children: [
      { key: 'bpc-chilli', title: 'Chilli', href: paths.dashboard.bpc.chilli, icon: 'chart-pie' },
      { key: 'bpc-grape', title: 'Grapes', href: paths.dashboard.bpc.grapes, icon: 'chart-pie' }
    ]
  },
  {
    key: 'Field Activity',
    title: 'Field Activity',
    icon: 'chart-pie',
    children: [
      { key: 'fa-chilli', title: 'Chilli', href: paths.dashboard.fieldactivity.chilli, icon: 'chart-pie' },
      { key: 'fa-grape', title: 'Grapes', href: paths.dashboard.fieldactivity.grapes, icon: 'chart-pie' }
    ]
  },
  {
    key: 'Scouting',
    title: 'Scouting',
    icon: 'chart-pie',
    children: [
      { key: 'scout-chilli', title: 'Chilli', href: paths.dashboard.scouting.chilli, icon: 'chart-pie' },
      { key: 'scout-grape', title: 'Grapes', href: paths.dashboard.scouting.grapes, icon: 'chart-pie' }
    ]
  }

] satisfies NavItemConfig[];

export const navItems2 = [

  { key: 'farmerDirectory', title: 'EKL Kisan Farmers', href: paths.dashboard.FarmerDirectory, icon: 'chart-pie' },
  { key: 'support', title: 'Farmer Support', href: paths.dashboard.support, icon: 'chart-pie' },
  // { key: 'enquiry', title: 'Tractor Enquiry', href: paths.dashboard.enquiry, icon: 'chart-pie' },
  { key: 'ActivateWeatherStation', title: 'Activate CWMS', href: paths.dashboard.ActivateWeatherStation, icon: 'chart-pie' },
  { key: 'IrrigationNotifications', title: 'Irrigation Beta', href: paths.dashboard.IrrigationNotifications, icon: 'chart-pie' },
  {
    key: 'CropCalendar',
    title: 'Crop Calendar',
    icon: 'chart-pie',
    children: [
      { key: 'scout-chilli', title: 'Crop Calendar (LT)', href: paths.dashboard.cropCalendar.cropCalendarLong, icon: 'chart-pie' },
      { key: 'scout-grape', title: 'Crop Calendar (ST)', href: paths.dashboard.cropCalendar.cropCalendarShort, icon: 'chart-pie' }
    ]
  },
  // {
  //   key: 'RtwsGrape',
  //   title: 'RTWS Grape',
  //   icon: 'chart-pie',
  //   children: [
  //     { key: 'scout-chilli', title: 'Terminal', href: paths.dashboard.RtwsGrape.RtwsGrapeTerminal, icon: 'chart-pie' },
  //     { key: 'scout-grape', title: 'Tracking', href: paths.dashboard.RtwsGrape.RtwsGrapeTracking, icon: 'chart-pie' }
  //   ]
  // },
  // {
  //   key: 'RtwsChilli',
  //   title: 'RTWS Chilli',
  //   icon: 'chart-pie',
  //   children: [
  //     { key: 'rtws-grape-terminal', title: 'Terminal', href: paths.dashboard.RtwsChilli.RtwsChilliTerminal, icon: 'chart-pie' },
  //     { key: 'rtws-grape-tracking', title: 'Tracking', href: paths.dashboard.RtwsChilli.RtwsChilliTracking, icon: 'chart-pie' }
  //   ]
  // },
  // { key: 'NRCG', title: 'NRCG Grape', href: paths.dashboard.Nrcg, icon: 'chart-pie' },
] satisfies NavItemConfig[];
