'use client';


import * as React from 'react';
import { useRouter } from 'next/navigation';
import { config } from '@/config';
import axios from 'axios';
import Chat from '@/components/dashboard/support/chat';
import { Stack } from '@mui/system';
import { Loader } from '@/components/loader/laoder';

export default function Page({ params }: { params: { id: string } }): React.JSX.Element {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(true); // Loading state

  const {id} =params
  console.log(id)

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
        const response = await axios.get('https://fdcserver.escortskubota.com/authenticate/roleAuth', {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log(response);

        if (response.data.message !== 'admin') {
          router.push('/errors/notAuthorize'); // Redirect if not admin
        } else {
          setIsLoading(false); // Allow rendering
        }
      } catch (error) {
        console.error('Authorization check failed:', error);
        router.push('/errors/notAuthorize'); // Redirect on error
      }
    };

    checkAdminAccess();
  }, [router]);

  if (isLoading) {
    return <Loader />;
  }

  return (
  <Stack spacing={3}>
    <Chat id={id} />
  </Stack>
  )
}
