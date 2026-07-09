"use client";

import dynamic from 'next/dynamic';

const GlobalBackground = dynamic(() => import("@/components/GlobalBackground").then(mod => mod.GlobalBackground), { ssr: false });

export const ClientGlobalBackground = () => <GlobalBackground />;
