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
import { hu } from '@/locales/hu';
import { Package, LayoutGrid, Pilcrow, LayoutDashboard, Columns, Box, ArrowDownUp, Minus as MinusIcon } from 'lucide-react'; // Added LayoutDashboard icon // Example icons, removed Type and ImageIcon

// Dynamically import block components to enable code splitting for the editor
// Adding a simple loading state for dynamic imports

const fontOptions = [
  { label: hu.fontFamilySystem, value: 'system-default' },
  { label: hu.fontFamilyArial, value: 'Arial, sans-serif' },
  { label: hu.fontFamilyVerdana, value: 'Verdana, sans-serif' },
  { label: hu.fontFamilyTimes, value: 'Times New Roman, Times, serif' },
  { label: hu.fontFamilyGeorgia, value: 'Georgia, serif' },
  { label: hu.fontFamilyCourier, value: 'Courier New, Courier, monospace' },
  { label: hu.fontFamilySerif, value: 'serif' },
  { label: hu.fontFamilySansSerif, value: 'sans-serif' },
  { label: hu.fontFamilyMonospace, value: 'monospace' },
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
    name: hu.blockNameHero,
    icon: LayoutGrid,
    category: 'Layout',
    render: HeroBlock,
    fields: {
      title: { type: 'text', label: hu.heroFieldTitle, defaultValue: 'Amazing Hero Title', placeholder: 'Enter main headline' },
      titleTextColor: { type: 'color', label: hu.heroFieldTitleTextColor, defaultValue: '#111827' },
      titleFontFamily: { type: 'select', label: hu.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      subtitle: { type: 'textarea', label: hu.heroFieldSubtitle, defaultValue: 'This is a catchy subtitle.', placeholder: 'Enter supporting text' },
      subtitleTextColor: { type: 'color', label: hu.heroFieldSubtitleTextColor, defaultValue: '#374151' },
      subtitleFontFamily: { type: 'select', label: hu.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      imageUrl: { type: 'image', label: hu.heroFieldImageUrl, defaultValue: '', placeholder: 'https://example.com/image.jpg' },
      imageOverlay: {
        type: 'select',
        label: hu.heroFieldImageOverlay,
        defaultValue: 'none',
        options: [
          { label: hu.heroFieldImageOverlayNone, value: 'none' },
          { label: hu.heroFieldImageOverlayDark, value: 'dark' }, // e.g., rgba(0,0,0,0.5)
          { label: hu.heroFieldImageOverlayLight, value: 'light' }, // e.g., rgba(255,255,255,0.5)
        ],
      },
      imageBlur: {
        type: 'select',
        label: hu.heroFieldImageBlur,
        defaultValue: 'none',
        options: [
          { label: hu.heroFieldImageBlurNone, value: 'none' }, // 0px
          { label: hu.heroFieldImageBlurSmall, value: 'sm' }, // 4px
          { label: hu.heroFieldImageBlurMedium, value: 'md' }, // 8px
          { label: hu.heroFieldImageBlurLarge, value: 'lg' }, // 12px
        ],
      },
      ctaText: { type: 'text', label: hu.heroFieldCtaButtonText, defaultValue: 'Learn More', placeholder: 'e.g., Shop Now' },
      ctaLink: { type: 'text', label: hu.heroFieldCtaButtonLink, defaultValue: '#', placeholder: '/pricing' },
      buttonSize: {
        type: 'select',
        label: hu.heroFieldButtonSize,
        defaultValue: 'md',
        options: [
          { label: hu.heroFieldButtonSizeSmall, value: 'sm' },
          { label: hu.heroFieldButtonSizeMedium, value: 'md' },
          { label: hu.heroFieldButtonSizeLarge, value: 'lg' },
        ],
      },
      buttonBackgroundColor: { type: 'color', label: hu.heroFieldButtonBackgroundColor, defaultValue: 'hsl(120 100% 50%)' }, // Neon green from memory
      buttonTextColor: { type: 'color', label: hu.heroFieldButtonTextColor, defaultValue: '#000000' }, // Black for contrast on neon green
      titleFontSize: { type: 'text', label: hu.heroFieldTitleFontSize, defaultValue: 'text-4xl', placeholder: 'e.g., text-4xl or 48px', description: hu.heroFieldTitleFontSizeDescription },
      subtitleFontSize: { type: 'text', label: hu.heroFieldSubtitleFontSize, defaultValue: 'text-xl', placeholder: 'e.g., text-xl or 20px', description: hu.heroFieldSubtitleFontSizeDescription },
      minHeightValue: { type: 'number', label: hu.heroFieldMinHeightValue, defaultValue: 300, min: 50, step: 10, placeholder: '300', description: hu.heroFieldMinHeightValueDescription },
      contentHorizontalAlign: {
        type: 'select',
        label: hu.heroFieldContentHorizontalAlign,
        defaultValue: 'center',
        options: [
          { label: hu.textFieldLeft, value: 'left' },
          { label: hu.textFieldCenter, value: 'center' },
          { label: hu.textFieldRight, value: 'right' },
        ],
        description: hu.heroFieldContentHorizontalAlignDescription,
      },
      contentVerticalAlign: {
        type: 'select',
        label: hu.heroFieldContentVerticalAlign,
        defaultValue: 'center',
        options: [
          { label: hu.alignTop, value: 'start' },
          { label: hu.alignMiddle, value: 'center' },
          { label: hu.alignBottom, value: 'end' },
        ],
        description: hu.heroFieldContentVerticalAlignDescription,
      },
      padding: {
        type: 'group',
        label: hu.fieldPaddingGroup,
        fields: {
          paddingTop: { type: 'number', label: hu.fieldPaddingTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingRight: { type: 'number', label: hu.fieldPaddingRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingBottom: { type: 'number', label: hu.fieldPaddingBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingLeft: { type: 'number', label: hu.fieldPaddingLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      margin: {
        type: 'group',
        label: hu.fieldMarginGroup,
        fields: {
          marginTop: { type: 'number', label: hu.fieldMarginTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginRight: { type: 'number', label: hu.fieldMarginRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginBottom: { type: 'number', label: hu.fieldMarginBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginLeft: { type: 'number', label: hu.fieldMarginLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      backgroundColor: { type: 'color', label: hu.heroFieldBackgroundColor, defaultValue: '#E5E7EB' }, // Fallback if no image
      // textColor: { type: 'color', label: hu.heroFieldTextColor, defaultValue: '#1F2937' }, // General text color, potentially redundant now
    },
  },
  text: {
    id: 'text',
    name: hu.blockNameText,
    icon: Pilcrow,
    category: 'Content',
    render: TextBlock,
    fields: {
      content: { 
        type: 'richtext', 
        label: hu.textFieldContent, 
        defaultValue: '<p>Start writing your amazing content here. You can use <strong>bold</strong>, <em>italic</em>, and even <a href="#">links</a>.</p>'
      },
      alignment: {
        type: 'select',
        label: hu.textFieldAlignment,
        defaultValue: 'left',
        options: [
          { label: hu.textFieldLeft, value: 'left' },
          { label: hu.textFieldCenter, value: 'center' },
          { label: hu.textFieldRight, value: 'right' },
          { label: hu.textFieldJustify, value: 'justify' },
        ],
      },
      fontSizeNumeric: { 
        type: 'number', 
        label: hu.textFieldFontSizeNumeric, 
        defaultValue: 16,
        placeholder: '16',
        description: hu.descriptionSetFontSizeInPixels
      },
      contentFontFamily: { type: 'select', label: hu.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      blockBackgroundColor: { type: 'color', label: hu.textFieldBlockBackgroundColor, defaultValue: 'transparent' },
      textColor: { 
        type: 'color', 
        label: hu.textFieldColor, 
        defaultValue: '#374151', // approx text-gray-700
        description: hu.descriptionSetTextColorOverride
      },
      lineHeight: { 
        type: 'text', 
        label: hu.textFieldLineHeight, 
        defaultValue: 'normal', 
        placeholder: 'e.g., 1.5 or normal', 
        description: hu.textFieldLineHeightDescription
      },
      fontWeight: {
        type: 'select',
        label: hu.textFieldFontWeight,
        defaultValue: 'normal',
        options: [
          { label: hu.fontWeightThin, value: 100 },
          { label: hu.fontWeightExtraLight, value: 200 },
          { label: hu.fontWeightLight, value: 300 },
          { label: hu.fontWeightNormalLabel, value: 'normal' }, // or 400
          { label: hu.fontWeightMedium, value: 500 },
          { label: hu.fontWeightSemiBold, value: 600 },
          { label: hu.fontWeightBoldLabel, value: 'bold' }, // or 700
          { label: hu.fontWeightExtraBold, value: 800 },
          { label: hu.fontWeightBlack, value: 900 },
        ],
        description: hu.textFieldFontWeightDescription,
      },
      padding: {
        type: 'group',
        label: hu.fieldPaddingGroup,
        fields: {
          paddingTop: { type: 'number', label: hu.fieldPaddingTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingRight: { type: 'number', label: hu.fieldPaddingRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingBottom: { type: 'number', label: hu.fieldPaddingBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingLeft: { type: 'number', label: hu.fieldPaddingLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      margin: {
        type: 'group',
        label: hu.fieldMarginGroup,
        fields: {
          marginTop: { type: 'number', label: hu.fieldMarginTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginRight: { type: 'number', label: hu.fieldMarginRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginBottom: { type: 'number', label: hu.fieldMarginBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginLeft: { type: 'number', label: hu.fieldMarginLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      maxWidth: {
        type: 'select',
        label: hu.textFieldMaxWidth,
        defaultValue: 'max-w-none',
        options: [
          { label: hu.textFieldMaxWidthNone, value: 'max-w-none' },
          { label: hu.textFieldMaxWidthProse, value: 'max-w-prose' },
          { label: hu.textFieldMaxWidthSmall, value: 'max-w-sm' },
          { label: hu.textFieldMaxWidthMedium, value: 'max-w-md' },
          { label: hu.textFieldMaxWidthLarge, value: 'max-w-lg' },
          { label: hu.textFieldMaxWidthXL, value: 'max-w-xl' },
          { label: hu.textFieldMaxWidth2XL, value: 'max-w-2xl' },
        ],
        description: hu.descriptionControlsMaxWidth
      }
    },
  },
  productGrid: {
    id: 'productGrid',
    name: hu.blockNameProductGrid,
    icon: Package,
    category: 'Commerce',
    render: ProductGridBlock,
    fields: {
      title: { type: 'text', label: hu.productGridFieldTitle, defaultValue: 'Featured Products', placeholder: 'e.g., Our Bestsellers' },
      titleColor: { type: 'color', label: hu.productGridFieldTitleColor, defaultValue: '#1F2937' },
      titleFontFamily: { type: 'select', label: hu.fieldFontFamily, defaultValue: defaultFontFamily, options: fontOptions },
      blockBackgroundColor: { type: 'color', label: hu.productGridFieldBlockBackgroundColor, defaultValue: 'transparent' },
      columns: {
        type: 'select',
        label: hu.productGridFieldProductsToShow,
        defaultValue: 3,
        options: [
          { label: hu.productGridFieldColumns2, value: 2 },
          { label: hu.productGridFieldColumns3, value: 3 },
          { label: hu.productGridFieldColumns4, value: 4 },
        ],
      },
      titleAlignment: {
        type: 'select',
        label: hu.productGridFieldTitleAlignment,
        defaultValue: 'center',
        options: [
          { label: hu.textFieldLeft, value: 'left' },
          { label: hu.textFieldCenter, value: 'center' },
          { label: hu.textFieldRight, value: 'right' },
        ],
        description: hu.productGridFieldTitleAlignmentDescription,
      },
      productCardBackgroundColor: { type: 'color', label: hu.productGridFieldProductCardBackgroundColor, defaultValue: '#FFFFFF', description: hu.productGridFieldProductCardBackgroundColorDescription },
      productNameColor: { type: 'color', label: hu.productGridFieldProductNameColor, defaultValue: '#111827', description: hu.productGridFieldProductNameColorDescription },
      productPriceColor: { type: 'color', label: hu.productGridFieldProductPriceColor, defaultValue: '#4B5563', description: hu.productGridFieldProductPriceColorDescription },
      gap: {
        type: 'select',
        label: hu.productGridFieldGap,
        defaultValue: 'gap-6',
        options: [
          { label: 'Kicsi', value: 'gap-4' },
          { label: 'Közepes', value: 'gap-6' },
          { label: 'Nagy', value: 'gap-8' },
        ],
        description: hu.descriptionSelectTailwindGap
      },
      padding: {
        type: 'group',
        label: hu.fieldPaddingGroup,
        fields: {
          paddingTop: { type: 'number', label: hu.fieldPaddingTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingRight: { type: 'number', label: hu.fieldPaddingRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingBottom: { type: 'number', label: hu.fieldPaddingBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          paddingLeft: { type: 'number', label: hu.fieldPaddingLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      margin: {
        type: 'group',
        label: hu.fieldMarginGroup,
        fields: {
          marginTop: { type: 'number', label: hu.fieldMarginTop, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginRight: { type: 'number', label: hu.fieldMarginRight, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginBottom: { type: 'number', label: hu.fieldMarginBottom, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
          marginLeft: { type: 'number', label: hu.fieldMarginLeft, defaultValue: 0, min: 0, step: 1, placeholder: '0' },
        }
      },
      products: {
        type: 'repeater',
        label: hu.productGridProductsToShow,
        defaultValue: [
          { id: 'prod_1', name: 'Ergonomic Chair', imageUrl: 'https://via.placeholder.com/300x300/CCCCCC/FFFFFF?Text=Product+1', price: '$299.99', linkUrl: '#' },
          { id: 'prod_2', name: 'Wireless Mouse', imageUrl: 'https://via.placeholder.com/300x300/AAAAAA/FFFFFF?Text=Product+2', price: '$49.99', linkUrl: '#' },
          { id: 'prod_3', name: 'Mechanical Keyboard', imageUrl: 'https://via.placeholder.com/300x300/999999/FFFFFF?Text=Product+3', price: '$129.99', linkUrl: '#' },
        ],
        fields: {
          id: { type: 'slug', label: hu.productGridFieldId, defaultValue: 'new-product', description: hu.descriptionProductGridFieldId },
          name: { type: 'text', label: hu.productGridFieldName, defaultValue: 'New Product', placeholder: hu.productGridFieldNamePlaceholder },
          imageUrl: { type: 'image', label: hu.productGridFieldImageUrl, defaultValue: 'https://via.placeholder.com/300?text=Image', placeholder: hu.productGridFieldImageUrlPlaceholder },
          price: { type: 'text', label: hu.productGridFieldPrice, defaultValue: '$0.00', placeholder: hu.productGridFieldPricePlaceholder },
          linkUrl: { type: 'text', label: hu.productGridFieldLinkUrl, defaultValue: '#', placeholder: hu.productGridFieldLinkUrlPlaceholder },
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
    name: hu.blockNameGrid,
    icon: LayoutDashboard,
    category: 'Layout',
    render: GridBlock,
    fields: {
      columns: { 
        type: 'number', 
        label: hu.gridFieldColumns, 
        defaultValue: 2, 
        min: 1, 
        max: 12, 
        step: 1 
      },
      gap: { 
        type: 'number', 
        label: hu.gridFieldGap, 
        defaultValue: 16, 
        min: 0, 
        step: 1 
      },
      verticalAlign: {
        type: 'select',
        label: hu.gridFieldVerticalAlign,
        defaultValue: 'start',
        options: [
          { label: hu.alignTop, value: 'start' },
          { label: hu.alignMiddle, value: 'center' },
          { label: hu.alignBottom, value: 'end' },
        ],
      },
      horizontalAlign: {
        type: 'select',
        label: hu.gridFieldHorizontalAlign,
        defaultValue: 'stretch',
        options: [
          { label: hu.alignLeft, value: 'start' }, // Assuming hu.alignLeft exists
          { label: hu.alignCenter, value: 'center' }, // Assuming hu.alignCenter exists
          { label: hu.alignRight, value: 'end' }, // Assuming hu.alignRight exists
          { label: hu.alignStretch, value: 'stretch' },
        ],
      },
      // childBlockIds is managed internally, not directly edited as a field here
      // It's part of GridBlockProps for the component's logic
    },
  }, // End of grid block

  // New Layout Blocks
  columns: {
    id: 'columns',
    name: hu.blockNameColumns || 'Columns',
    icon: Columns,
    category: 'Layout',
    render: ColumnsBlock,
    fields: {
      columns: { type: 'number', label: hu.columnsFieldCount || 'Number of Columns', defaultValue: 2, min: 1, max: 6, step: 1 },
      gap: { type: 'number', label: hu.columnsFieldGap || 'Gap (px)', defaultValue: 16, min: 0, step: 1 },
      verticalAlign: {
        type: 'select',
        label: hu.columnsFieldVerticalAlign || 'Vertical Align',
        defaultValue: 'start',
        options: [
          { label: hu.alignTop || 'Top', value: 'start' },
          { label: hu.alignMiddle || 'Middle', value: 'center' },
          { label: hu.alignBottom || 'Bottom', value: 'end' },
          { label: hu.alignStretch || 'Stretch', value: 'stretch' },
        ],
      },
    },
    defaultProps: { childBlockIds: [] },
  },

  container: {
    id: 'container',
    name: hu.blockNameContainer || 'Container',
    icon: Box,
    category: 'Layout',
    render: ContainerBlock,
    fields: {
      background: {
        type: 'group',
        label: hu.containerFieldBackgroundGroup || 'Background',
        fields: {
          backgroundColor: { type: 'color', label: hu.containerFieldBackgroundColor || 'Background Color', defaultValue: 'transparent' },
          backgroundImageUrl: { type: 'image', label: hu.containerFieldBackgroundImageUrl || 'Background Image URL', defaultValue: '', placeholder: 'https://example.com/image.jpg' },
          backgroundSize: { type: 'select', label: hu.containerFieldBackgroundSize || 'Background Size', defaultValue: 'cover', options: [ { label: 'Cover', value: 'cover' }, { label: 'Contain', value: 'contain' }, { label: 'Auto', value: 'auto' } ] },
          backgroundPosition: { type: 'text', label: hu.containerFieldBackgroundPosition || 'Background Position', defaultValue: 'center center', placeholder: 'e.g., center top' },
          backgroundRepeat: { type: 'select', label: hu.containerFieldBackgroundRepeat || 'Background Repeat', defaultValue: 'no-repeat', options: [ { label: 'No Repeat', value: 'no-repeat' }, { label: 'Repeat', value: 'repeat' }, { label: 'Repeat X', value: 'repeat-x' }, { label: 'Repeat Y', value: 'repeat-y' } ] },
        }
      },
      padding: {
        type: 'group',
        label: hu.containerFieldPaddingGroup || 'Padding (px)',
        fields: {
          paddingTop: { type: 'number', label: hu.fieldPaddingTop || 'Top', defaultValue: 16, min: 0, step: 1 },
          paddingBottom: { type: 'number', label: hu.fieldPaddingBottom || 'Bottom', defaultValue: 16, min: 0, step: 1 },
          paddingLeft: { type: 'number', label: hu.fieldPaddingLeft || 'Left', defaultValue: 16, min: 0, step: 1 },
          paddingRight: { type: 'number', label: hu.fieldPaddingRight || 'Right', defaultValue: 16, min: 0, step: 1 },
        }
      },
      sizing: {
        type: 'group',
        label: hu.containerFieldSizingGroup || 'Sizing & Alignment',
        fields: {
          maxWidth: { type: 'text', label: hu.containerFieldMaxWidth || 'Max Width', defaultValue: '100%', placeholder: 'e.g., 1200px or 100%' },
          minHeight: { type: 'text', label: hu.containerFieldMinHeight || 'Min Height', defaultValue: 'auto', placeholder: 'e.g., 300px or auto' },
          verticalAlign: { type: 'select', label: hu.containerFieldVerticalAlign || 'Content Vertical Align', defaultValue: 'start', options: [ { label: hu.alignTop || 'Top', value: 'start' }, { label: hu.alignMiddle || 'Middle', value: 'center' }, { label: hu.alignBottom || 'Bottom', value: 'end' } ] },
          horizontalAlign: { type: 'select', label: hu.containerFieldHorizontalAlign || 'Content Horizontal Align', defaultValue: 'stretch', options: [ { label: hu.alignLeft || 'Left', value: 'start' }, { label: hu.alignCenter || 'Center', value: 'center' }, { label: hu.alignRight || 'Right', value: 'end' }, { label: hu.alignStretch || 'Stretch', value: 'stretch' } ] },
        }
      },
    },
    defaultProps: { childBlockIds: [] },
  },

  spacer: {
    id: 'spacer',
    name: hu.blockNameSpacer || 'Spacer',
    icon: ArrowDownUp,
    category: 'Layout',
    render: SpacerBlock,
    fields: {
      height: { type: 'number', label: hu.spacerFieldHeight || 'Height (px)', defaultValue: 20, min: 1, step: 1 },
    },
  },

  divider: {
    id: 'divider',
    name: hu.blockNameDivider || 'Divider',
    icon: MinusIcon,
    category: 'Layout',
    render: DividerBlock,
    fields: {
      color: { type: 'color', label: hu.dividerFieldColor || 'Color', defaultValue: '#cccccc' },
      thickness: { type: 'number', label: hu.dividerFieldThickness || 'Thickness (px)', defaultValue: 1, min: 1, step: 1 },
      style: { type: 'select', label: hu.dividerFieldStyle || 'Style', defaultValue: 'solid', options: [ { label: 'Solid', value: 'solid' }, { label: 'Dashed', value: 'dashed' }, { label: 'Dotted', value: 'dotted' } ] },
      width: { type: 'text', label: hu.dividerFieldWidth || 'Width', defaultValue: '100%', placeholder: 'e.g., 50% or 100px' },
      marginTop: { type: 'number', label: hu.dividerFieldMarginTop || 'Margin Top (px)', defaultValue: 16, min: 0, step: 1 },
      marginBottom: { type: 'number', label: hu.dividerFieldMarginBottom || 'Margin Bottom (px)', defaultValue: 16, min: 0, step: 1 },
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
