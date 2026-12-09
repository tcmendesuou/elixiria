import React from 'react';

const KINDS = {
  gold: 'bg-ouro text-[#3A2600]',
  green: 'bg-verde text-[#04261A]',
  magic: 'bg-magia text-white',
  ghost: 'bg-transparent text-texto border-[1.5px] border-borda',
};

export default function Button({ kind = 'gold', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`min-h-[52px] rounded-2xl font-semibold text-lg px-4 active:scale-[0.97] transition-transform disabled:opacity-50 ${KINDS[kind]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
