import React from 'react';
import { BlockComponentProps } from '@/blockConfig';

export interface TextBlockProps {
  content?: string;
  alignment?: 'left' | 'center' | 'right' | 'justify';
  fontSizeNumeric?: number; // New: font size in pixels
  textColor?: string;
  maxWidth?: string;
  blockBackgroundColor?: string; // New: background color for the block
  contentFontFamily?: string;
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
  // New text styling props
  lineHeight?: string | number;
  fontWeight?: 'normal' | 'bold' | 'light' | 'bolder' | 'lighter' | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
}

const TextBlock: React.FC<TextBlockProps & BlockComponentProps> = ({
  // From BlockComponentProps
  blockId,
  isSelected,

  // From TextBlockProps
  content = '<p>This is a sample text block.</p>',
  alignment = 'left',
  fontSizeNumeric = 16, // Default from blockConfig
  textColor = '#374151',
  maxWidth = 'max-w-none',
  blockBackgroundColor = 'transparent', // Default from blockConfig
  contentFontFamily = 'system-default',
  padding = { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 },
  margin = { marginTop: 0, marginRight: 0, marginBottom: 0, marginLeft: 0 },
  // New defaults
  lineHeight = 'normal', // Default line height
  fontWeight = 'normal', // Default font weight
}) => {
  const selectionStyle: React.CSSProperties = isSelected
    ? {
        border: '2px dashed #7c3aed', // Using a distinct color for selection
        boxSizing: 'border-box',
      }
    : {};
  // Combine Tailwind classes for alignment and maxWidth
  // textColor, fontSizeNumeric, and blockBackgroundColor will be applied via inline style for precision
  const combinedClasses = `text-${alignment} ${maxWidth} break-words`;

  const getFontFamily = (fontFamilyValue?: string) => {
    if (fontFamilyValue === 'system-default') {
      return '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    }
    return fontFamilyValue;
  };

  const baseStyle: React.CSSProperties = {
    color: textColor,
    fontSize: `${fontSizeNumeric}px`,
    backgroundColor: blockBackgroundColor,
    fontFamily: getFontFamily(contentFontFamily),
    lineHeight: lineHeight,
    fontWeight: fontWeight,
    paddingTop: padding?.paddingTop ? `${padding.paddingTop}px` : undefined,
    paddingRight: padding?.paddingRight ? `${padding.paddingRight}px` : undefined,
    paddingBottom: padding?.paddingBottom ? `${padding.paddingBottom}px` : undefined,
    paddingLeft: padding?.paddingLeft ? `${padding.paddingLeft}px` : undefined,
    marginTop: margin?.marginTop ? `${margin.marginTop}px` : undefined,
    marginRight: margin?.marginRight ? `${margin.marginRight}px` : undefined,
    marginBottom: margin?.marginBottom ? `${margin.marginBottom}px` : undefined,
    marginLeft: margin?.marginLeft ? `${margin.marginLeft}px` : undefined,
  };

  // IMPORTANT: Ensure 'content' is sanitized if it comes from user input to prevent XSS.
  // For now, we'll render it directly.
  const finalStyle = { ...baseStyle, ...selectionStyle };

  // IMPORTANT: Ensure 'content' is sanitized if it comes from user input to prevent XSS.
  // For now, we'll render it directly.
  return (
    <div 
      data-block-id={blockId} 
      data-block-type="text"
      className={combinedClasses} 
      style={finalStyle} 
      dangerouslySetInnerHTML={{ __html: content }} 
    />
  );
};

export default TextBlock;
