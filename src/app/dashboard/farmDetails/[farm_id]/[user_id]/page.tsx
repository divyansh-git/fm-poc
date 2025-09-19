import * as React from 'react';
import type { Metadata } from 'next';
import { config } from '@/config';
import FarmDetails from '@/components/dashboard/farmerDirectory/farmDetails';

export const metadata = {
  title: `Overview | Dashboard | ${config.site.name}`,
} satisfies Metadata;

export default async function Page({
  params,
}: {
  params: Promise<{ farm_id: string; user_id: number }>;
}): Promise<React.JSX.Element> {
  const { farm_id, user_id } = await params;

  return <FarmDetails farmId={farm_id} id={user_id} />;
}