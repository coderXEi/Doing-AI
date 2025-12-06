'use client';
import { useEffect, useMemo, useState } from 'react';

import { useParams } from 'react-router-dom';
import '@blocknote/shadcn/style.css';

import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';

const Page = () => {
  const params = useParams();

  return (
    <SidebarInset>
      <header className="flex flex-row justify-between items-center h-[52px] px-[16px] border-b border-b-zinc-100"></header>
      <div className="w-[80%] mx-auto">
        {/* Welcome message placeholder */}
        <div>🎉 Welcome!</div>
      </div>
    </SidebarInset>
  );
};

export default Page;
