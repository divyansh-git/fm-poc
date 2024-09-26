import * as React from 'react';
import type { Metadata } from 'next';
import { config } from '@/config';
import RegisterCrop from '@/components/dashboard/cropRegister/registerCrop';

export const metadata = { title: `Register Crop | ${config.site.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return (
   <RegisterCrop/>
  );
}
