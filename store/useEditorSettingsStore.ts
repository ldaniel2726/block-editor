import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type EditorTheme = 'light' | 'dark' | 'system';
export type PageTheme = 'light' | 'dark' | 'system';
export type DeviceView = 'mobile' | 'tablet' | 'desktop';

export interface DeviceDimensions {
  width: string;
  height: string;
}

interface EditorSettingsState {
  isAutoSaveEnabled: boolean;
  isPreviewMode: boolean;
  editorTheme: EditorTheme;
  pageTheme: PageTheme;
  deviceView: DeviceView;
  deviceDimensions: DeviceDimensions;
  toggleAutoSave: () => void;
  setIsPreviewMode: (isPreview: boolean) => void;
  togglePreviewMode: () => void;
  setEditorTheme: (theme: EditorTheme) => void;
  toggleEditorTheme: () => void;
  setPageTheme: (theme: PageTheme) => void;
  togglePageTheme: () => void;
  setDeviceView: (view: DeviceView) => void;
}

export const useEditorSettingsStore = create<EditorSettingsState>()(
  persist(
    (set) => ({
      isAutoSaveEnabled: true,
      isPreviewMode: false,
      editorTheme: 'light',
      pageTheme: 'light',
      deviceView: 'desktop',
      deviceDimensions: { width: '100%', height: '100%' }, // Initial dimensions for desktop

      toggleAutoSave: () => set(state => ({ isAutoSaveEnabled: !state.isAutoSaveEnabled })),
      setIsPreviewMode: (isPreview) => set({ isPreviewMode: isPreview }),
      togglePreviewMode: () => set(state => ({ isPreviewMode: !state.isPreviewMode })),
      
      setEditorTheme: (theme) => set({ editorTheme: theme }),
      toggleEditorTheme: () => set(state => {
        if (state.editorTheme === 'light') return { editorTheme: 'dark' };
        if (state.editorTheme === 'dark') return { editorTheme: 'system' };
        return { editorTheme: 'light' }; // system -> light
      }),

      setPageTheme: (theme) => set({ pageTheme: theme }),
      togglePageTheme: () => set(state => {
        if (state.pageTheme === 'light') return { pageTheme: 'dark' };
        if (state.pageTheme === 'dark') return { pageTheme: 'system' };
        return { pageTheme: 'light' }; // system -> light
      }),

      setDeviceView: (view) => {
        let dimensions: DeviceDimensions;
        switch (view) {
          case 'mobile':
            dimensions = { width: '400px', height: '650px' };
            break;
          case 'tablet':
            dimensions = { width: '768px', height: '1024px' }; // Placeholder
            break;
          case 'desktop':
          default:
            dimensions = { width: '100%', height: '100%' };
            break;
        }
        set({ deviceView: view, deviceDimensions: dimensions });
      },
    }),
    {
      name: 'editor-settings-storage', // name of the item in the storage (must be unique)
    }
  )
);
