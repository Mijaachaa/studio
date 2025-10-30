import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';

type WelcomeData = {
  title: string;
  slogan: string;
  footerText: string;
  illustration: {
    imageUrl: string;
    description: string;
    imageHint: string;
  };
};

// Mock function to simulate fetching data from Firestore and Firebase Storage
export async function getWelcomeData(): Promise<WelcomeData> {
  // In a real app, you would fetch this from Firestore
  const content = {
    title: 'MN Optimization',
    slogan: 'Nutriendo al futuro',
    footerText: '© 2024 MN Optimization. Un producto para el futuro de la nutrición.',
  };

  // In a real app, you might get an image ID from Firestore and then get the URL from Firebase Storage
  const illustrationData = PlaceHolderImages.find(img => img.id === 'welcome-illustration');

  if (!illustrationData) {
    // Fallback in case the image is not found
    return {
      ...content,
      illustration: {
        imageUrl: 'https://picsum.photos/seed/mn-opt-fallback/1200/800',
        description: 'A fallback placeholder image.',
        imageHint: 'abstract placeholder',
      },
    };
  }

  return {
    ...content,
    illustration: {
      imageUrl: illustrationData.imageUrl,
      description: illustrationData.description,
      imageHint: illustrationData.imageHint,
    },
  };
}
