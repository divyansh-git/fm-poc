import * as React from 'react';
import type { Metadata } from 'next';
import { Stack } from '@mui/system';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
// import Item
import Grid from '@mui/material/Grid2';
import dayjs from 'dayjs';

import { config } from '@/config';
import { Budget } from '@/components/dashboard/overview/budget';
import { LatestOrders } from '@/components/dashboard/overview/latest-orders';
import { LatestProducts } from '@/components/dashboard/overview/latest-products';
import { Sales } from '@/components/dashboard/overview/sales';
import { TasksProgress } from '@/components/dashboard/overview/tasks-progress';
import { TotalCustomers } from '@/components/dashboard/overview/total-customers';
import { TotalProfit } from '@/components/dashboard/overview/total-profit';
import { Traffic } from '@/components/dashboard/overview/traffic';
import { Overview } from '@/components/dashboard/overview/bpc-overview';
import { CropOverview } from '@/components/dashboard/overview/crop-overview';


export const metadata = { title: `Overview | Dashboard | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
    // <Stack spacing={3}>
    //   <CropOverview/>
    //   <Overview/>
    // </Stack>
    <Stack spacing={3}>
      <Grid container spacing={3}>
        <Grid size={{lg:6,sm:6,xs:12}}>
          <CropOverview/>
        </Grid>
        <Grid size={{lg:6,sm:6,xs:12}}>
          <Overview/>   
        </Grid>
      </Grid>
  </Stack>
  );
}
