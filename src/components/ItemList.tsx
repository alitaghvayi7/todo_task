import React, { useState, useMemo } from 'react';
import { Plus, AlertCircle, Copy, Check } from 'lucide-react';
import { ListItem as ListItemType, ItemFormData, FormErrors } from '../types';
import { Button } from './Button';
import { Input } from './Input';
import { Modal } from './Modal';
import { ListItem } from './ListItem';
import { SearchBar } from './SearchBar';
import { SortDropdown, SortOption } from './SortDropdown';
import { useItems } from '../hooks/useItems';

export const ItemList: React.FC = () => {
  const { items, addItem, updateItem, deleteItem, reorderItems } = useItems();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ListItemType | null>(null);
  const [formData, setFormData] = useState<ItemFormData>({ title: '', subtitle: '' });
  const [errors, setErrors] = useState<FormErrors>({});
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('newest');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);

  // This is sample validation, you can use zod or yup for validation
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (!formData.subtitle.trim()) {
      newErrors.subtitle = 'Subtitle is required';
    } else if (formData.subtitle.trim().length < 3) {
      newErrors.subtitle = 'Subtitle must be at least 3 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenModal = (item?: ListItemType) => {
    if (item) {
      setEditingItem(item);
      setFormData({ title: item.title, subtitle: item.subtitle });
    } else {
      setEditingItem(null);
      setFormData({ title: '', subtitle: '' });
    }
    setErrors({});
    setIsModalOpen(true);
  };

  const hasFormChanged = (): boolean => {
    if (!editingItem) return true; // For new items, always allow submission
    return (
      formData.title.trim() !== editingItem.title ||
      formData.subtitle.trim() !== editingItem.subtitle
    );
  };

  const isFormValid = (): boolean => {
    // Check if form data is valid without setting errors
    const titleValid = formData.title.trim().length >= 3;
    const subtitleValid = formData.subtitle.trim().length >= 3;
    return titleValid && subtitleValid;
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({ title: '', subtitle: '' });
    setErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (editingItem) {
      // Update existing item
      updateItem(editingItem.id, formData.title, formData.subtitle);
    } else {
      // Create new item
      addItem(formData.title, formData.subtitle);
    }

    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = () => {
    if (deleteConfirmId) {
      deleteItem(deleteConfirmId);
      setDeleteConfirmId(null);
      setDeleteConfirmText('');
    }
  };

  const cancelDelete = () => {
    setDeleteConfirmId(null);
    setDeleteConfirmText('');
    setIsCopied(false);
  };

  const copyItemTitle = async () => {
    const itemToDelete = getItemToDelete();
    if (itemToDelete) {
      try {
        await navigator.clipboard.writeText(itemToDelete.title);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy text:', err);
      }
    }
  };

  const getItemToDelete = () => {
    return items.find(item => item.id === deleteConfirmId);
  };

  const isDeleteConfirmValid = () => {
    const itemToDelete = getItemToDelete();
    return itemToDelete && deleteConfirmText.trim() === itemToDelete.title;
  };

  const handleInputChange = (field: keyof ItemFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnter = (index: number) => {
    if (draggedIndex === null) return;
    if (index !== draggedIndex) {
      setDraggedOverIndex(index);
    }
  };

  const handleDragEnd = () => {
    if (draggedIndex !== null && draggedOverIndex !== null && draggedIndex !== draggedOverIndex) {
      reorderItems(draggedIndex, draggedOverIndex);
    }
    setDraggedIndex(null);
    setDraggedOverIndex(null);
  };

  // Filter and sort items with useMemo for performance
  const filteredAndSortedItems = useMemo(() => {
    let result = [...items];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item =>
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query)
      );
    }

    // Sort items - but NOT for 'newest' which is the default manual order
    if (sortOption !== 'newest') {
      result.sort((a, b) => {
        switch (sortOption) {
          case 'oldest':
            return new Date(a.dateCreated).getTime() - new Date(b.dateCreated).getTime();
          case 'title-asc':
            return a.title.localeCompare(b.title);
          case 'title-desc':
            return b.title.localeCompare(a.title);
          default:
            return 0;
        }
      });
    }
    // For 'newest', keep the manual order (as stored in the array)

    return result;
  }, [items, searchQuery, sortOption]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Items</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {filteredAndSortedItems.length} of {items.length} {items.length === 1 ? 'item' : 'items'}
              {searchQuery && ' (filtered)'}
            </p>
          </div>
          <Button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2"
          >
            <Plus size={20} />
            Create Item
          </Button>
        </div>

        {/* Search and Sort */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by title or subtitle..."
            />
          </div>
          <SortDropdown
            value={sortOption}
            onChange={setSortOption}
          />
        </div>
      </div>

      {/* List */}
      {filteredAndSortedItems.length === 0 && searchQuery ? (
        <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700">
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <AlertCircle size={32} className="text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No items found</h3>
            <p className="text-gray-600 dark:text-gray-400">Try adjusting your search query</p>
            <Button onClick={() => setSearchQuery('')} variant="secondary" className="mt-2">
              Clear Search
            </Button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700">
          <div className="flex flex-col items-center gap-3">
            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <AlertCircle size={32} className="text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">No items yet</h3>
            <p className="text-gray-600 dark:text-gray-400">Get started by creating your first item</p>
            <Button onClick={() => handleOpenModal()} className="mt-2">
              <Plus size={20} className="inline mr-2" />
              Create Item
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {searchQuery || sortOption !== 'newest' ? (
            // When filtered/sorted, show message and disable drag
            <>
              {searchQuery || sortOption !== 'newest' ? (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    💡 Drag & drop is disabled while search or sort is active. Clear filters to reorder items.
                  </p>
                </div>
              ) : null}
              {filteredAndSortedItems.map((item, index) => (
                <ListItem
                  key={item.id}
                  item={item}
                  index={index}
                  onEdit={handleOpenModal}
                  onDelete={handleDelete}
                  onDragStart={() => {}}
                  onDragEnter={() => {}}
                  onDragEnd={() => {}}
                  isDragging={false}
                  isDraggedOver={false}
                  dragDisabled={true}
                />
              ))}
            </>
          ) : (
            // Normal mode with drag enabled
            filteredAndSortedItems.map((item, index) => (
              <ListItem
                key={item.id}
                item={item}
                index={index}
                onEdit={handleOpenModal}
                onDelete={handleDelete}
                onDragStart={handleDragStart}
                onDragEnter={handleDragEnter}
                onDragEnd={handleDragEnd}
                isDragging={draggedIndex === index}
                isDraggedOver={draggedOverIndex === index}
              />
            ))
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingItem ? 'Edit Item' : 'Create New Item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            error={errors.title}
            helperText="A short, descriptive name for your item (minimum 3 characters)"
            placeholder="e.g., Project Meeting Notes"
            autoFocus
          />

          <Input
            label="Subtitle"
            value={formData.subtitle}
            onChange={(e) => handleInputChange('subtitle', e.target.value)}
            error={errors.subtitle}
            helperText="Additional details or description (minimum 3 characters)"
            placeholder="e.g., Discussion about Q4 goals and deliverables"
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              onClick={handleCloseModal}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={!hasFormChanged() || !isFormValid()}
            >
              {editingItem ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirmId !== null}
        onClose={cancelDelete}
        title="Delete Item"
      >
        <div className="space-y-4">
          <p className="text-gray-600 dark:text-gray-300">
            This action cannot be undone. To confirm, please type the item title below:
          </p>
          
          {getItemToDelete() && (
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg flex items-center justify-between gap-3">
              <p className="font-semibold text-gray-900 dark:text-white break-words flex-1">
                {getItemToDelete()!.title}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={copyItemTitle}
                className="!p-2 flex-shrink-0"
                aria-label="Copy item title"
              >
                {isCopied ? (
                  <Check size={18} className="text-green-600 dark:text-green-400" />
                ) : (
                  <Copy size={18} />
                )}
              </Button>
            </div>
          )}

          <Input
            label="Type item title to confirm"
            value={deleteConfirmText}
            onChange={(e) => setDeleteConfirmText(e.target.value)}
            placeholder="Enter item title"
            autoFocus
          />

          <div className="flex gap-3">
            <Button
              variant="secondary"
              onClick={cancelDelete}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={confirmDelete}
              className="flex-1"
              disabled={!isDeleteConfirmValid()}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
