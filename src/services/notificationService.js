import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const registerForPushNotifications = async (userId) => {
  try {
    if (!Device.isDevice) {
      console.log('Not a real device');
      return;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Permission denied');
      return;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: 'fc5d9b26-3d34-45dc-b496-1a91e250c4bb',
    });

    const token = tokenData.data;
    console.log('Push token:', token);

    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { expoPushToken: token });

    return token;
  } catch (error) {
    console.log('Notification error:', error.message);
  }
};

export const sendPushNotification = async (expoPushToken, title, body) => {
  try {
    const message = {
      to: expoPushToken,
      sound: 'default',
      title,
      body,
    };

    await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });
  } catch (error) {
    console.log('Send notification error:', error.message);
  }
};