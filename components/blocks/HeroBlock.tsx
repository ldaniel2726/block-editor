import React from 'react';
import { BlockComponentProps } from '@/blockConfig';

export interface HeroBlockProps {
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  ctaText?: string;
  ctaLink?: string;
  backgroundColor?: string; // Fallback if no image
  // New props
  titleTextColor?: string;
  subtitleTextColor?: string;
  buttonSize?: 'sm' | 'md' | 'lg';
  buttonBackgroundColor?: string;
  buttonTextColor?: string;
  imageOverlay?: 'none' | 'dark' | 'light';
  imageBlur?: 'none' | 'sm' | 'md' | 'lg';
  titleFontFamily?: string;
  subtitleFontFamily?: string;
  padding?: {
    paddingTop?: number;
    paddingRight?: number;
    paddingBottom?: number;
    paddingLeft?: number;
  };
  margin?: {
    marginTop?: number;
    marginRight?: number;
    marginBottom?: number;
    marginLeft?: number;
  };
  // New alignment and sizing props
  contentHorizontalAlign?: 'left' | 'center' | 'right';
  contentVerticalAlign?: 'start' | 'center' | 'end';
  minHeightValue?: number; // in pixels
  titleFontSize?: string; // e.g., 'text-3xl', '48px'
  subtitleFontSize?: string; // e.g., 'text-lg', '20px'
}

const HeroBlock: React.FC<HeroBlockProps & BlockComponentProps> = ({
  // From BlockComponentProps
  blockId,
  isSelected,

  // From HeroBlockProps
  title = 'Amazing Hero Title',
  subtitle = 'Discover the future of block editing.',
  imageUrl,
  ctaText = 'Learn More',
  ctaLink = '#',
  backgroundColor = '#E5E7EB', // Fallback bg
  titleTextColor = '#111827',
  subtitleTextColor = '#374151',
  buttonSize = 'md',
  buttonBackgroundColor = 'hsl(120 100% 50%)',
  buttonTextColor = '#000000',
  imageOverlay = 'none',
  imageBlur = 'none',
  titleFontFamily = 'system-default',
  subtitleFontFamily = 'system-default',
  padding = { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 },
  margin = { marginTop: 0, marginRight: 0, marginBottom: 0, marginLeft: 0 },
  // New defaults
  contentHorizontalAlign = 'center',
  contentVerticalAlign = 'center',
  minHeightValue = 300,
  titleFontSize = 'text-4xl',
  subtitleFontSize = 'text-xl',
}) => {
  const selectionStyle: React.CSSProperties = isSelected
    ? {
        border: '2px dashed #7c3aed',
        boxSizing: 'border-box',
      }
    : {};
    const containerStyle: React.CSSProperties = {
    backgroundColor: !imageUrl ? backgroundColor : undefined,
    paddingTop: padding?.paddingTop ? `${padding.paddingTop}px` : undefined,
    paddingRight: padding?.paddingRight ? `${padding.paddingRight}px` : undefined,
    paddingBottom: padding?.paddingBottom ? `${padding.paddingBottom}px` : undefined,
    paddingLeft: padding?.paddingLeft ? `${padding.paddingLeft}px` : undefined,
    marginTop: margin?.marginTop ? `${margin.marginTop}px` : undefined,
    marginRight: margin?.marginRight ? `${margin.marginRight}px` : undefined,
    marginBottom: margin?.marginBottom ? `${margin.marginBottom}px` : undefined,
    marginLeft: margin?.marginLeft ? `${margin.marginLeft}px` : undefined,
  };

  const getButtonSizeClasses = () => {
    switch (buttonSize) {
      case 'sm': return 'py-1.5 px-3 text-sm';
      case 'lg': return 'py-3 px-6 text-lg';
      case 'md':
      default: return 'py-2 px-4 text-base';
    }
  };

  const buttonStyle: React.CSSProperties = {
    backgroundColor: buttonBackgroundColor,
    color: buttonTextColor,
  };

  const getBlurClass = () => {
    if (!imageUrl) return '';
    switch (imageBlur) {
      case 'sm': return 'blur-sm';
      case 'md': return 'blur-md';
      case 'lg': return 'blur-lg';
      case 'none':
      default: return '';
    }
  };

  const overlayStyle: React.CSSProperties = {};
  if (imageUrl && imageOverlay !== 'none') {
    overlayStyle.position = 'absolute';
    overlayStyle.inset = 0;
    overlayStyle.zIndex = 1; // Overlay should be above blurred image but below content
    if (imageOverlay === 'dark') {
      overlayStyle.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    }
    if (imageOverlay === 'light') {
      overlayStyle.backgroundColor = 'rgba(255, 255, 255, 0.5)';
    }
  }

  const getFontFamily = (fontFamilyValue?: string) => {
    if (fontFamilyValue === 'system-default') {
      return '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    }
    return fontFamilyValue;
  };

  // Helper for vertical alignment class
  const getVerticalAlignClass = () => {
    switch (contentVerticalAlign) {
      case 'start': return 'justify-start';
      case 'end': return 'justify-end';
      case 'center':
      default: return 'justify-center';
    }
  };

  // Helper for horizontal text alignment class
  const getTextHorizontalAlignClass = () => {
    switch (contentHorizontalAlign) {
      case 'left': return 'text-left';
      case 'right': return 'text-right';
      case 'center':
      default: return 'text-center';
    }
  };

  const effectiveContainerStyle: React.CSSProperties = {
    ...containerStyle, // Spread existing styles from original containerStyle
    minHeight: `${minHeightValue}px`,
  };

  return (
    <div 
      data-block-id={blockId}
      data-block-type="hero"
      className={`relative flex flex-col items-center overflow-hidden ${getVerticalAlignClass()}`}
      style={{ ...effectiveContainerStyle, ...selectionStyle }}
    >
      {imageUrl && (
        <div 
          className={`absolute inset-0 bg-cover bg-center ${getBlurClass()}`}
          style={{ backgroundImage: `url(${imageUrl})`, zIndex: 0 }}
        />
      )}
      {imageUrl && imageOverlay !== 'none' && (
        <div style={overlayStyle} />
      )}
      <div className={`relative z-10 w-full px-4 md:px-8 ${getTextHorizontalAlignClass()}`}>
        <h1 
          className={`${titleFontSize} font-bold mb-4`}
          style={{ color: titleTextColor, fontFamily: getFontFamily(titleFontFamily) }}
        >
          {title}
        </h1>
        <p 
          className={`${subtitleFontSize} mb-6`}
          style={{ color: subtitleTextColor, fontFamily: getFontFamily(subtitleFontFamily) }}
        >
          {subtitle}
        </p>
        {ctaText && ctaLink && (
          <a
            href={ctaLink}
            className={`font-bold rounded transition-colors hover:opacity-90 ${getButtonSizeClasses()}`}
            style={buttonStyle}
          >
            {ctaText}
          </a>
        )}
      </div>
    </div>
  );

};

export default HeroBlock;
