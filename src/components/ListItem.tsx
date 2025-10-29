import React from 'react';
import { Edit2, Trash2, Calendar, GripVertical } from 'lucide-react';
import { ListItem as ListItemType } from '../types';
import { Button } from './Button';

interface ListItemProps {
  item: ListItemType;
  index: number;
  onEdit: (item: ListItemType) => void;
  onDelete: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragEnter: (index: number) => void;
  onDragEnd: () => void;
  isDragging: boolean;
  isDraggedOver: boolean;
  dragDisabled?: boolean;
}

export const ListItem: React.FC<ListItemProps> = ({ 
  item, 
  index,
  onEdit, 
  onDelete,
  onDragStart,
  onDragEnter,
  onDragEnd,
  isDragging,
  isDraggedOver,
  dragDisabled = false,
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  return (
    <div 
      draggable={!dragDisabled}
      onDragStart={() => !dragDisabled && onDragStart(index)}
      onDragEnter={() => !dragDisabled && onDragEnter(index)}
      onDragEnd={!dragDisabled ? onDragEnd : undefined}
      onDragOver={(e) => !dragDisabled && e.preventDefault()}
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-all duration-200 animate-slide-up ${
        dragDisabled ? '' : 'cursor-move'
      } ${
        isDragging ? 'opacity-50 scale-95' : ''
      } ${isDraggedOver ? 'border-blue-500 dark:border-blue-400 border-2' : ''}`}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Drag Handle */}
        {!dragDisabled && (
          <div className="flex items-center text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400 transition-colors cursor-grab active:cursor-grabbing pt-1">
            <GripVertical size={20} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          {/* Date */}
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-2">
            <Calendar size={14} />
            <span>{formatDate(item.dateCreated)}</span>
          </div>
          
          {/* Title */}
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 truncate">
            {item.title}
          </h3>
          
          {/* Subtitle */}
          <p className="text-gray-600 dark:text-gray-300 line-clamp-2">
            {item.subtitle}
          </p>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(item)}
            className="!p-2"
            aria-label="Edit item"
          >
            <Edit2 size={18} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(item.id)}
            className="!p-2 !text-red-600 dark:!text-red-400 hover:!bg-red-50 dark:hover:!bg-red-900/20"
            aria-label="Delete item"
          >
            <Trash2 size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
};
