export interface ListItem {
  id: string;
  title: string;
  subtitle: string;
  dateCreated: string;
}

export interface ItemFormData {
  title: string;
  subtitle: string;
}

export interface FormErrors {
  title?: string;
  subtitle?: string;
}
