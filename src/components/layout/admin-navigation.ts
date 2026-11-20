import {
  Archive,
  BadgeCheck,
  FolderTree,
  LayoutDashboard,
  Palette,
  Ruler,
  ShoppingBag,
  Tag,
  Shirt,
  CreditCard,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
}

export interface AdminNavGroup {
  label: string;
  items: readonly AdminNavItem[];
}

/**
 * Dashboard navigation. Add an item here when a new page is built.
 */
export const ADMIN_NAV_GROUPS: readonly AdminNavGroup[] = [
  {
    label: "Overview",
    items: [
      {
        label: "Dashboard",
        href: "/",
        description: "Shortcuts to every section.",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    label: "Orders",
    items: [
      {
        label: "All Orders",
        href: "/orders",
        description: "Review orders and manage fulfillment.",
        icon: ShoppingBag,
      },
    ],
  },
  {
    label: "Products",
    items: [
      {
        label: "All Products",
        href: "/products",
        description: "Create and manage your store products.",
        icon: Shirt,
      },
      {
        label: "Product Trash",
        href: "/products/trash",
        description: "View and restore deleted products.",
        icon: Archive,
      },
    ],
  },
  {
    label: "Catalog",
    items: [
      {
        label: "Categories",
        href: "/catalog/categories",
        description: "Organize products into a category tree.",
        icon: FolderTree,
      },
      {
        label: "Brands",
        href: "/catalog/brands",
        description: "Manage the brands you sell.",
        icon: BadgeCheck,
      },
      {
        label: "Colors",
        href: "/catalog/colors",
        description: "The color dictionary used by products.",
        icon: Palette,
      },
      {
        label: "Sizes",
        href: "/catalog/sizes",
        description: "Apparel and footwear sizes.",
        icon: Ruler,
      },
      {
        label: "Tags",
        href: "/catalog/tags",
        description: "Labels such as New Arrival.",
        icon: Tag,
      },
    ],
  },
  {
    label: "Sales",
    items: [
      {
        label: "Payments",
        href: "/payments",
        description: "Online payments, failures and refunds.",
        icon: CreditCard,
      },
    ],
  },
];
