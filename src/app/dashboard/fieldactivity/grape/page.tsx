import * as React from 'react';
import type { Metadata } from 'next';

import { config } from '@/config';
import Grape from '@/components/dashboard/farmactivity/grape';


export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
   <Grape />
  );
}
