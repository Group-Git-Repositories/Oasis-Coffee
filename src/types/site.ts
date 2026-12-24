export interface ProductItem {
  id: number;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  sortOrder: number;
  categoryId: number;
}

export interface CategoryWithProducts {
  id: number;
  name: string;
  description: string | null;
  sortOrder: number;
  products: ProductItem[];
}

export interface GalleryItem {
  id: number;
  title: string | null;
  caption: string | null;
  imageUrl: string;
  sortOrder: number;
}

export interface HomepageData {
  heroHeadline: string;
  heroSubtext: string;
  heroImageUrl: string;
  aboutTitle: string;
  aboutText: string;
  aboutImageUrl: string;
}

export interface WebsiteSettingsData {
  shopName: string;
  address: string;
  googleMapsUrl: string | null;
  openingHours: string | null;
  phone: string | null;
  instagramUrl: string | null;
  telegramUrl: string | null;
  tiktokUrl: string | null;
  logoUrl: string;
  defaultTheme: string;
}

export interface PublicSiteData {
  homepage: HomepageData;
  settings: WebsiteSettingsData;
  categories: CategoryWithProducts[];
  gallery: GalleryItem[];
}
