
import * as React from 'react';
import type { Metadata } from 'next';
import { Stack } from '@mui/system';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';


import { config } from '@/config';
import FarmReport from '@/components/dashboard/home/farmReport';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';

export const metadata = { title: `Overview | Dashboard | ${config.site.name}` } satisfies Metadata;

export default async function Page({params}:{params:Promise<{farm_id:number, crop_id:number}>}): Promise<React.JSX.Element> {
  const {farm_id, crop_id} =await params

  console.log(farm_id)

  return (
    <Stack spacing={3}>
      <FarmReport farm_id={farm_id}  crop_id={crop_id}/>
    </Stack>
  );
}
