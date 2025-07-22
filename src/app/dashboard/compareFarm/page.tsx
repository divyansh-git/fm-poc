'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { config } from '@/config';
import { CompareIoTFarm } from '@/components/dashboard/compareFarm/compareIoTFarm';
import axios from 'axios';
import apiClient from '@/lib/auth/apiClient';

export default function Page(): React.JSX.Element {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(true); // Loading state

  React.useEffect(() => {
    document.title = `Register Crop | ${config.site.name}`;
  }, []);

  React.useEffect(() => {
    const checkAdminAccess = async () => {
      const token = localStorage.getItem('authToken');
      console.log(token);

      if (!token) {
        router.push('/errors'); // Redirect if no token
        return;
      }

      try {
        const response = await apiClient.get('fdc/authenticate/roleAuth', {
          headers: { Authorization: `Bearer ${token}` },
        });
        // console.log(response);

        if (response.data.message !== 'admin') {
          router.push('/errors'); // Redirect if not admin
        } else {
          setIsLoading(false); // Allow rendering
        }
      } catch (error) {
        console.error('Authorization check failed:', error);
        router.push('/errors'); // Redirect on error
      }
    };

    checkAdminAccess();
  }, [router]);

  if (isLoading) {
    return <div>Loading...</div>; // Show loading indicator
  }

  return <CompareIoTFarm />;
}
