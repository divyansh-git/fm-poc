'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { config } from '@/config';
import { Loader } from '@/components/loader/laoder';
import { checkAdminAccess } from '@/lib/apifetch/authRole';
import ApexChart from '@/components/dashboard/enquiry/apex';
import { Enquiry } from '@/components/dashboard/enquiry/enquiry';
import MultiChartDashboard from '@/components/dashboard/enquiry/apex';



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

  return <Enquiry />;
}
