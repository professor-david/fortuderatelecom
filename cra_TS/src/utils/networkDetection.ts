// Network detection utility based on phone number prefixes
// This utility automatically detects the network provider based on phone number
// Prefixes follow the NCC mobile number allocation (keep in sync with the backend Purchase controllers)

export interface NetworkPrefix {
  network: string;
  prefixes: string[];
  displayName: string;
  color: string;
}

// Network prefixes mapping
export const NETWORK_PREFIXES: NetworkPrefix[] = [
  {
    network: 'MTN',
    prefixes: ['0702', '0703', '0704', '0706', '0707', '0803', '0806', '0810', '0813', '0814', '0816', '0903', '0906', '0910', '0913', '0916'],
    displayName: 'MTN',
    color: '#FFCC00'
  },
  {
    network: '9MOBILE',
    prefixes: ['0809', '0817', '0818', '0908', '0909'],
    displayName: 'ETISALAT/9mobile',
    color: '#00A651'
  },
  {
    network: 'GLO',
    prefixes: ['0705', '0805', '0807', '0811', '0815', '0905', '0915'],
    displayName: 'GLO',
    color: '#52C41A'
  },
  {
    network: 'AIRTEL',
    prefixes: ['0701', '0708', '0802', '0808', '0812', '0901', '0902', '0904', '0907', '0911', '0912'],
    displayName: 'AIRTEL',
    color: '#FF0000'
  }
];

/**
 * Detects network based on phone number
 * @param phoneNumber - The phone number to check
 * @returns NetworkPrefix object if detected, null otherwise
 */
export const detectNetwork = (phoneNumber: string): NetworkPrefix | null => {
  // Remove any non-digit characters and ensure it starts with 0
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  
  // Check if number is valid length (11 digits starting with 0)
  if (cleanNumber.length < 4 || !cleanNumber.startsWith('0')) {
    return null;
  }

  // Get the first 4 digits (prefix)
  const prefix = cleanNumber.substring(0, 4);

  // Find matching network
  for (const networkData of NETWORK_PREFIXES) {
    if (networkData.prefixes.includes(prefix)) {
      return networkData;
    }
  }

  return null;
};

/**
 * Gets network display name for detected network
 * @param phoneNumber - The phone number to check
 * @returns Display name string or null
 */
export const getNetworkDisplayName = (phoneNumber: string): string | null => {
  const detected = detectNetwork(phoneNumber);
  return detected ? detected.displayName : null;
};

/**
 * Gets network name for API calls (matches backend expectations)
 * @param phoneNumber - The phone number to check
 * @returns Network name for API or null
 */
export const getNetworkForAPI = (phoneNumber: string): string | null => {
  const detected = detectNetwork(phoneNumber);
  return detected ? detected.network : null;
};

/**
 * Validates if phone number format is correct
 * @param phoneNumber - The phone number to validate
 * @returns boolean indicating if valid
 */
export const isValidPhoneNumber = (phoneNumber: string): boolean => {
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  return cleanNumber.length === 11 && cleanNumber.startsWith('0');
};

/**
 * Formats phone number for display
 * @param phoneNumber - The phone number to format
 * @returns Formatted phone number string
 */
export const formatPhoneNumber = (phoneNumber: string): string => {
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  if (cleanNumber.length === 11) {
    return `${cleanNumber.substring(0, 4)} ${cleanNumber.substring(4, 7)} ${cleanNumber.substring(7)}`;
  }
  return phoneNumber;
};

/**
 * Gets all available network prefixes for display
 * @returns Array of all network prefixes with their details
 */
export const getAllNetworkPrefixes = (): NetworkPrefix[] => {
  return NETWORK_PREFIXES;
};

/**
 * Checks if a phone number belongs to a specific network
 * @param phoneNumber - The phone number to check
 * @param networkName - The network name to check against
 * @returns boolean indicating if number belongs to network
 */
export const isNetworkMatch = (phoneNumber: string, networkName: string): boolean => {
  const detected = detectNetwork(phoneNumber);
  return detected ? detected.network.toLowerCase() === networkName.toLowerCase() : false;
};
