'use client'; // Required for Zustand with localStorage and event handlers

import React, { useState, useEffect } from 'react';
import { useBlockEditorStore } from '@/store/useBlockEditorStore';
import { connectHistory } from '@/store/history';
import { connectDocumentStorage } from '@/store/documentStorage';
import { handleShortcut } from '@/lib/shortcuts';
import dynamic from 'next/dynamic';
import { useEditorSettingsStore } from '@/store/useEditorSettingsStore'; // Added

// Dynamically import components that use client-side features or the Zustand store directly
const BlockSelector = dynamic(() => import('@/components/editor/BlockSelector'), { ssr: false });
const EditorCanvas = dynamic(() => import('@/components/editor/EditorCanvas'), { ssr: false });
const PropertiesPanel = dynamic(() => import('@/components/editor/PropertiesPanel'), { ssr: false });
const Header = dynamic(() => import('@/components/editor/Header'), { ssr: false });

export default function EditorPage() {
  const { isPreviewMode } = useEditorSettingsStore(); // Added
  // Ensure components are only rendered on the client side
  // This is crucial because our Zustand store uses localStorage
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    const disconnect = connectDocumentStorage();
    setIsClient(true);
    const stopHistory = connectHistory();
    return () => { stopHistory(); disconnect(); };
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const [panel, setPanel] = useState('Vászon');
  useEffect(() => useBlockEditorStore.subscribe((next, prev) => {
    if (next.selectedBlockId !== prev.selectedBlockId) setPanel('Vászon');
  }), []);

  if (!isClient) {
    // You can render a loader here if needed
    return <div className="flex items-center justify-center min-h-screen">Loading Editor...</div>;
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background font-sans">
      {!isPreviewMode && (
        <nav className="flex bg-zinc-950 text-white lg:hidden" aria-label="Panelek">
          {['Blokkok', 'Vászon', 'Beállítások'].map(name =>
            <button key={name} onClick={() => setPanel(name)} aria-pressed={name === panel}
              className="flex-1 py-3 text-sm aria-pressed:bg-green-700">{name}</button>
          )}
        </nav>
      )}
      <div className="flex flex-1 min-h-0">
        {!isPreviewMode && <aside className={`${panel === 'Blokkok' ? 'block' : 'hidden'} w-full lg:block lg:w-64 shrink-0 [&>div]:h-full [&>div]:w-full`}><BlockSelector /></aside>}
        <main className={`${panel === 'Vászon' || isPreviewMode ? 'block' : 'hidden'} lg:block min-w-0 flex-1 overflow-y-auto`}>
          <Header />
          <EditorCanvas />
        </main>
        {!isPreviewMode && <aside className={`${panel === 'Beállítások' ? 'block' : 'hidden'} w-full lg:block lg:w-80 shrink-0 [&>div]:h-full [&>div]:w-full`}><PropertiesPanel /></aside>}
      </div>
    </div>
  );
}
