import * as FileSystem from 'expo-file-system';
import { Image } from 'react-native';

export const getContainImageDimensions = async (
  imagePath: string,
  maxWidth: number,
  maxHeight: number
): Promise<{ width: number; height: number }> => {
  if (!imagePath) return { width: 0, height: 0 };

  const base64Data = await FileSystem.readAsStringAsync(imagePath, {
    encoding: 'base64',
  });

  return new Promise((resolve, reject) => {
    // Ensure the string is prefixed with data:image/*;base64, if not already
    const base64Uri = base64Data.startsWith('data:image') ? base64Data : `data:image/png;base64,${base64Data}`;

    Image.getSize(
      base64Uri,
      (origW, origH) => {
        // 1) Determine the original aspect ratio
        const aspectRatio = origW / origH;

        // 2) Start by filling width
        let width = maxWidth;
        let height = width / aspectRatio;

        // 3) If that height is too big, restrict by maxHeight instead
        if (height > maxHeight) {
          height = maxHeight;
          width = height * aspectRatio;
        }

        resolve({ width, height });
      },
      (error) => reject(error)
    );
  });
};
