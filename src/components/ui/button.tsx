"use client";

import React from "react";
import { motion } from "framer-motion";

interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart" | "onDragOver" | "style"> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "glass";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  ...props
}) => {
  const baseStyle = "inline-flex items-center justify-center font-semibold rounded-button transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
  
  const sizeStyles = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };

  const variantStyles = {
    primary: "bg-gradient-to-r from-primary to-accent hover:from-primary-dark hover:to-accent text-white shadow-lg hover:shadow-xl hover:shadow-accent/20 transition-all duration-300",
    secondary: "bg-secondary hover:bg-secondary-dark text-white shadow-lg hover:shadow-xl hover:shadow-secondary/20",
    outline: "border-2 border-primary text-primary hover:bg-primary hover:text-white dark:border-foreground dark:text-foreground dark:hover:bg-foreground dark:hover:text-background",
    glass: "glassmorphism-interactive text-foreground hover:bg-white/10 dark:hover:bg-black/10 border border-white/20",
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      className={`${baseStyle} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </motion.button>
  );
};
