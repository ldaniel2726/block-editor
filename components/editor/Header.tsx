"use client"

import React from 'react';
import Documents from './Documents';
import { undo, redo, useHistory } from '@/store/history';
import { Undo2, Redo2, Save, Eye, Smartphone, Tablet, Monitor } from 'lucide-react';
import { Switch } from "@/components/ui/switch"; // Added for shadcn/ui Switch
import { Button } from "@/components/ui/button"; // Added for shadcn/ui Button (for Save button)
import { useEditorSettingsStore } from '../../store/useEditorSettingsStore';
import { saveDocument, useSaveStatus } from '@/store/documentStorage';
import { hu } from '@/locales/hu';
import Backup from './Backup';
import ExportPage from './ExportPage';

const Header: React.FC = () => {
  const {
    isAutoSaveEnabled,
    isPreviewMode,
    editorTheme, // Kept for header background, can be removed if header theme is static
    // pageTheme, // Removed
    deviceView,
    toggleAutoSave,
    togglePreviewMode,
    // toggleEditorTheme, // Removed
    // togglePageTheme, // Removed
    setDeviceView,
  } = useEditorSettingsStore();

  const isDarkTheme = editorTheme === 'dark';

  const headerThemeClasses = isDarkTheme
    ? 'bg-zinc-900 text-gray-100' // Dark slate background, light text
    : 'bg-gray-100 text-gray-900'; // Light gray background, dark text

  const buttonHoverClasses = isDarkTheme ? 'hover:bg-zinc-700' : 'hover:bg-gray-200';
  const iconColorClasses = isDarkTheme ? 'text-gray-300' : 'text-gray-700';
  const textColorClasses = isDarkTheme ? 'text-gray-200' : 'text-gray-800';

  const activeDeviceViewClasses = 'bg-green-600 text-white hover:bg-green-800'; // Neon green for active

  const { canUndo, canRedo } = useHistory();
  const status = useSaveStatus();

  return (
    <header className={`p-2 flex flex-wrap gap-1 items-center justify-between shadow-md sticky top-0 z-50 ${headerThemeClasses}`}>
      <div className="flex flex-wrap items-center gap-1">
        {/* Auto-save Toggle */}
        <div className="flex items-center space-x-2 p-2">
          <Switch
            id="autosave-switch"
            checked={isAutoSaveEnabled}
            onCheckedChange={toggleAutoSave}
            aria-label={isAutoSaveEnabled ? 'Disable Auto-save' : 'Enable Auto-save'}
          />
          <label htmlFor="autosave-switch" className={`text-sm ${textColorClasses}`}>{hu.headerAutoSave}</label>
        </div>

        {/* Save Button (conditional) */}
        {(!isAutoSaveEnabled || status === 'error') && (
          <Button
            onClick={saveDocument}
            disabled={status === 'unreadable'}
            title={hu.headerSave}
            variant="default" // Use default solid button style from shadcn/ui
            size="default"
            className="bg-green-600 text-white hover:bg-green-800"
          >
            <Save size={18} className="mr-1" />
            {hu.headerSave}
          </Button>
        )}
        <span role="status" className={`text-xs ${status === 'error' ? 'text-red-600' : textColorClasses}`}>
          {hu.saveStatus[status]}
        </span>
        {isPreviewMode ? <ExportPage /> : <Backup />}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {!isPreviewMode && <>
          <button title="Visszavonás" className="p-2 disabled:opacity-30" disabled={!canUndo} onClick={undo}><Undo2 size={18} /></button>
          <button title="Újra" className="p-2 disabled:opacity-30" disabled={!canRedo} onClick={redo}><Redo2 size={18} /></button>
        </>}
        {/* Device View Toggles */}
        <button
          onClick={() => setDeviceView('mobile')}
          title="Mobile View"
          className={`p-2 rounded ${deviceView === 'mobile' ? activeDeviceViewClasses : buttonHoverClasses}`}
        >
          <Smartphone size={20} className={deviceView === 'mobile' ? 'text-white' : iconColorClasses} />
        </button>
        <button
          onClick={() => setDeviceView('tablet')}
          title="Tablet View"
          className={`p-2 rounded ${deviceView === 'tablet' ? activeDeviceViewClasses : buttonHoverClasses}`}
        >
          <Tablet size={20} className={deviceView === 'tablet' ? 'text-white' : iconColorClasses} />
        </button>
        <button
          onClick={() => setDeviceView('desktop')}
          title="Desktop View"
          className={`p-2 rounded ${deviceView === 'desktop' ? activeDeviceViewClasses : buttonHoverClasses}`}
        >
          <Monitor size={20} className={deviceView === 'desktop' ? 'text-white' : iconColorClasses} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {!isPreviewMode && <Documents />}
        <button
          onClick={togglePreviewMode}
          title={isPreviewMode ? 'Switch to Editing Mode' : 'Switch to Preview Mode'}
          className={`p-2 rounded flex items-center ${buttonHoverClasses}`}
        >
          <Eye size={20} className={iconColorClasses} />
          <span className={`ml-1 text-sm ${textColorClasses}`}>{isPreviewMode ? hu.headerPreviewModeEditing : hu.headerPreviewModePreview}</span>
        </button>

        {/* Theme toggles removed as per request */}
      </div>
    </header>
  );
};

export default Header;
