import RtwsGrape from "./components/dashboard/rtwsGrape/rtwsGrape";

export const paths = {
  home: '/',
  auth: { signIn: '/auth/sign-in', signUp: '/auth/sign-up', resetPassword: '/auth/reset-password' },
  dashboard: {
    Home: '/dashboard',
    FarmReport:'/dashboard/farmReport',
    IoTData:'/dashboard/iotData',
    account: '/dashboard/account',
    customers: '/dashboard/customers',
    integrations: '/dashboard/integrations',
    settings: '/dashboard/settings',
    cropregister:'/dashboard/cropRegister',
    ActivityOverview: '/dashboard/ActivityOverview',
    compareFarm:'/dashboard/compareFarm',
    FarmerDirectory: '/dashboard/farmerDirectory',
    FarmerDetails: '/dashboard/farmerDetails',
    ActivateWeatherStation: '/dashboard/ActivateWeatherStation',
    IrrigationNotifications: '/dashboard/IrrigationNotification',
    Nrcg: '/dashboard/nrcg',
    RtwsGrape: {
      RtwsGrapeTerminal: '/dashboard/rtwsGrape',
      RtwsGrapeTracking: '/dashboard/rtwsGrapeTracking',
    },
    RtwsChilli: {
      RtwsChilliTerminal: '/dashboard/rtwsChilli',
      RtwsChilliTracking: '/dashboard/rtwsChilliTracking',
    },
    graph:'/dashboard/graph',
    cropCalendar: {
      cropCalendarShort: '/dashboard/cropCalendar/cropCalendarShort',
      cropCalendarLong: '/dashboard/cropCalendar/cropCalendarLong',
    },
    bpc: {
      chilli: '/dashboard/bpc/chilli',
      grapes: '/dashboard/bpc/grape',
    },
    fieldactivity: {
      chilli: '/dashboard/fieldactivity/chilli',
      grapes: '/dashboard/fieldactivity/grape',
    },
    scouting: {
      chilli: '/dashboard/scouting/chilli',
      grapes: '/dashboard/scouting/grape',
    },
    support : '/dashboard/support' ,
    enquiry : '/dashboard/enquiry'  
  },
  errors: { 
    notAuthorize: '/errors/notAuthorize/',
    notFound: '/errors/notFound',
   },
} as const;
