import { Alert, Platform } from 'react-native';

/**
 * Cross-platform alert helper.
 * On web, Alert.alert from react-native-web is a no-op; this falls back to window.confirm / window.alert.
 */
export function showAlert(title, message = '', buttons) {
  if (Platform.OS === 'web') {
    const text = [title, message].filter(Boolean).join('\n\n');
    if (Array.isArray(buttons) && buttons.length > 1) {
      const confirmBtn =
        buttons.find((b) => b.style === 'destructive') ||
        buttons.find((b) => b.style !== 'cancel') ||
        buttons[buttons.length - 1];
      const cancelBtn = buttons.find((b) => b.style === 'cancel');
      if (typeof window !== 'undefined' && typeof window.confirm === 'function') {
        const confirmed = window.confirm(text);
        if (confirmed) {
          confirmBtn?.onPress?.();
        } else {
          cancelBtn?.onPress?.();
        }
        return;
      }
    }
    if (typeof window !== 'undefined' && typeof window.alert === 'function') {
      window.alert(text);
    }
    if (Array.isArray(buttons) && buttons.length === 1) {
      buttons[0]?.onPress?.();
    }
    return;
  }

  Alert.alert(title, message, buttons);
}
