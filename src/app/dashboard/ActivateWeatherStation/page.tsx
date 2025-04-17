import * as React from 'react';
import type { Metadata } from 'next';

import { config } from '@/config';
import ActivateWeatherStation from '@/components/dashboard/ActivateWeatherStation/ActivateWeatherStation';

export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
   <ActivateWeatherStation />
  );
}
