
import { Enquiry } from "./components/dashboard/enquiry/enquiry";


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
    ActivateWeatherStation: '/dashboard/ActivateWeatherStation',
    IrrigationNotifications: '/dashboard/IrrigationNotification',
    cropCalender: {
      cropCalenderShort: '/dashboard/cropCalender/cropCalenderShort',
      cropCalenderLong: '/dashboard/cropCalender/cropCalenderLong',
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
