import * as React from 'react';
import type { Metadata } from 'next';

import { config } from '@/config';
import { FarmerDirectory } from '@/components/dashboard/farmerDirectory/farmerDirectory';


export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
   <FarmerDirectory/>
  );
}
