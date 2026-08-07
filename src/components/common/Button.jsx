export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const variants = {
    primary: 'bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-soft hover:from-orange-700 hover:to-orange-600',
    accent: 'bg-gradient-to-r from-orange-500 to-orange-400 text-white shadow-soft hover:from-orange-600 hover:to-orange-500',
    success: 'bg-green-600 text-white shadow-soft hover:bg-green-700',
    secondary: 'bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100',
    danger: 'bg-red-600 text-white shadow-soft hover:bg-red-700',
    ghost: 'bg-transparent text-gray-600 hover:bg-orange-50 hover:text-orange-700',
  };

  return (
    <button
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
