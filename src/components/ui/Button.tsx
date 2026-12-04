import { type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({ variant = 'primary', size = 'md', className, children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none'
  const variants = {
    primary: 'bg-[#1e3a5f] text-white hover:bg-[#142847] focus-visible:ring-[#1e3a5f]',
    secondary: 'bg-[#e8eef7] text-[#1e3a5f] hover:bg-[#d0dcee]',
    danger: 'bg-red-700 text-white hover:bg-red-800',
    ghost: 'hover:bg-gray-100 text-gray-700',
    outline: 'border border-[#1e3a5f] text-[#1e3a5f] hover:bg-[#e8eef7]',
  }
  const sizes = { sm: 'h-8 px-3 text-sm', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-base' }
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props}>{children}</button>
}
