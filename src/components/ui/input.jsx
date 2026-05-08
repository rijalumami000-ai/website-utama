import * as React from "react"
import { cn } from "@/lib/utils"
import { Check, X } from "lucide-react"

const Input = React.forwardRef(({ className, type, error, success, ...props }, ref) => {
  return (
    <div className="relative w-full">
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#1E293B] ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#64748B] focus-visible:outline-none focus-visible:border-[#3B82F6] focus-visible:ring-2 focus-visible:ring-[#3B82F6]/20 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 shadow-sm hover:border-[#CBD5E1]",
          error && "border-[#EF4444] focus-visible:border-[#EF4444] focus-visible:ring-[#EF4444]/20 animate-shake",
          success && "border-[#10B981] focus-visible:border-[#10B981]",
          className
        )}
        ref={ref}
        {...props}
      />
      {error && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#EF4444] animate-scale-in pointer-events-none">
          <X className="w-5 h-5" />
        </div>
      )}
      {success && !error && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[#10B981] animate-scale-in pointer-events-none">
          <Check className="w-5 h-5" />
        </div>
      )}
    </div>
  )
})
Input.displayName = "Input"

export { Input }