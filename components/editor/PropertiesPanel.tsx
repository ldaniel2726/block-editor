import React from 'react';
import { useBlockEditorStore, getBlockConfigByType } from '@/store/useBlockEditorStore';
import { FieldDefinition } from '@/blockConfig';
import RichTextEditor from './RichTextEditor';
import Image from 'next/image';
import { labels } from '@/locales';

const PropertiesPanel: React.FC = () => {
  const { selectedBlockId, blocks, updateBlockProps, selectBlock } = useBlockEditorStore();

  // Handler for changes within a repeater item's field
  const handleRepeaterItemChange = (
    repeaterFieldName: string,
    itemIndex: number,
    itemFieldName: string,
    value: string | number | boolean
  ) => {
    if (!selectedBlock) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const currentRepeaterValue = (selectedBlock.props[repeaterFieldName] as any[]) || [];
    const updatedItems = currentRepeaterValue.map((item, index) => {
      if (index === itemIndex) {
        return { ...item, [itemFieldName]: value };
      }
      return item;
    });
    updateBlockProps(selectedBlock.id, { [repeaterFieldName]: updatedItems });
  };

  // Handler to add a new item to the repeater
  const handleAddItem = (repeaterFieldName: string, fieldDefinition: FieldDefinition) => {
    if (!selectedBlock) return;
    const currentRepeaterValue = (selectedBlock.props[repeaterFieldName] as any[]) || []; // eslint-disable-line @typescript-eslint/no-explicit-any
    const newItemDefaultValues: Record<string, any> = {}; // eslint-disable-line @typescript-eslint/no-explicit-any
    if (fieldDefinition.type === 'repeater' && fieldDefinition.fields && typeof fieldDefinition.fields === 'object') {
      for (const subFieldName in fieldDefinition.fields) {
        if (Object.prototype.hasOwnProperty.call(fieldDefinition.fields, subFieldName)) {
          newItemDefaultValues[subFieldName] = fieldDefinition.fields[subFieldName].defaultValue;
        }
      }
    }
    const newItem = { ...newItemDefaultValues, _tempId: Date.now() + Math.random() }; 
    updateBlockProps(selectedBlock.id, { [repeaterFieldName]: [...currentRepeaterValue, newItem] });
  };

  // Handler to remove an item from the repeater
  const handleRemoveItem = (repeaterFieldName: string, itemIndex: number) => {
    if (!selectedBlock) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const currentRepeaterValue = (selectedBlock.props[repeaterFieldName] as any[]) || [];
    const updatedItems = currentRepeaterValue.filter((_, index) => index !== itemIndex);
    updateBlockProps(selectedBlock.id, { [repeaterFieldName]: updatedItems });
  };

  if (!selectedBlockId) {
    return (
      <div className="w-80 text-gray-200 bg-zinc-900 p-4 border-l border-zinc-600">
        <h3 className="text-lg font-semibold mb-4">{labels.properties}</h3>
        <p className="text-zinc-200">{labels.selectBlockToEdit}</p>
      </div>
    );
  }

  const selectedBlock = blocks.find(b => b.id === selectedBlockId);
  if (!selectedBlock) {
    // This should ideally not happen if selectedBlockId is valid
    selectBlock(null); // Clear selection if block not found
    return (
      <div className="w-80 text-gray-200 bg-zinc-900 p-4 border-l border-zinc-600">
        <p className="text-red-500">{labels.errorSelectedBlockNotFound}</p>
      </div>
    );
  }

  const blockConfig = getBlockConfigByType(selectedBlock.type);
  if (!blockConfig) {
    return (
      <div className="w-80 text-gray-200 bg-zinc-900 p-4 border-l border-zinc-600">
        <p className="text-red-500">{labels.errorConfigNotFoundForBlock(selectedBlock.type)}</p>
      </div>
    );
  }

  const handleInputChange = (fieldName: string, value: string | number | boolean, groupName?: string) => {
    if (groupName) {
      const currentGroupProps = selectedBlock.props[groupName] || {};
      updateBlockProps(selectedBlock.id, {
        [groupName]: {
          ...currentGroupProps,
          [fieldName]: value,
        },
      });
    } else {
      updateBlockProps(selectedBlock.id, { [fieldName]: value });
    }
  };

  const renderFieldForRepeaterItem = (
    itemFieldName: string, 
    itemField: FieldDefinition, 
    item: any, // eslint-disable-line @typescript-eslint/no-explicit-any
    repeaterFieldName: string, 
    itemIndex: number
  ) => {
    const keyId = `${repeaterFieldName}-${itemIndex}-${itemFieldName}`;
    const inputId = `${selectedBlock.id}-${keyId}`;
    const currentValue = item[itemFieldName] ?? itemField.defaultValue;

    switch (itemField.type) {
      case 'text':
      case 'number':
      case 'slug':
        return (
          <div key={keyId} className="mb-2">
            <label htmlFor={inputId} className="block text-xs font-medium text-gray-300 mb-0.5">
              {itemField.label || labels.defaultFieldLabel(itemFieldName)}
            </label>
            <input
              type={itemField.type === 'number' ? 'number' : 'text'}
              id={inputId}
              value={currentValue}
              min={itemField.type === 'number' ? itemField.min : undefined}
              step={itemField.type === 'number' ? itemField.step : undefined}
              onChange={(e) => handleRepeaterItemChange(repeaterFieldName, itemIndex, itemFieldName, itemField.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value)}
              className="mt-0.5 block w-full border border-zinc-500 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600 sm:text-sm bg-zinc-700 text-gray-100 px-2 py-1"
              placeholder={itemField.placeholder}
            />
          </div>
        );
      case 'color':
        return (
          <div key={keyId} className="mb-2">
            <label htmlFor={`${inputId}-text`} className="block text-xs font-medium text-gray-300 mb-0.5">
              {itemField.label || labels.defaultFieldLabel(itemFieldName)}
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="color"
                id={`${inputId}-color`}
                value={currentValue || '#000000'}
                onChange={(e) => handleRepeaterItemChange(repeaterFieldName, itemIndex, itemFieldName, e.target.value)}
                className="p-1 h-8 w-8 border border-gray-300 rounded-md cursor-pointer"
              />
              <input
                type="text"
                id={`${inputId}-text`}
                value={currentValue || '#000000'}
                onChange={(e) => {
                  let val = e.target.value;
                  if (val.length > 0 && !val.startsWith('#')) {
                    val = '#' + val;
                  }
                  if (val !== '' && val !== '#') {
                    val = '#' + val.substring(1).replace(/[^0-9a-fA-F]/gi, '');
                  }
                  if (val.length > 7) {
                    val = val.substring(0, 7);
                  }
                  handleRepeaterItemChange(repeaterFieldName, itemIndex, itemFieldName, val);
                }}
                onBlur={(e) => {
                  const val = e.target.value;
                  const resetValue = currentValue || '#000000';
                  if (val === '' || val === '#') {
                     handleRepeaterItemChange(repeaterFieldName, itemIndex, itemFieldName, resetValue);
                  } else if (!/^#(?:[0-9a-fA-F]{3}){1,2}$/i.test(val)) {
                    handleRepeaterItemChange(repeaterFieldName, itemIndex, itemFieldName, resetValue);
                  }
                }}
                className="w-full h-8 border border-gray-300 rounded-md px-2 py-1 text-xs focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="#RRGGBB"
              />
            </div>
          </div>
        );
      case 'image': // Combined image and slug as they were identical before, ensure slug is handled if different
        return (
          <div key={keyId} className="mb-2">
            <label htmlFor={inputId} className="block text-xs font-medium text-gray-300 mb-0.5">
              {itemField.label || labels.defaultFieldLabel(itemFieldName)}
            </label>
            <input
              type="text"
              id={inputId}
              value={currentValue}
              onChange={(e) => handleRepeaterItemChange(repeaterFieldName, itemIndex, itemFieldName, e.target.value)}
              className="mt-0.5 block w-full px-3 py-2 border border-zinc-600 bg-zinc-900 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder={itemField.placeholder}
            />
            {/* Specific rendering for image preview */}
            {itemField.type === 'image' && currentValue && typeof currentValue === 'string' && currentValue.startsWith('http') && (
              <div className="relative mt-2 w-full max-h-32 h-32 border rounded border-zinc-600 overflow-hidden">
                <Image 
                  src={currentValue} 
                  alt={itemField.label || labels.defaultFieldLabel(itemFieldName)}
                  layout="fill" 
                  objectFit="contain" 
                />
              </div>
            )}
          </div>
        );
      case 'select':
         return (
          <div key={keyId} className="mb-2">
            <label htmlFor={inputId} className="block text-xs font-medium text-gray-300 mb-0.5">
              {itemField.label || labels.defaultFieldLabel(itemFieldName)}
            </label>
            <select
              id={inputId}
              value={currentValue}
              onChange={(e) => {
                let val: string | number = e.target.value;
                if (typeof itemField.defaultValue === 'number' || (itemField.options && itemField.options.length > 0 && typeof itemField.options[0].value === 'number')) {
                  const parsed = parseInt(e.target.value, 10);
                  if (!isNaN(parsed)) val = parsed;
                }
                handleRepeaterItemChange(repeaterFieldName, itemIndex, itemFieldName, val);
              }}
              className="mt-0.5 block w-full px-2 py-1 border border-zinc-500 rounded-md shadow-sm focus:outline-none focus:ring-green-600 focus:border-green-600 sm:text-sm bg-zinc-700 text-gray-100"
            >
              {itemField.options?.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        );
      default:
        return <p key={keyId} className="text-xs text-red-400">{`Unsupported field type: ${itemField.type}`}</p>;
    }
  };

  const renderField = (fieldName: string, field: FieldDefinition, groupName?: string) => {
    const currentValue = groupName
      ? selectedBlock.props[groupName]?.[fieldName] ?? field.defaultValue
      : selectedBlock.props[fieldName] ?? field.defaultValue;
    const keyId = groupName ? `${selectedBlock.id}-${groupName}-${fieldName}` : `${selectedBlock.id}-${fieldName}`;
    const inputId = keyId; // inputId can be the same as keyId for top-level fields if unique enough

    switch (field.type) {
      case 'text':
        return (
          <div key={keyId} className="mb-4">
            <label htmlFor={inputId} className="block text-sm font-medium text-gray-200 mb-1">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </label>
            <input
              type="text"
              id={inputId}
              value={currentValue}
              onChange={(e) => handleInputChange(fieldName, e.target.value, groupName)}
              className="mt-1 block w-full px-3 py-2 border border-zinc-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder={field.placeholder}
            />
            {field.description && <p className="mt-2 text-xs text-gray-200">{field.description}</p>}
          </div>
        );
      case 'number':
        return (
          <div key={keyId} className="mb-4">
            <label htmlFor={inputId} className="block text-sm font-medium text-gray-200 mb-1">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </label>
            <input
              type="number"
              id={inputId}
              value={currentValue}
              min={field.type === 'number' ? field.min : undefined}
              max={field.type === 'number' ? field.max : undefined}
              step={field.type === 'number' ? field.step : undefined}
              onChange={(e) => handleInputChange(fieldName, parseFloat(e.target.value) || 0, groupName)}
              className="mt-1 block w-full px-3 py-2 border border-zinc-600 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder={field.placeholder}
            />
            {field.description && <p className="mt-2 text-xs text-gray-200">{field.description}</p>}
          </div>
        );
      case 'color':
        return (
          <div key={keyId} className="mb-4">
            <label htmlFor={`${inputId}-text`} className="block text-sm font-medium text-gray-200 mb-1">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="color"
                id={`${inputId}-color`}
                value={currentValue || '#000000'}
                onChange={(e) => handleInputChange(fieldName, e.target.value, groupName)}
                className="p-1 h-10 w-10 border border-gray-300 rounded-md cursor-pointer"
              />
              <input
                type="text"
                id={`${inputId}-text`}
                value={currentValue || '#000000'}
                onChange={(e) => {
                  let val = e.target.value;
                  if (val.length > 0 && !val.startsWith('#')) {
                    val = '#' + val;
                  }
                  if (val !== '' && val !== '#') {
                    val = '#' + val.substring(1).replace(/[^0-9a-fA-F]/gi, '');
                  }
                  if (val.length > 7) {
                    val = val.substring(0, 7);
                  }
                  handleInputChange(fieldName, val, groupName);
                }}
                onBlur={(e) => {
                  const val = e.target.value;
                  const currentPropValue = groupName
                    ? selectedBlock.props[groupName]?.[fieldName]
                    : selectedBlock.props[fieldName];
                  const resetValue = currentPropValue ?? field.defaultValue ?? '#000000';

                  if (val === '' || val === '#') {
                     handleInputChange(fieldName, resetValue, groupName);
                  } else if (!/^#(?:[0-9a-fA-F]{3}){1,2}$/i.test(val)) {
                    handleInputChange(fieldName, resetValue, groupName);
                  }
                }}
                className="w-full h-10 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="#RRGGBB"
              />
            </div>
            {field.description && (
              <p className="mt-1 text-xs text-gray-500">{field.description}</p>
            )}
          </div>
        );
      case 'select':
        return (
          <div key={keyId} className="mb-4">
            <label htmlFor={inputId} className="block text-sm font-medium text-gray-200 mb-1">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </label>
            <select
              id={inputId}
              value={currentValue}
              onChange={(e) => {
                let value: string | number | boolean = e.target.value;
                console.log(`PropertiesPanel: Field '${fieldName}', Original select value:`, e.target.value, typeof e.target.value);
                if (typeof field.defaultValue === 'number' || (field.options && field.options.length > 0 && typeof field.options[0].value === 'number')) {
                  const parsedNumber = parseInt(e.target.value, 10);
                  if (!isNaN(parsedNumber)) {
                    value = parsedNumber;
                  }
                }
                console.log(`PropertiesPanel: Field '${fieldName}', Group '${groupName}', Parsed/Final value for store:`, value, typeof value);
                handleInputChange(fieldName, value, groupName);
              }}
              className="mt-1 block w-full px-3 py-2 border border-zinc-600 bg-zinc-900 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
            >
              {field.options?.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        );
      case 'textarea':
        return (
          <div key={keyId} className="mb-4">
            <label htmlFor={inputId} className="block text-sm font-medium text-gray-200 mb-1">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </label>
            <textarea
              id={inputId}
              value={currentValue}
              onChange={(e) => handleInputChange(fieldName, e.target.value, groupName)}
              rows={4}
              className="mt-1 block w-full px-3 py-2 border border-zinc-600 bg-zinc-900 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder={field.placeholder}
            />
            {field.description && <p className="mt-2 text-xs text-gray-200">{field.description}</p>}
          </div>
        );
      case 'richtext':
        return (
          <div key={keyId} className="mb-4">
            <label htmlFor={inputId} className="block text-sm font-medium text-gray-200 mb-1">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </label>
            <RichTextEditor key={selectedBlockId}
              content={currentValue as string}
              onChange={(newContent) => handleInputChange(fieldName, newContent, groupName)}
              className="bg-white text-zinc-900 min-h-[150px]"
            />
            {field.description && <p className="mt-2 text-xs text-gray-200">{field.description}</p>}
          </div>
        );
      case 'group':
        return (
          <div key={keyId} className="mb-4 p-3 border border-zinc-700 rounded-md bg-zinc-900">
            <h4 className="text-md font-semibold text-gray-100 mb-3 select-none">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </h4>
            {field.type === 'group' && field.fields && 
              Object.entries(field.fields).map(([subFieldName, subField]) => {
                return renderField(subFieldName, subField, fieldName); // fieldName here is the group's name (e.g. 'padding')
            })}
            {field.description && <p className="mt-2 text-xs text-gray-200">{field.description}</p>}
          </div>
        );
      case 'image': // For image URL input
        return (
          <div key={keyId} className="mb-4">
            <label htmlFor={inputId} className="block text-sm font-medium text-gray-200 mb-1">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </label>
            <input
              type="text" // Simple text input for URL
              id={inputId}
              value={currentValue}
              onChange={(e) => handleInputChange(fieldName, e.target.value, groupName)}
              className="mt-1 block w-full px-3 py-2 border border-zinc-600 bg-zinc-900 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm"
              placeholder={field.placeholder || labels.enterImageUrl}
            />
            {currentValue && typeof currentValue === 'string' && currentValue.startsWith('http') && (
              <div className="relative mt-2 w-full max-h-32 h-32 border rounded border-zinc-600 overflow-hidden">
                <Image 
                  src={currentValue} 
                  alt={field.label || labels.defaultFieldLabel(fieldName)}
                  layout="fill" 
                  objectFit="contain" 
                />
              </div>
            )}
            {field.description && <p className="mt-2 text-xs text-gray-200">{field.description}</p>}
          </div>
        );
      case 'repeater':
        const items = (selectedBlock.props[fieldName] as any[]) || field.defaultValue || []; // eslint-disable-line @typescript-eslint/no-explicit-any
        return (
          <div key={keyId} className="mb-4 p-3 border border-zinc-700 rounded-md bg-zinc-800">
            <h4 className="text-md font-semibold text-gray-100 mb-3 select-none">
              {field.label || labels.defaultFieldLabel(fieldName)}
            </h4>
            {items.map((item, index) => (
              <div key={item._tempId || `${keyId}-item-${index}`} className="mb-3 p-3 border border-zinc-600 rounded-md bg-zinc-900 relative">
                <button 
                  onClick={() => handleRemoveItem(fieldName, index)}
                  className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full text-xs w-5 h-5 flex items-center justify-center hover:bg-red-700 z-10"
                  aria-label={labels.removeItem}
                >
                  X
                </button>
                {field.type === 'repeater' && field.fields && typeof field.fields === 'object' && 
                  Object.entries(field.fields).map(([subFieldName, subFieldDef]) => (
                    renderFieldForRepeaterItem(subFieldName, subFieldDef as FieldDefinition, item, fieldName, index)
                ))}
              </div>
            ))}
            <button 
              onClick={() => handleAddItem(fieldName, field)}
              className="mt-2 px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
            >
              {labels.addItem}
            </button>
            {field.description && <p className="mt-2 text-xs text-gray-200">{field.description}</p>}
          </div>
        );
      default:
        return (
          <div key={keyId} className="mb-4">
            <p className="text-sm text-orange-400">{labels.unsupportedFieldType(field.type, fieldName)}</p>
          </div>
        );
    }
  };

  return (
    <div className="w-80 text-gray-200 bg-zinc-900 p-6 pt-0 border-l border-zinc-600 h-screen overflow-y-auto">
      <h3 className="text-xl font-semibold mb-6 sticky top-0 bg-zinc-900 pt-6 pb-4 border-b border-zinc-600 z-50">{labels.editTitle(blockConfig.name)}</h3>
      <div className="mt-4">
        {Object.entries(blockConfig.fields).map(([fieldName, fieldDef]) => 
          renderField(fieldName, fieldDef as FieldDefinition)
        )}
      </div>
    </div>
  );
};

export default PropertiesPanel;
