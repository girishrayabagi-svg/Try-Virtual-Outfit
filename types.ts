
export interface ImageData {
  base64: string;
  mimeType: string;
  previewUrl: string;
}

export interface GenerationResult {
  id: string;
  imageUrl: string;
  timestamp: number;
  garmentType: string;
}

export interface Garment {
  id: string;
  name: string;
  type: string;
  imageUrl: string;
}
