
import React from 'react';

export const Logo3D: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-12 h-12 text-xl',
    lg: 'w-20 h-20 text-4xl'
  };

  return (
    <div className={`logo-3d-container ${sizes[size]}`}>
      <div className="logo-3d w-full h-full relative">
        <div className="logo-face logo-front w-full h-full rounded-xl nova-gradient-bg flex items-center justify-center font-black text-white shadow-xl shadow-blue-500/40 border border-white/20">
          N
        </div>
        <div className="logo-face logo-back w-full h-full rounded-xl bg-orange-600 flex items-center justify-center font-black text-white shadow-xl shadow-orange-500/40 border border-white/20">
          S
        </div>
      </div>
    </div>
  );
};
