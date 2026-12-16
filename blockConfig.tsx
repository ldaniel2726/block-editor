// blockConfig.ts
import React from 'react';
import dynamic from 'next/dynamic';
import { HeroBlockProps } from '@/components/blocks/HeroBlock';
import { TextBlockProps } from '@/components/blocks/TextBlock';
import { ProductGridBlockProps } from '@/components/blocks/ProductGridBlock';
import { GridBlockProps } from '@/components/blocks/GridBlock'; // Added import for GridBlockProps
import { ColumnsBlockProps } from '@/components/blocks/ColumnsBlock';
import { ContainerBlockProps } from '@/components/blocks/ContainerBlock';
import { SpacerBlockProps } from '@/components/blocks/SpacerBlock';
import { DividerBlockProps } from '@/components/blocks/DividerBlock';
import { labels } from '@/locales';
import { Package, LayoutGrid, Pilcrow, LayoutDashboard, Columns, Box, ArrowDownUp, Minus as MinusIcon } from 'lucide-react'; // Added LayoutDashboard icon // Example icons, removed Type and ImageIcon

// Dynamically import block components to enable code splitting for the editor
// Adding a simple loading state for dynamic imports

const fontOptions = [
  { label: labels.fontFamilySystem, value: 'system-default' },
  { label: labels.fontFamilyArial, value: 'Arial, sans-serif' },
  { label: labels.fontFamilyVerdana, value: 'Verdana, sans-serif' },
  { label: labels.fontFamilyTimes, value: 'Times New Roman, Times, serif' },
  { label: labels.fontFamilyGeorgia, value: 'Georgia, serif' },
  { label: labels.fontFamilyCourier, value: 'Courier New, Courier, monospace' },
  { label: labels.fontFamilySerif, value: 'serif' },
  { label: labels.fontFamilySansSerif, value: 'sans-serif' },
  { label: labels.fontFamilyMonospace, value: 'monospace' },
];

const defaultFontFamily = 'system-default';
const LoadingComponent = () => <div className="p-4 text-center text-gray-500">Loading block...</div>;

const HeroBlock: React.ComponentType<HeroBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/HeroBlock'), { loading: (): React.ReactNode => <LoadingComponent /> });
const TextBlock: React.ComponentType<TextBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/TextBlock'), { loading: (): React.ReactNode => <LoadingComponent /> });
const ProductGridBlock: React.ComponentType<ProductGridBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/ProductGridBlock'), { loading: (): React.ReactNode => <LoadingComponent /> });
const GridBlock: React.ComponentType<GridBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/GridBlock'), { loading: (): React.ReactNode => <LoadingComponent /> }); // Corrected GridBlock dynamic import type
const ColumnsBlock: React.ComponentType<ColumnsBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/ColumnsBlock'), { loading: (): React.ReactNode => <LoadingComponent /> });
const ContainerBlock: React.ComponentType<ContainerBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/ContainerBlock'), { loading: (): React.ReactNode => <LoadingComponent /> });
const SpacerBlock: React.ComponentType<SpacerBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/SpacerBlock'), { loading: (): React.ReactNode => <LoadingComponent /> });
const DividerBlock: React.ComponentType<DividerBlockProps & BlockComponentProps> = dynamic(() => import('@/components/blocks/DividerBlock'), { loading: (): React.ReactNode => <LoadingComponent /> });

// Base properties for all field definitions
interface BaseFieldDefinition {
  label: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultValue?: any;
  placeholder?: string;
  description?: string;
}

// Specific field type definitions
interface TextFieldDefinition extends BaseFieldDefinition {
  type: 'text' | 'textarea' | 'color' | 'image' | 'slug' | 'richtext';
}

interface NumberFieldDefinition extends BaseFieldDefinition {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

interface SelectFieldDefinition extends BaseFieldDefinition {
  type: 'select';
  options: Array<{ label: string; value: string | number }>;
}

interface RepeaterFieldDefinition extends BaseFieldDefinition {
  type: 'repeater';
  fields: Record<string, FieldDefinition>; // Recursive
}

interface GroupFieldDefinition extends BaseFieldDefinition {
  type: 'group';
  fields: Record<string, FieldDefinition>; // Recursive
}

// Union of all field types
export type FieldDefinition =
  | TextFieldDefinition
  | NumberFieldDefinition
  | SelectFieldDefinition
  | RepeaterFieldDefinition
  | GroupFieldDefinition;

// FieldType is derived from the union of all 'type' properties in FieldDefinition
export type FieldType = FieldDefinition['type'];

// Props that every block component will receive from the editor
export interface BlockComponentProps {
  blockId: string;
  isSelected: boolean;
}

export interface BlockConfig<TProps extends Record<string, any>> {
  id: string; // Unique identifier for the block type (e.g., 'hero-section')
  name: string; // User-friendly name for the block (e.g., "Hero Section")
  // Block components will receive their own TProps directly, plus BlockComponentProps (blockId, isSelected)
  render: React.ComponentType<TProps & BlockComponentProps>; 
  fields: Record<string, FieldDefinition>; // Definitions for props editor
  defaultProps?: Partial<TProps>; // Added defaultProps
  icon?: React.FC<React.SVGProps<SVGSVGElement>>; // Icon for the block selector in the UI
  category?: string; // Optional: for grouping blocks in the sidebar
}

export const blockConfig: {
  hero: BlockConfig<HeroBlockProps>;
  text: BlockConfig<TextBlockProps>;
  productGrid: BlockConfig<ProductGridBlockProps>;
  grid: BlockConfig<GridBlockProps>; // Added GridBlock to config type
  columns: BlockConfig<ColumnsBlockProps>;
  container: BlockConfig<ContainerBlockProps>;
  spacer: BlockConfig<SpacerBlockProps>;
  divider: BlockConfig<DividerBlockProps>;
} = {
  hero: {
    id: 'hero',
    name: labels.blockNameHero,
    icon: LayoutGrid,
    category: 'Layout',
    render: HeroBlock,
    fields: {
      title: { type: 'text', label: labels.heroFieldTitle, defaultValue: 'Amazing Hero Title', placeholder: 'Enter main headline' },
      titleTextColor: { type: 'color', label: labels.heroFieldTitleTextColor, defaultValue: '#111827' },
      titleFontFamily: { type: 'select', label: labels.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      subtitle: { type: 'textarea', label: labels.heroFieldSubtitle, defaultValue: 'This is a catchy subtitle.', placeholder: 'Enter supporting text' },
      subtitleTextColor: { type: 'color', label: labels.heroFieldSubtitleTextColor, defaultValue: '#374151' },
      subtitleFontFamily: { type: 'select', label: labels.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      imageUrl: { type: 'image', label: labels.heroFieldImageUrl, defaultValue: '', placeholder: 'https://example.com/image.jpg' },
      imageOverlay: {
        type: 'select',
        label: labels.heroFieldImageOverlay,
        defaultValue: 'none',
        options: [
          { label: labels.heroFieldImageOverlayNone, value: 'none' },
          { label: labels.heroFieldImageOverlayDark, value: 'dark' }, // e.g., rgba(0,0,0,0.5)
          { label: labels.heroFieldImageOverlayLight, value: 'light' }, // e.g., rgba(255,255,255,0.5)
        ],
      },
      imageBlur: {
        type: 'select',
        label: labels.heroFieldImageBlur,
        defaultValue: 'none',
        options: [
          { label: labels.heroFieldImageBlurNone, value: 'none' }, // 0px
          { label: labels.heroFieldImageBlurSmall, value: 'sm' }, // 4px
          { label: labels.heroFieldImageBlurMedium, value: 'md' }, // 8px
          { label: labels.heroFieldImageBlurLarge, value: 'lg' }, // 12px
        ],
      },
      ctaText: { type: 'text', label: labels.heroFieldCtaButtonText, defaultValue: 'Learn More', placeholder: 'e.g., Shop Now' },
      ctaLink: { type: 'text', label: labels.heroFieldCtaButtonLink, defaultValue: '#', placeholder: '/pricing' },
      buttonSize: {
        type: 'select',
        label: labels.heroFieldButtonSize,
        defaultValue: 'md',
        options: [
          { label: labels.heroFieldButtonSizeSmall, value: 'sm' },
          { label: labels.heroFieldButtonSizeMedium, value: 'md' },
          { label: labels.heroFieldButtonSizeLarge, value: 'lg' },
        ],
      },
      buttonBackgroundColor: { type: 'color', label: labels.heroFieldButtonBackgroundColor, defaultValue: 'hsl(120 100% 50%)' }, // Neon green from memory
      buttonTextColor: { type: 'color', label: labels.heroFieldButtonTextColor, defaultValue: '#000000' }, // Black for contrast on neon green
      titleFontSize: { type: 'text', label: labels.heroFieldTitleFontSize, defaultValue: 'text-4xl', placeholder: 'e.g., text-4xl or 48px', description: labels.heroFieldTitleFontSizeDescription },
      subtitleFontSize: { type: 'text', label: labels.heroFieldSubtitleFontSize, defaultValue: 'text-xl', placeholder: 'e.g., text-xl or 20px', description: labels.heroFieldSubtitleFontSizeDescription },
      minHeightValue: { type: 'number', label: labels.heroFieldMinHeightValue, defaultValue: 300, min: 50, step: 10, placeholder: '300', description: labels.heroFieldMinHeightValueDescription },
      contentHorizontalAlign: {
        type: 'select',
        label: labels.heroFieldContentHorizontalAlign,
        defaultValue: 'center',
        options: [
          { label: labels.textFieldLeft, value: 'left' },
          { label: labels.textFieldCenter, value: 'center' },
          { label: labels.textFieldRight, value: 'right' },
        ],
        description: labels.heroFieldContentHorizontalAlignDescription,
      },
      contentVerticalAlign: {
        type: 'select',
        label: labels.heroFieldContentVerticalAlign,
        defaultValue: 'center',
        options: [
          { label: labels.alignTop, value: 'start' },
          { label: labels.alignMiddle, value: 'center' },
          { label: labels.alignBottom, value: 'end' },
        ],
        description: labels.heroFieldContentVerticalAlignDescription,
      },
      padding: {
        type: 'group',
        label: labels.fieldPaddingGroup,
        fields: {
          paddingTop: { type: 'number', label: labels.fieldPaddingTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingRight: { type: 'number', label: labels.fieldPaddingRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingBottom: { type: 'number', label: labels.fieldPaddingBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingLeft: { type: 'number', label: labels.fieldPaddingLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      margin: {
        type: 'group',
        label: labels.fieldMarginGroup,
        fields: {
          marginTop: { type: 'number', label: labels.fieldMarginTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginRight: { type: 'number', label: labels.fieldMarginRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginBottom: { type: 'number', label: labels.fieldMarginBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginLeft: { type: 'number', label: labels.fieldMarginLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      backgroundColor: { type: 'color', label: labels.heroFieldBackgroundColor, defaultValue: '#E5E7EB' }, // Fallback if no image
      // textColor: { type: 'color', label: labels.heroFieldTextColor, defaultValue: '#1F2937' }, // General text color, potentially redundant now
    },
  },
  text: {
    id: 'text',
    name: labels.blockNameText,
    icon: Pilcrow,
    category: 'Content',
    render: TextBlock,
    fields: {
      content: { 
        type: 'richtext', 
        label: labels.textFieldContent,
        defaultValue: '<p>Start writing your amazing content here. You can use <strong>bold</strong>, <em>italic</em>, and even <a href="#">links</a>.</p>'
      },
      alignment: {
        type: 'select',
        label: labels.textFieldAlignment,
        defaultValue: 'left',
        options: [
          { label: labels.textFieldLeft, value: 'left' },
          { label: labels.textFieldCenter, value: 'center' },
          { label: labels.textFieldRight, value: 'right' },
          { label: labels.textFieldJustify, value: 'justify' },
        ],
      },
      fontSizeNumeric: { 
        type: 'number', 
        label: labels.textFieldFontSizeNumeric,
        defaultValue: 16,
        placeholder: '16',
        description: labels.descriptionSetFontSizeInPixels
      },
      contentFontFamily: { type: 'select', label: labels.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      blockBackgroundColor: { type: 'color', label: labels.textFieldBlockBackgroundColor, defaultValue: 'transparent' },
      textColor: { 
        type: 'color', 
        label: labels.textFieldColor,
        defaultValue: '#374151', // approx text-gray-700
        description: labels.descriptionSetTextColorOverride
      },
      lineHeight: { 
        type: 'text', 
        label: labels.textFieldLineHeight,
        defaultValue: 'normal', 
        placeholder: 'e.g., 1.5 or normal', 
        description: labels.textFieldLineHeightDescription
      },
      fontWeight: {
        type: 'select',
        label: labels.textFieldFontWeight,
        defaultValue: 'normal',
        options: [
          { label: labels.fontWeightThin, value: 100 },
          { label: labels.fontWeightExtraLight, value: 200 },
          { label: labels.fontWeightLight, value: 300 },
          { label: labels.fontWeightNormalLabel, value: 'normal' }, // or 400
          { label: labels.fontWeightMedium, value: 500 },
          { label: labels.fontWeightSemiBold, value: 600 },
          { label: labels.fontWeightBoldLabel, value: 'bold' }, // or 700
          { label: labels.fontWeightExtraBold, value: 800 },
          { label: labels.fontWeightBlack, value: 900 },
        ],
        description: labels.textFieldFontWeightDescription,
      },
      padding: {
        type: 'group',
        label: labels.fieldPaddingGroup,
        fields: {
          paddingTop: { type: 'number', label: labels.fieldPaddingTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingRight: { type: 'number', label: labels.fieldPaddingRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingBottom: { type: 'number', label: labels.fieldPaddingBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingLeft: { type: 'number', label: labels.fieldPaddingLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      margin: {
        type: 'group',
        label: labels.fieldMarginGroup,
        fields: {
          marginTop: { type: 'number', label: labels.fieldMarginTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginRight: { type: 'number', label: labels.fieldMarginRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginBottom: { type: 'number', label: labels.fieldMarginBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginLeft: { type: 'number', label: labels.fieldMarginLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      maxWidth: {
        type: 'select',
        label: labels.textFieldMaxWidth,
        defaultValue: 'max-w-none',
        options: [
          { label: labels.textFieldMaxWidthNone, value: 'max-w-none' },
          { label: labels.textFieldMaxWidthProse, value: 'max-w-prose' },
          { label: labels.textFieldMaxWidthSmall, value: 'max-w-sm' },
          { label: labels.textFieldMaxWidthMedium, value: 'max-w-md' },
          { label: labels.textFieldMaxWidthLarge, value: 'max-w-lg' },
          { label: labels.textFieldMaxWidthXL, value: 'max-w-xl' },
          { label: labels.textFieldMaxWidth2XL, value: 'max-w-2xl' },
        ],
        description: labels.descriptionControlsMaxWidth
      }
    },
  },
  productGrid: {
    id: 'productGrid',
    name: labels.blockNameProductGrid,
    icon: Package,
    category: 'Commerce',
    render: ProductGridBlock,
    fields: {
      title: { type: 'text', label: labels.productGridFieldTitle, defaultValue: 'Featured Products', placeholder: 'e.g., Our Bestsellers' },
      titleColor: { type: 'color', label: labels.productGridFieldTitleColor, defaultValue: '#1F2937' },
      titleFontFamily: { type: 'select', label: labels.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      blockBackgroundColor: { type: 'color', label: labels.productGridFieldBlockBackgroundColor, defaultValue: 'transparent' },
      columns: {
        type: 'select',
        label: labels.productGridFieldProductsToShow,
        defaultValue: 3,
        options: [
          { label: labels.productGridFieldColumns2, value: 2 },
          { label: labels.productGridFieldColumns3, value: 3 },
          { label: labels.productGridFieldColumns4, value: 4 },
        ],
      },
      titleAlignment: {
        type: 'select',
        label: labels.productGridFieldTitleAlignment,
        defaultValue: 'center',
        options: [
          { label: labels.textFieldLeft, value: 'left' },
          { label: labels.textFieldCenter, value: 'center' },
          { label: labels.textFieldRight, value: 'right' },
        ],
        description: labels.productGridFieldTitleAlignmentDescription,
      },
      productCardBackgroundColor: { type: 'color', label: labels.productGridFieldProductCardBackgroundColor, defaultValue: '#FFFFFF', description: labels.productGridFieldProductCardBackgroundColorDescription },
      productNameColor: { type: 'color', label: labels.productGridFieldProductNameColor, defaultValue: '#111827', description: labels.productGridFieldProductNameColorDescription },
      productPriceColor: { type: 'color', label: labels.productGridFieldProductPriceColor, defaultValue: '#4B5563', description: labels.productGridFieldProductPriceColorDescription },
      gap: {
        type: 'select',
        label: labels.productGridFieldGap,
        defaultValue: 'gap-6',
        options: [
          { label: 'Kicsi', value: 'gap-4' },
          { label: 'Közepes', value: 'gap-6' },
          { label: 'Nagy', value: 'gap-8' },
        ],
        description: labels.descriptionSelectTailwindGap
      },
      padding: {
        type: 'group',
        label: labels.fieldPaddingGroup,
        fields: {
          paddingTop: { type: 'number', label: labels.fieldPaddingTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingRight: { type: 'number', label: labels.fieldPaddingRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingBottom: { type: 'number', label: labels.fieldPaddingBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingLeft: { type: 'number', label: labels.fieldPaddingLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      margin: {
        type: 'group',
        label: labels.fieldMarginGroup,
        fields: {
          marginTop: { type: 'number', label: labels.fieldMarginTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginRight: { type: 'number', label: labels.fieldMarginRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginBottom: { type: 'number', label: labels.fieldMarginBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginLeft: { type: 'number', label: labels.fieldMarginLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      products: {
        type: 'repeater',
        label: labels.productGridProductsToShow,
        defaultValue: [
          { id: 'prod_1', name: 'Ergonomic Chair', imageUrl: 'https://via.placeholder.com/300x300/CCCCCC/FFFFFF?Text=Product+1', price: '$299.99', linkUrl: '#' },
          { id: 'prod_2', name: 'Wireless Mouse', imageUrl: 'https://via.placeholder.com/300x300/AAAAAA/FFFFFF?Text=Product+2', price: '$49.99', linkUrl: '#' },
          { id: 'prod_3', name: 'Mechanical Keyboard', imageUrl: 'https://via.placeholder.com/300x300/999999/FFFFFF?Text=Product+3', price: '$129.99', linkUrl: '#' },
        ],
        fields: {
          id: { type: 'slug', label: labels.productGridFieldId, defaultValue: 'new-product', description: labels.descriptionProductGridFieldId },
          name: { type: 'text', label: labels.productGridFieldName, defaultValue: 'New Product', placeholder: labels.productGridFieldNamePlaceholder },
          imageUrl: { type: 'image', label: labels.productGridFieldImageUrl, defaultValue: 'https://via.placeholder.com/300?text=Image', placeholder: labels.productGridFieldImageUrlPlaceholder },
          price: { type: 'text', label: labels.productGridFieldPrice, defaultValue: '$0.00', placeholder: labels.productGridFieldPricePlaceholder },
          linkUrl: { type: 'text', label: labels.productGridFieldLinkUrl, defaultValue: '#', placeholder: labels.productGridFieldLinkUrlPlaceholder },
        },
      },
    },
  },
  // Add more block types here, for example:
  // button: { ... },
  // image: { ... },
  // videoEmbed: { ... },
  // customHtml: { ... }
  grid: {
    id: 'grid',
    name: labels.blockNameGrid,
    icon: LayoutDashboard,
    category: 'Layout',
    render: GridBlock,
    fields: {
      columns: { 
        type: 'number', 
        label: labels.gridFieldColumns,
        defaultValue: 2, 
        min: 1, 
        max: 12, 
        step: 1 
      },
      gap: { 
        type: 'number', 
        label: labels.gridFieldGap,
        defaultValue: 16, 
        min: 0, 
        step: 1 
      },
      verticalAlign: {
        type: 'select',
        label: labels.gridFieldVerticalAlign,
        defaultValue: 'start',
        options: [
          { label: labels.alignTop, value: 'start' },
          { label: labels.alignMiddle, value: 'center' },
          { label: labels.alignBottom, value: 'end' },
        ],
      },
      horizontalAlign: {
        type: 'select',
        label: labels.gridFieldHorizontalAlign,
        defaultValue: 'stretch',
        options: [
          { label: labels.alignLeft, value: 'start' }, // Assuming labels.alignLeft exists
          { label: labels.alignCenter, value: 'center' }, // Assuming labels.alignCenter exists
          { label: labels.alignRight, value: 'end' }, // Assuming labels.alignRight exists
          { label: labels.alignStretch, value: 'stretch' },
        ],
      },
      // childBlockIds is managed internally, not directly edited as a field here
      // It's part of GridBlockProps for the component's logic
    },
  }, // End of grid block

  // New Layout Blocks
  columns: {
    id: 'columns',
    name: labels.blockNameColumns || 'Columns',
    icon: Columns,
    category: 'Layout',
    render: ColumnsBlock,
    fields: {
      columns: { type: 'number', label: labels.columnsFieldCount || 'Number of Columns', defaultValue: 2, min: 1, max: 6, step: 1 },
      gap: { type: 'number', label: labels.columnsFieldGap || 'Gap (px)', defaultValue: 16, min: 0, step: 1 },
      verticalAlign: {
        type: 'select',
        label: labels.columnsFieldVerticalAlign || 'Vertical Align',
        defaultValue: 'start',
        options: [
          { label: labels.alignTop || 'Top', value: 'start' },
          { label: labels.alignMiddle || 'Middle', value: 'center' },
          { label: labels.alignBottom || 'Bottom', value: 'end' },
          { label: labels.alignStretch || 'Stretch', value: 'stretch' },
        ],
      },
    },
    defaultProps: { childBlockIds: [] },
  },

  container: {
    id: 'container',
    name: labels.blockNameContainer || 'Container',
    icon: Box,
    category: 'Layout',
    render: ContainerBlock,
    fields: {
      background: {
        type: 'group',
        label: labels.containerFieldBackgroundGroup || 'Background',
        fields: {
          backgroundColor: { type: 'color', label: labels.containerFieldBackgroundColor || 'Background Color', defaultValue: 'transparent' },
          backgroundImageUrl: { type: 'image', label: labels.containerFieldBackgroundImageUrl || 'Background Image URL', defaultValue: '', placeholder: 'https://example.com/image.jpg' },
          backgroundSize: { type: 'select', label: labels.containerFieldBackgroundSize || 'Background Size', defaultValue: 'cover', options: [ { label: 'Cover', value: 'cover' }, { label: 'Contain', value: 'contain' }, { label: 'Auto', value: 'auto' } ] },
          backgroundPosition: { type: 'text', label: labels.containerFieldBackgroundPosition || 'Background Position', defaultValue: 'center center', placeholder: 'e.g., center top' },
          backgroundRepeat: { type: 'select', label: labels.containerFieldBackgroundRepeat || 'Background Repeat', defaultValue: 'no-repeat', options: [ { label: 'No Repeat', value: 'no-repeat' }, { label: 'Repeat', value: 'repeat' }, { label: 'Repeat X', value: 'repeat-x' }, { label: 'Repeat Y', value: 'repeat-y' } ] },
        }
      },
      padding: {
        type: 'group',
        label: labels.containerFieldPaddingGroup || 'Padding (px)',
        fields: {
          paddingTop: { type: 'number', label: labels.fieldPaddingTop || 'Top', defaultValue: 16, min: 0, step: 1 },
          paddingBottom: { type: 'number', label: labels.fieldPaddingBottom || 'Bottom', defaultValue: 16, min: 0, step: 1 },
          paddingLeft: { type: 'number', label: labels.fieldPaddingLeft || 'Left', defaultValue: 16, min: 0, step: 1 },
          paddingRight: { type: 'number', label: labels.fieldPaddingRight || 'Right', defaultValue: 16, min: 0, step: 1 },
        }
      },
      sizing: {
        type: 'group',
        label: labels.containerFieldSizingGroup || 'Sizing & Alignment',
        fields: {
          maxWidth: { type: 'text', label: labels.containerFieldMaxWidth || 'Max Width', defaultValue: '100%', placeholder: 'e.g., 1200px or 100%' },
          minHeight: { type: 'text', label: labels.containerFieldMinHeight || 'Min Height', defaultValue: 'auto', placeholder: 'e.g., 300px or auto' },
          verticalAlign: { type: 'select', label: labels.containerFieldVerticalAlign || 'Content Vertical Align', defaultValue: 'start', options: [ { label: labels.alignTop || 'Top', value: 'start' }, { label: labels.alignMiddle || 'Middle', value: 'center' }, { label: labels.alignBottom || 'Bottom', value: 'end' } ] },
          horizontalAlign: { type: 'select', label: labels.containerFieldHorizontalAlign || 'Content Horizontal Align', defaultValue: 'stretch', options: [ { label: labels.alignLeft || 'Left', value: 'start' }, { label: labels.alignCenter || 'Center', value: 'center' }, { label: labels.alignRight || 'Right', value: 'end' }, { label: labels.alignStretch || 'Stretch', value: 'stretch' } ] },
        }
      },
    },
    defaultProps: { childBlockIds: [] },
  },

  spacer: {
    id: 'spacer',
    name: labels.blockNameSpacer || 'Spacer',
    icon: ArrowDownUp,
    category: 'Layout',
    render: SpacerBlock,
    fields: {
      height: { type: 'number', label: labels.spacerFieldHeight || 'Height (px)', defaultValue: 20, min: 1, step: 1 },
    },
  },

  divider: {
    id: 'divider',
    name: labels.blockNameDivider || 'Divider',
    icon: MinusIcon,
    category: 'Layout',
    render: DividerBlock,
    fields: {
      color: { type: 'color', label: labels.dividerFieldColor || 'Color', defaultValue: '#cccccc' },
      thickness: { type: 'number', label: labels.dividerFieldThickness || 'Thickness (px)', defaultValue: 1, min: 1, step: 1 },
      style: { type: 'select', label: labels.dividerFieldStyle || 'Style', defaultValue: 'solid', options: [ { label: 'Solid', value: 'solid' }, { label: 'Dashed', value: 'dashed' }, { label: 'Dotted', value: 'dotted' } ] },
      width: { type: 'text', label: labels.dividerFieldWidth || 'Width', defaultValue: '100%', placeholder: 'e.g., 50% or 100px' },
      marginTop: { type: 'number', label: labels.dividerFieldMarginTop || 'Margin Top (px)', defaultValue: 16, min: 0, step: 1 },
      marginBottom: { type: 'number', label: labels.dividerFieldMarginBottom || 'Margin Bottom (px)', defaultValue: 16, min: 0, step: 1 },
    },
  }
};

// Helper function to get a specific block's config
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getBlockConfig = (type: string): BlockConfig<any> | undefined => {
  return blockConfig[type as keyof typeof blockConfig];
};

// Overloads for getAllBlockConfigs
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAllBlockConfigs(grouped: true): Record<string, BlockConfig<any>[]>;
export function getAllBlockConfigs(grouped: false): typeof blockConfig;
export function getAllBlockConfigs(): typeof blockConfig; // Default overload

// Helper to get all block configs, perhaps grouped by category
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAllBlockConfigs(grouped: boolean = false): typeof blockConfig | Record<string, BlockConfig<any>[]> {
  if (!grouped) return blockConfig;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const groupedConfigs: Record<string, BlockConfig<any>[]> = {};
  // Cast to BlockConfig<any>[] for iteration, as Object.values returns a union of specific block config types
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  for (const block of Object.values(blockConfig) as BlockConfig<any>[]) {
    const category = block.category || 'Uncategorized';
    if (!groupedConfigs[category]) {
      groupedConfigs[category] = [];
    }
    groupedConfigs[category].push(block);
  }
  return groupedConfigs;
};
