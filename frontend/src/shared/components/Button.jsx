function Button({ variant = 'primary', children, icon: Icon, className = '', ...props }) {
  const baseStyles = 'px-4 py-2 rounded-xl font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed'
  
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md',
    outline: 'border-2 border-blue-600 text-blue-600 hover:bg-blue-50',
    danger: 'bg-red-600 text-white hover:bg-red-700 hover:shadow-md',
    cancel: 'border-2 border-red-600 text-red-600 hover:bg-red-50',
    ghost: 'text-gray-600 hover:bg-gray-100'
  }

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={18} className="inline mr-2" />}
      {children}
    </button>
  )
}

export default Button
