'use client';

import { Skeleton } from '@/components/ui/skeleton';

export const MessageListSkeleton = () => {
  return (
    <div className="space-y-8 py-4">
      {/* User message skeleton */}
      <div className="flex items-start gap-4 justify-end">
        <div className="flex flex-col items-end gap-2 max-w-[80%]">
          <Skeleton className="h-10 w-48 rounded-[12px]" />
        </div>
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
      </div>

      {/* Assistant message skeleton */}
      <div className="flex flex-col gap-4 w-full">
        <div className="flex items-center gap-4">
          <Skeleton className="w-11 h-11 rounded-2xl shrink-0" />
          <Skeleton className="h-4 w-24 rounded" />
        </div>
        <div className="pl-4 pr-14 space-y-2">
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="h-4 w-[90%] rounded" />
          <Skeleton className="h-4 w-[95%] rounded" />
        </div>
      </div>

      {/* User message skeleton 2 */}
      {/* <div className="flex items-start gap-4 justify-end">
        <div className="flex flex-col items-end gap-2 max-w-[80%]">
          <Skeleton className="h-10 w-32 rounded-[12px]" />
        </div>
        <Skeleton className="w-10 h-10 rounded-full shrink-0" />
      </div> */}
    </div>
  );
};

export default MessageListSkeleton;
