import React from "react";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  interactive?: boolean;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  interactive = false,
  className = "",
  ...props
}) => {
  return (
    <div
      className={`
        ${interactive ? "glassmorphism-interactive cursor-pointer" : "glassmorphism"}
        rounded-card p-6 overflow-hidden transition-all duration-300
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};
