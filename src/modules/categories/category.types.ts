export type CategoryRecord = {
  id: string;
  userId: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

export type CategoryDto = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};
