import React from 'react'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'ghost' }

export default function Button({ variant = 'default', className = '', ...props }: Props) {
  const base = 'px-4 py-2 rounded-md font-medium transition '
  const styles =
    variant === 'ghost'
      ? base + 'bg-transparent text-gray-700 hover:bg-gray-100'
      : base + 'bg-blue-600 text-white hover:bg-blue-700'

  return <button className={`${styles} ${className}`} {...props} />
}
