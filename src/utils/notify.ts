import { Alert, Platform } from 'react-native';

/** Alert.alert không hoạt động trên web, nên dùng window.alert ở đó. */
export function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n${message}`);
  } else {
    Alert.alert(title, message);
  }
}
