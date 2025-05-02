'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { config } from '@/config';
import { CompareIoTFarm } from '@/components/dashboard/compareFarm/compareIoTFarm';
import axios from 'axios';
import Support from '@/components/dashboard/support/support';
import { Loader } from '@/components/loader/laoder';
import { checkAdminAccess } from '@/lib/apifetch/authRole';
import { CropCalenderShort } from '@/components/dashboard/cropCalendar/cropCalendarShort';

export default function Page(): React.JSX.Element {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(true); // Loading state

  React.useEffect(() => {
    document.title = `Register Crop | ${config.site.name}`;
  }, []);
 
  React.useEffect(() => {
    const redirectTo = async () => {
      const redirectToPath = await checkAdminAccess();
      console.log(redirectToPath)
      if (redirectToPath==true) {
        setIsLoading(false);
      }
      else{
        router.push(redirectToPath); // Perform redirection based on the result
      }
    };


    redirectTo();
  }, [router]);

  if (isLoading) {
    return <Loader/>; // Show loading indicator
  }

  return <CropCalenderShort />;
}
