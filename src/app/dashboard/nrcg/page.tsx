import * as React from 'react';
import type { Metadata } from 'next';

import { config } from '@/config';
import { Nrcg } from '@/components/dashboard/nrcg/nrcg';

export const metadata = { title: `BPC | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
   <Nrcg/>
  );
}
