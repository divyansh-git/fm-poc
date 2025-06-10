'use client';


import * as React from 'react';
import { useRouter } from 'next/navigation';
import { config } from '@/config';
import axios from 'axios';
import Chat from '@/components/dashboard/support/chat';
import { Stack } from '@mui/system';
import { Loader } from '@/components/loader/laoder';
import { checkAdminAccess } from '@/lib/apifetch/authRole';

export default async  function Page({ params }: { params: Promise<{ id: string }> }): Promise<React.JSX.Element> {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(true); // Loading state

  const {id} =await params
  console.log(id)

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
    return <Loader />;
  }

  return (
  <Stack spacing={3}>
    <Chat id={id} />
  </Stack>
  )
}
