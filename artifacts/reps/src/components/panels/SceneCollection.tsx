import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Eye, EyeOff, Box, Camera, Lightbulb, Circle, Component, SquareStack, Disc, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SceneObject } from '@workspace/api-client-react';

interface OutlinerNodeProps {
  node: SceneObject;
  level: number;
  onToggleVisibility: (id: string, visible: boolean) => void;
}

export function OutlinerNode({ node, level, onToggleVisibility }: OutlinerNodeProps) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;
  
  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'camera': return <Camera size={12} className="text-muted-foreground mr-1" />;
      case 'light': return <Lightbulb size={12} className="text-yellow-500/80 mr-1" />;
      case 'mesh': return <Box size={12} className="text-blue-400/80 mr-1" />;
      case 'curve': return <Circle size={12} className="text-orange-400/80 mr-1" />;
      case 'empty': return <Component size={12} className="text-muted-foreground mr-1" />;
      case 'collection': return <SquareStack size={12} className="text-foreground mr-1" />;
      case 'blueprint': return <ImageIcon size={12} className="text-purple-400/80 mr-1" />;
      default: return <Disc size={12} className="text-muted-foreground mr-1" />;
    }
  };

  return (
    <div>
      <div 
        className={cn(
          "flex items-center px-1 py-[2px] hover:bg-[#3a3a3a] cursor-pointer group text-[12px]",
          !node.visible && "text-muted-foreground italic line-through"
        )}
        style={{ paddingLeft: `${level * 12 + 4}px` }}
      >
        <div 
          className="w-4 h-4 flex items-center justify-center mr-1"
          onClick={() => setExpanded(!expanded)}
        >
          {hasChildren && (
            expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />
          )}
        </div>
        
        {getIcon(node.type)}
        
        <span className="flex-1 truncate select-none">{node.name}</span>
        
        <div 
          className="px-1 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisibility(node.id, !node.visible);
          }}
        >
          {node.visible ? <Eye size={12} /> : <EyeOff size={12} />}
        </div>
      </div>
      
      {expanded && hasChildren && (
        <div>
          {node.children!.map((child) => (
            <OutlinerNode 
              key={child.id} 
              node={child} 
              level={level + 1} 
              onToggleVisibility={onToggleVisibility} 
            />
          ))}
        </div>
      )}
    </div>
  );
}
