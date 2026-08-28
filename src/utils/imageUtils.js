// 1. Import your array of images at the top of the file
// Note: Adjust the '../public/img.js' path depending on where this utils file is saved!
import { allImages } from '../../public/img.js'; 

export const getImageUrl = (dbUrl) => {
  if (!dbUrl) return ''; 
  if (!dbUrl.startsWith('http')) return dbUrl;

  try {
    const versionMatch = dbUrl.match(/\/v\d+\/(.+)$/);

    if (versionMatch && versionMatch[1]) {
      const pathAfterVersion = versionMatch[1];
      const localFilename = pathAfterVersion.replace(/\//g, '_');

      // 2. THE CHECK: Does this filename exist in our generated array?
      if (allImages.includes(localFilename)) {
        return `/images/${localFilename}`; // Yes! Use local backup.
      } else {
        return dbUrl; // No! It's a new image, return original database link.
      }
    }

    // Fallback logic for weird URLs
    const simpleFilename = dbUrl.split('/').pop();
    
    // Do the same check here
    if (allImages.includes(simpleFilename)) {
      return `/images/${simpleFilename}`;
    } else {
      return dbUrl;
    }

  } catch (error) {
    console.error("Error converting URL:", dbUrl, error);
    return dbUrl;
  }
};
