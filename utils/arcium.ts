// Mock Arcium Client functions
// In a real app, this would use @arcium-hq/client

export const encryptOrder = async (order: any): Promise<Uint8Array> => {
    // Simulate encryption delay
    await new Promise(resolve => setTimeout(resolve, 500));
    const jsonString = JSON.stringify(order);
    const encoder = new TextEncoder();
    return encoder.encode(jsonString); // "Encrypted" as bytes
};

export const decryptOrder = async (encryptedData: Uint8Array): Promise<any> => {
    // Simulate decryption delay
    await new Promise(resolve => setTimeout(resolve, 500));
    const decoder = new TextDecoder();
    const jsonString = decoder.decode(encryptedData);
    return JSON.parse(jsonString);
};
