import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  Clock,
  Zap,
  ShoppingBag,
  Check,
  CreditCard,
  Banknote,
  Calendar,
} from 'lucide-react-native';
import { colors } from '../../config/theme';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import {
  createOrderInFirestore,
  listenCanteens,
  isTimeInPeakHours,
  PEAK_HOUR_RELEASE_LEAD_MINUTES,
  NORMAL_RELEASE_LEAD_MINUTES,
} from '../../services/firestoreService';
import { getISTDateString } from '../../services/tokenService';
import { RazorpayCheckoutModal } from '../../components/common/RazorpayCheckoutModal';
import { styles } from '../../styles/student/CartStyles';
import type { Canteen, PaymentMethod } from '../../models/types';

interface CartScreenProps {
  navigation: any;
}

interface PendingCheckoutPayload {
  canteen: Canteen;
  effectivePickupTime: string;
  scheduledReleaseAt: string | null;
  effectivePaymentMethod: PaymentMethod;
}

const PREORDER_SLOTS = [
  '10:30 AM (Morning Recess)',
  '12:45 PM (Lunch Break)',
  '02:15 PM (Afternoon Break)',
  '04:30 PM (Evening Tea)',
];

function parseSlotDateForToday(timeStr: string): Date | null {
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

  const target = new Date();
  target.setHours(hours, minutes, 0, 0);
  return target;
}

function formatTime12Hour(date: Date): string {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

export const CartScreen: React.FC<CartScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const {
    items,
    activeCanteenId,
    activeCanteenName,
    subtotal,
    total,
    orderType,
    setOrderType,
    pickupTime,
    setPickupTime,
    paymentMethod,
    setPaymentMethod,
    policyAccepted,
    addToCart,
    removeFromCart,
    clearCart,
  } = useCart();

  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [customDate, setCustomDate] = useState<Date>(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 45, 0, 0);
    return d;
  });
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  // Razorpay Checkout Modal state
  const [showRazorpay, setShowRazorpay] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState<PendingCheckoutPayload | null>(null);

  const todayIST = getISTDateString();

  useEffect(() => {
    const unsub = listenCanteens((list) => setCanteens(list));
    return unsub;
  }, []);

  const activeCanteen = canteens.find((c) => c.canteen_id === activeCanteenId) || canteens[0];
  const isRushModeOnlineOnly = !!activeCanteen?.rush_mode_online_only;
  const isCashDisabled = orderType === 'preorder' || isRushModeOnlineOnly;

  // Automatically switch to Online Payment for Preorders & Rush Mode
  useEffect(() => {
    if (isCashDisabled && paymentMethod === 'cash') {
      setPaymentMethod('online_demo');
    }
  }, [isCashDisabled, paymentMethod, setPaymentMethod]);

  const showPreorderSchedulePopup = (selectedDate: Date, label: string) => {
    const isPeak = isTimeInPeakHours(selectedDate, activeCanteen?.peak_hours);
    const leadLabel = isPeak ? '35–45 mins (Peak Hours)' : '20–25 mins';
    Alert.alert(
      'Scheduled Preorder Notice',
      `Selected Pickup: ${label} (Today, ${todayIST}).\n\nYour order will be sent to the kitchen ${leadLabel} before your pickup time.\n\nIf prepared early, your pickup timer will only activate past ${label} with no early late fee.`,
      [{ text: 'Got It' }]
    );
  };

  const handleSelectSlot = (slot: string) => {
    setUseCustomTime(false);
    setPickupTime(slot);
    const parsed = parseSlotDateForToday(slot);
    if (parsed) {
      showPreorderSchedulePopup(parsed, slot);
    }
  };

  const handleTimePickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (event.type === 'set' && selected) {
      const lockedToday = new Date();
      lockedToday.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
      setCustomDate(lockedToday);
      setUseCustomTime(true);
      showPreorderSchedulePopup(lockedToday, formatTime12Hour(lockedToday));
    }
  };

  const handleClearCart = () => {
    clearCart();
    showToast('Your cart has been cleared.', 'info', 'Cart Cleared');
  };

  const finalizeOrder = async (payload: PendingCheckoutPayload, paymentId?: string) => {
    if (!user) return;
    setLoading(true);
    try {
      const orderItems = items.map((i) => ({
        menu_item_id: i.item.menu_item_id,
        item_name: i.item.item_name,
        price: i.item.price,
        quantity: i.quantity,
        subtotal: i.item.price * i.quantity,
        is_veg: i.item.is_veg,
        placeholder_key: i.item.placeholder_key,
      }));

      const created = await createOrderInFirestore({
        user,
        canteen: payload.canteen,
        items: orderItems,
        subtotal,
        total,
        order_type: orderType,
        pickup_time: payload.effectivePickupTime,
        scheduled_release_at: payload.scheduledReleaseAt,
        payment_method: payload.effectivePaymentMethod,
        policy_version: '1.0.0',
        policy_accepted: orderType === 'preorder',
      });

      clearCart();
      showToast(
        paymentId
          ? `Payment successful (${paymentId}). Order #${created.token_display} placed.`
          : `Order #${created.token_display} placed at ${payload.canteen.name}.`,
        'success',
        orderType === 'preorder' ? 'Preorder Scheduled' : 'Order Placed'
      );
      navigation.navigate('OrderTracking', { order: created });
    } catch (e: any) {
      showToast(e?.message || 'Could not place order. Please try again.', 'error', 'Checkout Failed');
    } finally {
      setLoading(false);
      setPendingCheckout(null);
    }
  };

  const handleProceed = async () => {
    if (items.length === 0 || !activeCanteen) return;
    if (!user) {
      showToast('Please sign in to place an order.', 'error', 'Authentication Required');
      return;
    }
    if (!activeCanteen.is_open) {
      showToast(`${activeCanteen.name} is currently closed.`, 'error', 'Canteen Closed');
      return;
    }
    if (orderType === 'preorder' && !policyAccepted) {
      navigation.navigate('PreorderPolicy');
      return;
    }

    let effectivePickupTime = 'Immediate';
    let scheduledReleaseAt: string | null = null;

    if (orderType === 'preorder') {
      const targetDate = useCustomTime ? customDate : parseSlotDateForToday(pickupTime);
      if (!targetDate) {
        showToast('Please select a valid pickup time.', 'error', 'Invalid Time');
        return;
      }

      const lockedTarget = new Date();
      lockedTarget.setHours(targetDate.getHours(), targetDate.getMinutes(), 0, 0);

      if (lockedTarget.getTime() <= Date.now()) {
        showToast('Please select a future time for today.', 'error', 'Past Time Selected');
        return;
      }

      const isPeak = isTimeInPeakHours(lockedTarget, activeCanteen.peak_hours);
      const leadMinutes = isPeak
        ? PEAK_HOUR_RELEASE_LEAD_MINUTES
        : NORMAL_RELEASE_LEAD_MINUTES;

      effectivePickupTime = useCustomTime ? formatTime12Hour(lockedTarget) : pickupTime;
      scheduledReleaseAt = new Date(
        lockedTarget.getTime() - leadMinutes * 60 * 1000
      ).toISOString();
    }

    const effectivePaymentMethod: PaymentMethod = isCashDisabled ? 'online_demo' : paymentMethod;
    const payload: PendingCheckoutPayload = {
      canteen: activeCanteen,
      effectivePickupTime,
      scheduledReleaseAt,
      effectivePaymentMethod,
    };

    if (effectivePaymentMethod === 'online_demo') {
      setPendingCheckout(payload);
      setShowRazorpay(true);
      return;
    }

    await finalizeOrder(payload);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={26} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cart Summary</Text>
        {items.length > 0 ? (
          <TouchableOpacity onPress={handleClearCart} style={styles.clearBtn}>
            <Text style={styles.clearBtnText}>CLEAR</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ShoppingBag size={80} color={colors.borderLight} />
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>
            Good food is always cooking! Go ahead and order some delicious items.
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate('StudentHome')}
          >
            <Text style={styles.browseButtonText}>Browse Canteens</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeCanteen && (
            <View style={styles.canteenBanner}>
              <Text style={styles.canteenBannerTitle}>
                {activeCanteenName || activeCanteen.name}
              </Text>
              <Text style={styles.canteenBannerSubtitle}>
                Floor {activeCanteen.floor === 0 ? 'Ground' : activeCanteen.floor} • Token Prefix [
                {activeCanteen.token_prefix || 'A'}]
              </Text>
            </View>
          )}

          <View style={styles.itemsCard}>
            {items.map(({ item, quantity }) => (
              <View key={item.menu_item_id} style={styles.cartItemRow}>
                <View style={styles.itemInfo}>
                  <View
                    style={[
                      styles.vegIndicatorDot,
                      item.is_veg ? styles.vegDotGreen : styles.vegDotRed,
                    ]}
                  />
                  <View>
                    <Text style={styles.itemName}>{item.item_name}</Text>
                    <Text style={styles.itemPrice}>₹{item.price}</Text>
                  </View>
                </View>

                <View style={styles.stepperSubtotalGroup}>
                  <View style={styles.stepper}>
                    <TouchableOpacity onPress={() => removeFromCart(item)} style={styles.stepBtn}>
                      {quantity === 1 ? (
                        <Trash2 size={15} color={colors.accentRed} />
                      ) : (
                        <Minus size={15} color={colors.primaryDark} />
                      )}
                    </TouchableOpacity>
                    <Text style={styles.stepQty}>{quantity}</Text>
                    <TouchableOpacity onPress={() => addToCart(item)} style={styles.stepBtn}>
                      <Plus size={15} color={colors.primaryDark} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.itemSubtotal}>₹{item.price * quantity}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Ordering Mode</Text>
            <View style={styles.typeToggleRow}>
              <TouchableOpacity
                style={[styles.typeButton, orderType === 'instant' && styles.activeTypeButton]}
                onPress={() => setOrderType('instant')}
                activeOpacity={0.9}
              >
                <Zap
                  size={18}
                  color={orderType === 'instant' ? '#FFFFFF' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    orderType === 'instant' && styles.activeTypeButtonText,
                  ]}
                >
                  Instant
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeButton, orderType === 'preorder' && styles.activeTypeButton]}
                onPress={() => setOrderType('preorder')}
                activeOpacity={0.9}
              >
                <Clock
                  size={18}
                  color={orderType === 'preorder' ? '#FFFFFF' : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.typeButtonText,
                    orderType === 'preorder' && styles.activeTypeButtonText,
                  ]}
                >
                  Preorder
                </Text>
              </TouchableOpacity>
            </View>

            {orderType === 'preorder' && (
              <View style={styles.slotsContainer}>
                <View style={styles.sameDayNotice}>
                  <Calendar size={14} color={colors.primaryDark} />
                  <Text style={styles.sameDayText}>
                    Date Fixed to Today ({todayIST}) • Online Payment Only
                  </Text>
                </View>
                <Text style={styles.slotHeading}>Select Break Slot or Pick Custom Time:</Text>
                {PREORDER_SLOTS.map((slot) => {
                  const isSelected = !useCustomTime && pickupTime === slot;
                  return (
                    <TouchableOpacity
                      key={slot}
                      style={[styles.slotItem, isSelected && styles.activeSlotItem]}
                      onPress={() => handleSelectSlot(slot)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.slotText, isSelected && styles.activeSlotText]}>
                        {slot}
                      </Text>
                      {isSelected && <Check size={18} color={colors.primary} />}
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  style={[styles.slotItem, useCustomTime && styles.activeSlotItem]}
                  onPress={() => {
                    setUseCustomTime(true);
                    setShowTimePicker(true);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.slotText, useCustomTime && styles.activeSlotText]}>
                    Custom Time (Today)
                  </Text>
                  {useCustomTime && <Check size={18} color={colors.primary} />}
                </TouchableOpacity>

                {useCustomTime && (
                  <>
                    <TouchableOpacity
                      style={styles.timePickerBtn}
                      onPress={() => setShowTimePicker(true)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.timePickerBtnText}>
                        {todayIST} • {formatTime12Hour(customDate)}
                      </Text>
                      <Text style={styles.timePickerActionText}>CHANGE TIME</Text>
                    </TouchableOpacity>

                    {showTimePicker && (
                      <DateTimePicker
                        value={customDate}
                        mode="time"
                        is24Hour={false}
                        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                        onChange={handleTimePickerChange}
                      />
                    )}

                    <Text style={styles.customTimeHint}>
                      Orders release to the kitchen 20 mins before pickup (35 mins during peak
                      hours). Pickup timer only starts after your selected time.
                    </Text>
                  </>
                )}
              </View>
            )}
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionHeading}>Payment Method</Text>

            {orderType === 'preorder' ? (
              <View style={styles.sameDayNotice}>
                <CreditCard size={14} color={colors.primaryDark} />
                <Text style={styles.sameDayText}>
                  Preorders require compulsory Online Payment (Cash disabled)
                </Text>
              </View>
            ) : isRushModeOnlineOnly ? (
              <View style={styles.sameDayNotice}>
                <Zap size={14} color={colors.primaryDark} />
                <Text style={styles.sameDayText}>
                  Rush Mode Active: Online Payment Only for faster counter handover
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[
                styles.paymentCard,
                paymentMethod === 'online_demo' && styles.activePaymentCard,
              ]}
              onPress={() => setPaymentMethod('online_demo')}
            >
              <CreditCard
                size={22}
                color={paymentMethod === 'online_demo' ? colors.primary : colors.textSecondary}
              />
              <View style={styles.paymentTextCol}>
                <Text
                  style={[
                    styles.paymentTitle,
                    paymentMethod === 'online_demo' && styles.activePaymentTitle,
                  ]}
                >
                  Online Payment (Razorpay)
                </Text>
                <Text style={styles.paymentSub}>UPI, Cards & NetBanking</Text>
              </View>
              {paymentMethod === 'online_demo' && <Check size={20} color={colors.primary} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentCard,
                paymentMethod === 'cash' && styles.activePaymentCard,
                isCashDisabled && styles.disabledBtn,
              ]}
              onPress={() => {
                if (isCashDisabled) {
                  showToast(
                    orderType === 'preorder'
                      ? 'Cash payment is not available for preorders.'
                      : 'Cash is temporarily disabled during Rush Mode.',
                    'info',
                    'Online Only'
                  );
                  return;
                }
                setPaymentMethod('cash');
              }}
              disabled={isCashDisabled}
            >
              <Banknote
                size={22}
                color={paymentMethod === 'cash' ? '#D97706' : colors.textSecondary}
              />
              <View style={styles.paymentTextCol}>
                <Text
                  style={[
                    styles.paymentTitle,
                    paymentMethod === 'cash' && styles.activePaymentTitle,
                  ]}
                >
                  Pay with Cash
                </Text>
                <Text style={styles.paymentSub}>
                  {orderType === 'preorder'
                    ? 'Not available for preorders'
                    : isRushModeOnlineOnly
                      ? 'Temporarily disabled during Rush Mode'
                      : 'Pay at the canteen counter'}
                </Text>
              </View>
              {paymentMethod === 'cash' && !isCashDisabled && (
                <Check size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.billCard}>
            <Text style={styles.sectionHeading}>Bill Details</Text>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item Total</Text>
              <Text style={styles.billValue}>₹{subtotal}</Text>
            </View>
            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Platform Fee</Text>
              <Text style={[styles.billValue, styles.freeValue]}>FREE</Text>
            </View>
            <View style={styles.billDivider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>TO PAY</Text>
              <Text style={styles.totalValue}>₹{total}</Text>
            </View>
          </View>
        </ScrollView>
      )}

      {items.length > 0 && (
        <View style={styles.bottomCheckoutBar}>
          <TouchableOpacity
            style={[styles.checkoutBtn, loading && styles.disabledBtn]}
            onPress={handleProceed}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <View>
                  <Text style={styles.btnTotalLabel}>₹{total}</Text>
                  <Text style={styles.btnTotalSub}>TOTAL</Text>
                </View>
                <Text style={styles.checkoutBtnText}>
                  {orderType === 'preorder' && !policyAccepted
                    ? 'REVIEW POLICY  >'
                    : 'PLACE ORDER  >'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      <RazorpayCheckoutModal
        visible={showRazorpay}
        amountInRupees={total}
        description={`Order at ${activeCanteenName || activeCanteen?.name || 'MU Canteen'}`}
        prefillName={user?.name || ''}
        prefillEmail={user?.email || ''}
        prefillContact={user?.phone || ''}
        onSuccess={(paymentId) => {
          setShowRazorpay(false);
          if (pendingCheckout) {
            finalizeOrder(pendingCheckout, paymentId);
          }
        }}
        onCancel={() => {
          setShowRazorpay(false);
          setPendingCheckout(null);
          showToast('Payment was cancelled.', 'info', 'Checkout Cancelled');
        }}
        onError={(message) => {
          setShowRazorpay(false);
          setPendingCheckout(null);
          showToast(message, 'error', 'Payment Failed');
        }}
      />
    </SafeAreaView>
  );
};