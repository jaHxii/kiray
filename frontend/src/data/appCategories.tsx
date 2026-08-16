import React from 'react';
import { Home, Car, Smartphone, PenTool as Tool, ShoppingBag, MoreHorizontal } from 'lucide-react';

export type AppCategory = {
  id: string;
  label: string;
  icon?: React.ReactNode;
};

export const appCategories: AppCategory[] = [
  {
    id: 'houses',
    label: 'Houses & Rooms',
    icon: <Home className="h-5 w-5" />,
  },
  {
    id: 'vehicles',
    label: 'Cars & Bikes',
    icon: <Car className="h-5 w-5" />,
  },
  {
    id: 'electronics',
    label: 'Electronics',
    icon: <Smartphone className="h-5 w-5" />,
  },
  {
    id: 'tools',
    label: 'Machinery & Tools',
    icon: <Tool className="h-5 w-5" />,
  },
  {
    id: 'fashion',
    label: 'Clothes & Fashion',
    icon: <ShoppingBag className="h-5 w-5" />,
  },
  {
    id: 'others',
    label: 'Others',
    icon: <MoreHorizontal className="h-5 w-5" />,
  },
];
