
import * as React from 'react';
import type { Metadata } from 'next';
import { Stack } from '@mui/system';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';


import { config } from '@/config';
import FarmReport from '@/components/dashboard/home/farmReport';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import IoTData from '@/components/dashboard/home/iotData';

export const metadata = { title: `Overview | Dashboard | ${config.site.name}` } satisfies Metadata;

export default async function Page({params}:{params:Promise<{farm_id:number}>}): Promise<React.JSX.Element> {
  const {farm_id} =await params
  console.log(farm_id)

  return (
    <Stack spacing={3}>
      <IoTData farm_id={farm_id} />
    </Stack>
  );
}
