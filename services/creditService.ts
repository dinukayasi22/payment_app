import AsyncStorage from '@react-native-async-storage/async-storage';

const CREDIT_KEY = '@user_credits';
const INITIAL_CREDITS = 30000; // 30000 LKR

export const getCredits = async (): Promise<number> => {
  try {
    const credits = await AsyncStorage.getItem(CREDIT_KEY);
    if (credits === null) {
      // First time user, set initial credits
      await AsyncStorage.setItem(CREDIT_KEY, INITIAL_CREDITS.toString());
      return INITIAL_CREDITS;
    }
    return parseFloat(credits);
  } catch (error) {
    console.error('Error getting credits:', error);
    return INITIAL_CREDITS;
  }
};

export const deductCredits = async (amount: number): Promise<boolean> => {
  try {
    const currentCredits = await getCredits();
    if (currentCredits < amount) {
      return false; // Insufficient credits
    }
    const newCredits = currentCredits - amount;
    await AsyncStorage.setItem(CREDIT_KEY, newCredits.toString());
    return true;
  } catch (error) {
    console.error('Error deducting credits:', error);
    return false;
  }
};

export const resetCredits = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(CREDIT_KEY, INITIAL_CREDITS.toString());
  } catch (error) {
    console.error('Error resetting credits:', error);
  }
};

