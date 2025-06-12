import * as React from 'react';
import type { Metadata } from 'next';

import { config } from '@/config';
import Chilli from '@/components/dashboard/bpc/chilli';
import MultiChartDashboard from '@/components/dashboard/enquiry/apex';

export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
   < MultiChartDashboard/>
  );
}
