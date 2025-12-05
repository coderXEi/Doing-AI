'use client';
import { useEffect, useMemo, useState } from 'react';

import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import '@blocknote/shadcn/style.css';

import * as srv from '@/services';
import { debounce } from '@/utils/debounce';
import { queryClient } from '@/utils/query-client';

import { AvatarList } from '@/components/document/avatar-list';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';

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
