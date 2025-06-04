import React from 'react';
import { BlockComponentProps } from '@/blockConfig';
import Image from 'next/image';

export interface Product {
  id?: string;
  name?: string;
  price?: string;
  imageUrl?: string; // Changed from image
  linkUrl?: string;  // Added
}

export interface ProductGridBlockProps {
  title?: string;
  columns?: number;
  gap?: string;
  products?: Product[];
  titleColor?: string; // New
  blockBackgroundColor?: string; // New
  titleFontFamily?: string;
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
  // New styling props
  productCardBackgroundColor?: string;
  productNameColor?: string;
  productPriceColor?: string;
  titleAlignment?: 'left' | 'center' | 'right';
}

const ProductGridBlock: React.FC<ProductGridBlockProps & BlockComponentProps> = ({
  // From BlockComponentProps
  blockId,
  isSelected,

  // From ProductGridBlockProps
  title = 'Featured Products',
  columns = 3,
  gap = 'gap-6',
  titleColor = '#1F2937', // Default from blockConfig
  blockBackgroundColor = 'transparent', // Default from blockConfig
  titleFontFamily = 'system-default',
  padding = { paddingTop: 0, paddingRight: 0, paddingBottom: 0, paddingLeft: 0 },
  margin = { marginTop: 0, marginRight: 0, marginBottom: 0, marginLeft: 0 },
  // New defaults
  productCardBackgroundColor = '#FFFFFF',
  productNameColor = '#111827',
  productPriceColor = '#4B5563',
  titleAlignment = 'center',
  products = [
    { id: 'prod_1', name: 'Ergonomic Chair', imageUrl: 'https://via.placeholder.com/300x300/CCCCCC/FFFFFF?Text=Product+1', price: '$299.99', linkUrl: '#' },
    { id: 'prod_2', name: 'Wireless Mouse', imageUrl: 'https://via.placeholder.com/300x300/AAAAAA/FFFFFF?Text=Product+2', price: '$49.99', linkUrl: '#' },
    { id: 'prod_3', name: 'Mechanical Keyboard', imageUrl: 'https://via.placeholder.com/300x300/999999/FFFFFF?Text=Product+3', price: '$129.99', linkUrl: '#' },
  ],
}) => {
  const selectionStyle: React.CSSProperties = isSelected
    ? {
        border: '2px dashed #7c3aed',
        boxSizing: 'border-box',
      }
    : {};
  // Dynamically create the grid columns class. Tailwind's JIT compiler can handle this.
  const gridColsClass = `grid-cols-${columns}`;

  const baseContainerStyle: React.CSSProperties = {
    backgroundColor: blockBackgroundColor,
    paddingTop: padding?.paddingTop ? `${padding.paddingTop}px` : undefined,
    paddingRight: padding?.paddingRight ? `${padding.paddingRight}px` : undefined,
    paddingBottom: padding?.paddingBottom ? `${padding.paddingBottom}px` : undefined,
    paddingLeft: padding?.paddingLeft ? `${padding.paddingLeft}px` : undefined,
    marginTop: margin?.marginTop ? `${margin.marginTop}px` : undefined,
    marginRight: margin?.marginRight ? `${margin.marginRight}px` : undefined,
    marginBottom: margin?.marginBottom ? `${margin.marginBottom}px` : undefined,
    marginLeft: margin?.marginLeft ? `${margin.marginLeft}px` : undefined,
  };

  const getFontFamily = (fontFamilyValue?: string) => {
    if (fontFamilyValue === 'system-default') {
      return '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
    }
    return fontFamilyValue;
  };

  const getTitleAlignmentClass = () => {
    switch (titleAlignment) {
      case 'left': return 'text-left';
      case 'right': return 'text-right';
      case 'center':
      default: return 'text-center';
    }
  };

  const titleStyle: React.CSSProperties = {
    color: titleColor,
    fontFamily: getFontFamily(titleFontFamily),
  };

  const finalContainerStyle = { ...baseContainerStyle, ...selectionStyle };

  return (
    <div style={finalContainerStyle} data-block-id={blockId} data-block-type="product-grid">
      {title && <h2 className={`text-2xl font-bold mb-6 ${getTitleAlignmentClass()}`} style={titleStyle}>{title}</h2>}
      <div className={`grid ${gridColsClass} ${gap}`}>
        {products.map((product, index) => {
          const productCardStyle: React.CSSProperties = {
            backgroundColor: productCardBackgroundColor,
          };
          const productNameStyle: React.CSSProperties = {
            color: productNameColor,
          };
          const productPriceStyle: React.CSSProperties = {
            color: productPriceColor,
          };

          const productContent = (
            <div className="border rounded-lg p-4 shadow-lg flex flex-col h-full" style={productCardStyle}>
              {product.imageUrl && (
                <div className="relative w-full h-48 mb-4">
                  <Image 
                    src={product.imageUrl} 
                    alt={product.name || 'Product Image'} 
                    layout="fill" 
                    objectFit="cover" 
                    className="rounded" 
                  />
                </div>
              )}
              <h3 className="text-lg font-semibold mb-1 flex-grow" style={productNameStyle}>{product.name || 'Product Name'}</h3>
              <p className="mb-2" style={productPriceStyle}>{product.price || '$0.00'}</p>
            </div>
          );

          return product.linkUrl ? (
            <a key={product.id || index} href={product.linkUrl} className="block hover:shadow-xl transition-shadow duration-200">
              {productContent}
            </a>
          ) : (
            <div key={product.id || index}>
              {productContent}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProductGridBlock;
