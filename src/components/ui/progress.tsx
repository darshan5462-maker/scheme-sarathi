import * as ProgressPrimitive from '@radix-ui/react-progress';
import { cn } from '@/lib/utils';

export function Progress({ value, className }: { value: number; className?: string }) {
  const safeValue = Math.max(0, Math.min(100, value));
  return (
    <ProgressPrimitive.Root
      className={cn('relative h-2.5 w-full overflow-hidden rounded-full bg-secondary', className)}
      value={safeValue}
    >
      <ProgressPrimitive.Indicator
        className="h-full bg-teal transition-all duration-300 ease-out"
        style={{ width: `${safeValue}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
