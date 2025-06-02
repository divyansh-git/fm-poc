import * as React from 'react';
import type { Metadata } from 'next';
import { Stack } from '@mui/system';

import { config } from '@/config';
import FarmDetails from '@/components/dashboard/farmerDirectory/farmDetails';

export const metadata = {
  title: `Overview | Dashboard | ${config.site.name}`,
} satisfies Metadata;

export default function Page({ params }: { params: { farm_id: number; farm_name: string; user_id :number } }): React.JSX.Element {
  const { farm_id, farm_name , user_id} = params;
  console.log( farm_id, farm_name, user_id)
  return (

      <FarmDetails farmId={farm_id} farmName={farm_name} id={user_id}/>

  );
}
