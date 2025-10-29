import { useLocalStorage } from './useLocalStorage';
import { ListItem } from '../types';

const STORAGE_KEY = 'list-management-items';

const initialItems: ListItem[] = [
  {
    id: '1',
    title: 'Sample Item 1',
    subtitle: 'This is a sample subtitle for the first item',
    dateCreated: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Sample Item 2',
    subtitle: 'This is a sample subtitle for the second item',
    dateCreated: new Date(Date.now() - 86400000).toISOString(),
  },
];

export function useItems() {
  const [items, setItems] = useLocalStorage<ListItem[]>(STORAGE_KEY, initialItems);

  const addItem = (title: string, subtitle: string) => {
    const newItem: ListItem = {
      id: Date.now().toString(),
      title: title.trim(),
      subtitle: subtitle.trim(),
      dateCreated: new Date().toISOString(),
    };
    setItems([newItem, ...items]);
  };

  const updateItem = (id: string, title: string, subtitle: string) => {
    setItems(items.map(item =>
      item.id === id
        ? { ...item, title: title.trim(), subtitle: subtitle.trim() }
        : item
    ));
  };

  const deleteItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const reorderItems = (startIndex: number, endIndex: number) => {
    const result = Array.from(items);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    setItems(result);
  };

  return {
    items,
    addItem,
    updateItem,
    deleteItem,
    reorderItems,
  };
}
