
import * as React from 'react';
import type { Metadata } from 'next';
import { Stack } from '@mui/system';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';


import { config } from '@/config';
import FarmReport from '@/components/dashboard/home/farmReport';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import FarmerDetails from '@/components/dashboard/farmerDirectory/farmerDetails';

export const metadata = { title: `Overview | Dashboard | ${config.site.name}` } satisfies Metadata;

export default function Page({params}:{params:{user_id:number}}): React.JSX.Element {
  const {user_id} =params
  console.log(user_id)

  return (
    <Stack spacing={3}>
      <FarmerDetails user_id={user_id} />
    </Stack>
  );
}
