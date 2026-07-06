import { cn } from "@/lib/utils"

interface SkeletonProps {
  className?: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "bg-pos-gray-200 rounded-lg animate-shimmer",
        className
      )}
      aria-hidden="true"
    />
  )
}

// Preset skeleton untuk produk card
export function ProdukCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-pos-gray-200 p-3">
      <Skeleton className="h-4 w-3/4 mb-2" />
      <Skeleton className="h-4 w-1/2 mb-3" />
      <Skeleton className="h-5 w-20 mb-2" />
      <Skeleton className="h-3 w-16" />
    </div>
  )
}

// Preset skeleton untuk list item
export function ListItemSkeleton() {
  return (
    <div className="flex items-center gap-3 p-4 border-b border-pos-gray-100">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-4 w-1/4 ml-auto" />
    </div>
  )
}
