'use client'; // Required for Zustand with localStorage and event handlers

import React, { useState, useEffect } from 'react';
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

  if (!isClient) {
    // You can render a loader here if needed
    return <div className="flex items-center justify-center min-h-screen">Loading Editor...</div>;
  }

  return (
    <div className="flex h-screen bg-background font-sans">
      {!isPreviewMode && <BlockSelector />} {/* Conditionally render BlockSelector */}
      <main className={`flex-1 overflow-y-auto ${isPreviewMode ? 'w-full' : ''}`}> {/* Adjust main width if sidebars are hidden */}
        <Header />
        <EditorCanvas />
      </main>
      {!isPreviewMode && <PropertiesPanel />} {/* Conditionally render PropertiesPanel */}
    </div>
  );
}
