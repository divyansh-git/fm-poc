'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { config } from '@/config';
import { Stack } from '@mui/system';
import { Loader } from '@/components/loader/laoder';
import Chat from '@/components/dashboard/support/chat';
import { checkAdminAccess } from '@/lib/apifetch/authRole';

export default function ChatWrapper({ id }: { id: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    document.title = `Register Crop | ${config.site.name}`;
  }, []);

  React.useEffect(() => {
    const redirectTo = async () => {
      const redirectToPath = await checkAdminAccess();
      if (redirectToPath === true) {
        setIsLoading(false);
      } else {
        router.push(redirectToPath as string);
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
  );
}
