import * as React from 'react';
import type { Metadata } from 'next';

import { config } from '@/config';
import { TrackingGrape } from '@/components/dashboard/rtwsGrapeTracking/trackingGrape';
;

export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
   <TrackingGrape />
  );
}
