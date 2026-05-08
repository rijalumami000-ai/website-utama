import { cn } from '@/lib/utils';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import React from 'react';
import { Loader2, Check } from 'lucide-react';

const buttonVariants = cva(
	'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:scale-[1.02] hover:shadow-md active:scale-95',
	{
		variants: {
			variant: {
				default: 'bg-[#3B82F6] text-white hover:bg-[#1E40AF]',
				primary: 'bg-[#0F172A] text-white hover:bg-[#1E293B]',
				destructive: 'bg-[#EF4444] text-white hover:bg-[#DC2626]',
				outline: 'border border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F8FAFC]',
				secondary: 'bg-[#E2E8F0] text-[#1E293B] hover:bg-[#CBD5E1]',
				ghost: 'hover:bg-[#F8FAFC] text-[#1E293B] hover:shadow-none hover:scale-100',
				link: 'text-[#3B82F6] underline-offset-4 hover:underline hover:shadow-none hover:scale-100',
        success: 'bg-[#10B981] text-white hover:bg-[#059669]',
			},
			size: {
				default: 'h-10 px-4 py-2',
				sm: 'h-9 rounded-md px-3',
				lg: 'h-11 rounded-md px-8',
				icon: 'h-10 w-10',
			},
		},
		defaultVariants: {
			variant: 'default',
			size: 'default',
		},
	},
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, isLoading, isSuccess, children, ...props }, ref) => {
	const Comp = asChild ? Slot : 'button';
  
  let currentVariant = variant;
  if (isSuccess) currentVariant = 'success';

	return (
		<Comp
			className={cn(buttonVariants({ variant: currentVariant, size, className }), isLoading && "opacity-80 pointer-events-none")}
			ref={ref}
      disabled={isLoading || isSuccess || props.disabled}
			{...props}
		>
      {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
      {isSuccess && <Check className="w-4 h-4 mr-2 animate-scale-in" />}
      {isLoading ? "Memproses..." : children}
		</Comp>
	);
});
Button.displayName = 'Button';

export { Button, buttonVariants };