import React from 'react';
import { ArrowUpDown } from 'lucide-react';

export type SortOption = 'newest' | 'oldest' | 'title-asc' | 'title-desc';

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

export const SortDropdown: React.FC<SortDropdownProps> = ({ value, onChange }) => {
  return (
    <div className="relative inline-block">
      <label htmlFor="sort-select" className="sr-only">Sort items</label>
      <div className="flex items-center gap-2 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-all duration-200">
        <ArrowUpDown size={16} className="text-gray-500 dark:text-gray-400" />
        <select
          id="sort-select"
          value={value}
          onChange={(e) => onChange(e.target.value as SortOption)}
          className="bg-transparent dark:bg-gray-700 focus:outline-none cursor-pointer text-sm font-medium"
          aria-label="Sort options"
        >
          <option value="newest">Manual Order</option>
          <option value="oldest">Oldest First</option>
          <option value="title-asc">Title (A-Z)</option>
          <option value="title-desc">Title (Z-A)</option>
        </select>
      </div>
    </div>
  );
};
