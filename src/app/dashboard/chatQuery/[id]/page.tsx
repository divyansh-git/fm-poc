
import * as React from 'react';
import type { Metadata } from 'next';
import { Stack } from '@mui/system';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';


import { config } from '@/config';
import FarmReport from '@/components/dashboard/home/farmReport';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import Chat from '@/components/dashboard/support/chat';

export const metadata = { title: `Overview | Dashboard | ${config.site.name}` } satisfies Metadata;

export default async function Page({params}:{params:Promise<{id:string}>}): Promise<React.JSX.Element> {
  const {id} =await params
  console.log(id)

  return (
    <Stack spacing={3}>
      <Chat id={id} />
    </Stack>
  );
}
