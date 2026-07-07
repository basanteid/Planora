import React from 'react';
import logoImg from '@/assets/icons/planora-logo.png';

interface PlanoraLogoProps {
  size?: number;
  className?: string;
  showWordmark?: boolean;
}

export function PlanoraLogo({ size = 32, className = '', showWordmark = false }: PlanoraLogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img src={logoImg} alt="Planora" width={size} height={size} className="object-contain" />
      {showWordmark && (
        <span className="text-lg font-bold tracking-tight text-foreground">
          Planora
        </span>
      )}
    </div>
  );
}
