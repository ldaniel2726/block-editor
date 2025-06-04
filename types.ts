export interface PlaceholderInfo {
  targetParentId: string | null;
  insertBeforeBlockId?: string;
  placeholderHeight: number;
}

export interface DndDataType {
  blockId: string;
  parentId?: string | null;
  isParentContainer?: boolean;
  sortable?: { 
    index: number; 
    containerId: string; 
  };
  index?: number; 
  containerId?: string;
}
