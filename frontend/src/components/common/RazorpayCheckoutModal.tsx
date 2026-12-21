import React, { useMemo, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { ShieldCheck, X } from 'lucide-react-native';
import { colors } from '../../config/theme';
import { RAZORPAY_CONFIG } from '../../config/paymentConfig';
import { styles } from '../../styles/comman/RazorpayCheckoutStyles';

interface RazorpayCheckoutModalProps {
  visible: boolean;
  amountInRupees: number;
  description: string;
  prefillName?: string;
  prefillEmail?: string;
  prefillContact?: string;
  onSuccess: (paymentId: string) => void;
  onCancel: () => void;
  onError: (message: string) => void;
}

export const RazorpayCheckoutModal: React.FC<RazorpayCheckoutModalProps> = ({
  visible,
  amountInRupees,
  description,
  prefillName = '',
  prefillEmail = '',
  prefillContact = '',
  onSuccess,
  onCancel,
  onError,
}) => {
  const [loading, setLoading] = useState(true);

  const checkoutHtml = useMemo(() => {
    const amountInPaise = Math.max(100, Math.round((Number(amountInRupees) || 1) * 100));
    const optionsJson = JSON.stringify({
      key: RAZORPAY_CONFIG.keyId,
      amount: amountInPaise,
      currency: RAZORPAY_CONFIG.currency,
      name: RAZORPAY_CONFIG.merchantName,
      description,
      prefill: {
        name: prefillName,
        email: prefillEmail,
        contact: prefillContact,
      },
      theme: {
        color: RAZORPAY_CONFIG.themeColor,
      },
    });

    return `<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  </head>
  <body style="margin:0;padding:0;background:#F8FAFC;">
    <script>
      function launchCheckout() {
        try {
          var options = ${optionsJson};
          options.handler = function (response) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'SUCCESS',
              payment_id: response.razorpay_payment_id || ''
            }));
          };
          options.modal = {
            ondismiss: function () {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'CANCEL' }));
            }
          };
          var rzp = new Razorpay(options);
          rzp.on('payment.failed', function (resp) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'ERROR',
              message: (resp && resp.error && resp.error.description) || 'Payment failed.'
            }));
          });
          rzp.open();
        } catch (err) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'ERROR',
            message: err && err.message ? err.message : 'Unable to initialize Razorpay.'
          }));
        }
      }
      window.onload = launchCheckout;
    </script>
  </body>
</html>`;
  }, [amountInRupees, description, prefillName, prefillEmail, prefillContact]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload.type === 'SUCCESS' && payload.payment_id) {
        onSuccess(payload.payment_id);
      } else if (payload.type === 'CANCEL') {
        onCancel();
      } else if (payload.type === 'ERROR') {
        onError(payload.message || 'Payment failed.');
      }
    } catch {
      onError('Unexpected payment gateway response.');
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ShieldCheck size={20} color={colors.primary} />
            <View>
              <Text style={styles.headerTitle}>Razorpay Secure Checkout</Text>
              <Text style={styles.headerSub}>Test Mode • ₹{amountInRupees}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.closeBtn} onPress={onCancel} activeOpacity={0.7}>
            <X size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.webViewContainer}>
          <WebView
            source={{ html: checkoutHtml, baseUrl: 'https://checkout.razorpay.com' }}
            style={styles.webView}
            javaScriptEnabled
            domStorageEnabled
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onMessage={handleMessage}
          />
          {loading && (
            <View style={styles.loaderOverlay}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loaderText}>Opening Razorpay Checkout...</Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
};