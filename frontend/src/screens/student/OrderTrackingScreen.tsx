import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  CheckCircle,
  Clock,
  AlertCircle,
  Store,
  Timer,
  Banknote,
  CreditCard,
  RotateCcw,
} from 'lucide-react-native';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import { colors } from '../../config/theme';
import {
  updateOrderStatusInFirestore,
  calculateProgressiveLateFee,
  markLateFeePaidInFirestore,
} from '../../services/firestoreService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { RazorpayCheckoutModal } from '../../components/common/RazorpayCheckoutModal';
import { styles } from '../../styles/student/OrderTrackingStyles';
import type { Order, OrderStatus } from '../../models/types';

interface OrderTrackingScreenProps {
  route?: any;
  navigation?: any;
}

const formatCountdown = (diffMs: number): string => {
  const totalSecs = Math.max(0, Math.floor(diffMs / 1000));
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const getScheduledPickupMs = (order: Order): number | null => {
  if (order.order_type !== 'preorder' || !order.pickup_time) return null;
  const match = order.pickup_time.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

  const target = new Date();
  target.setHours(hours, minutes, 0, 0);
  return target.getTime();
};

export const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({ route, navigation }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const initialOrder: Order = route?.params?.order || {
    order_id: 'ord_sample_demo',
    token_display: 'A1',
    daily_token_number: 1,
    token_prefix: 'A',
    token_date: new Date().toISOString().split('T')[0],
    canteen_id: 'canteen_main_1',
    canteen_name_snapshot: 'Main Building Canteen 1',
    user_id: user?.user_id || 'student',
    user_name_snapshot: user?.name || 'Student',
    user_role_snapshot: 'student',
    order_type: 'instant',
    items_snapshot: [],
    subtotal: 0,
    total: 0,
    payment_method: 'online_demo',
    payment_status: 'PAID_ONLINE_DEMO',
    order_status: 'awaiting_acceptance',
    pickup_time: 'Immediate',
    pickup_date: new Date().toISOString().split('T')[0],
    policy_version: '1.0.0',
    policy_accepted_at: null,
    ready_at: null,
    collection_deadline: null,
    collected_time: null,
    collected_status: 'pending',
    cash_received_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    idempotency_key: 'sample',
  };

  const [order, setOrder] = useState<Order>(initialOrder);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [pendingLateFee, setPendingLateFee] = useState<number | null>(null);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'orders', order.order_id),
      (docSnap) => {
        if (docSnap.exists()) {
          setOrder(docSnap.data() as Order);
        }
      },
      (err) => {
        console.warn('Realtime tracking fallback:', err.message);
      }
    );
    return () => unsub();
  }, [order.order_id]);

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCancelOrder = async () => {
    if (!['awaiting_acceptance', 'scheduled'].includes(order.order_status)) {
      Alert.alert('Cannot Cancel', 'The canteen has already started preparing your food.');
      return;
    }

    Alert.alert('Cancel Order', 'Are you sure you want to cancel this order?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await updateOrderStatusInFirestore(order.order_id, 'cancelled', {
              id: user?.user_id || 'student',
              name: user?.name || 'Student',
              role: user?.role_id || 'student',
            });
            showToast('Your order was cancelled successfully.', 'info');
          } catch (e: any) {
            Alert.alert('Cancellation Error', e.message || 'Could not cancel order.');
          }
        },
      },
    ]);
  };

  const handlePayLateFeeOnline = (feeAmount: number) => {
    Alert.alert(
      'Pay Late Pickup Fee',
      `Pay ₹${feeAmount} late fee via Razorpay now so you can collect your order immediately at the counter?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: `Pay ₹${feeAmount} Online`,
          onPress: () => setPendingLateFee(feeAmount),
        },
      ]
    );
  };

  const finalizeLateFeePayment = async (paymentId: string) => {
    try {
      const paid = await markLateFeePaidInFirestore(order.order_id, 'online_demo', {
        id: user?.user_id || 'student',
        name: user?.name || 'Student',
        role: user?.role_id || 'student',
      });
      showToast(`Late fee ₹${paid} paid (${paymentId}).`, 'success', 'Late Fee Paid');
    } catch (e: any) {
      Alert.alert('Payment Error', e.message || 'Could not record late fee.');
    }
  };

  const steps: Array<{ status: OrderStatus; label: string; desc: string }> = [
    { status: 'awaiting_acceptance', label: 'In Queue', desc: 'Order received by canteen' },
    { status: 'preparing', label: 'Preparing Food', desc: 'Kitchen is preparing your items' },
    { status: 'ready_for_pickup', label: 'Ready for Pickup', desc: 'Proceed to canteen counter' },
    { status: 'picked_up', label: 'Picked Up', desc: 'Order completed and collected' },
  ];

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'awaiting_acceptance':
        return 0;
      case 'preparing':
        return 1;
      case 'ready_for_pickup':
        return 2;
      case 'picked_up':
        return 3;
      default:
        return -1;
    }
  };

  const currentStep = getStepIndex(order.order_status);
  const tokenDisplay = order.token_display || `${order.token_prefix || 'A'}${order.daily_token_number}`;

  // 3-Minute Acceptance SLA Countdown
  const slaDiffMs =
    order.order_status === 'awaiting_acceptance' && order.acceptance_deadline
      ? new Date(order.acceptance_deadline).getTime() - nowMs
      : null;

  // Pickup-Time-Anchored Timer: no timer or late fee before scheduled pickup time
  const scheduledPickupMs = getScheduledPickupMs(order);
  const isReadyBeforePickupTime =
    order.order_status === 'ready_for_pickup' &&
    scheduledPickupMs !== null &&
    nowMs < scheduledPickupMs;

  const effectiveDeadlineIso =
    order.order_status === 'ready_for_pickup' && scheduledPickupMs !== null
      ? new Date(
          Math.max(
            scheduledPickupMs + 12 * 60 * 1000,
            order.collection_deadline ? new Date(order.collection_deadline).getTime() : 0
          )
        ).toISOString()
      : order.collection_deadline;

  const pickupDiffMs =
    order.order_status === 'ready_for_pickup' && !isReadyBeforePickupTime && effectiveDeadlineIso
      ? new Date(effectiveDeadlineIso).getTime() - nowMs
      : null;
  const isOverdue = pickupDiffMs !== null && pickupDiffMs <= 0;
  const { lateFee, overdueMinutes } =
    order.order_status === 'ready_for_pickup' && !isReadyBeforePickupTime
      ? calculateProgressiveLateFee(effectiveDeadlineIso, nowMs)
      : { lateFee: 0, overdueMinutes: 0 };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topHeader}>
        <TouchableOpacity
          onPress={() => {
            if (navigation.canGoBack()) navigation.goBack();
            else navigation.navigate('StudentRoot', { screen: 'StudentHome' });
          }}
          style={styles.backButton}
        >
          <ArrowLeft size={26} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Tracking</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.tokenCard}>
          <Text style={styles.tokenCardSubtitle}>YOUR DIGITAL PICKUP TOKEN</Text>
          <View style={styles.tokenHeroRow}>
            <Text style={styles.tokenHeroNumber}>{tokenDisplay}</Text>
          </View>
          <Text style={styles.tokenDateText}>Date: {order.token_date} • Asia/Kolkata</Text>
          <Text style={styles.tokenNotice}>
            Show this token code at the counter when collecting your meal.
          </Text>
        </View>

        <View style={styles.paymentInfoCard}>
          {order.payment_status === 'REFUNDED' ? (
            <View style={styles.paymentRow}>
              <RotateCcw size={22} color="#6D28D9" />
              <View style={styles.flexCol}>
                <Text style={[styles.paymentTitle, styles.paymentTitlePurple]}>
                  Refund Initiated (₹{order.refund_amount || order.total})
                </Text>
                <Text style={styles.paymentDesc}>
                  Online payment has been refunded to your account.
                </Text>
              </View>
            </View>
          ) : order.payment_status === 'PAID_ONLINE_DEMO' ? (
            <View style={styles.paymentRow}>
              <CreditCard size={22} color={colors.accentGreen} />
              <View style={styles.flexCol}>
                <Text style={[styles.paymentTitle, styles.paymentTitleGreen]}>
                  Payment Settled: Paid Online
                </Text>
                <Text style={styles.paymentDesc}>Campus cashless transaction completed</Text>
              </View>
            </View>
          ) : order.payment_status === 'CASH_RECEIVED' ? (
            <View style={styles.paymentRow}>
              <Banknote size={22} color={colors.accentGreen} />
              <View style={styles.flexCol}>
                <Text style={[styles.paymentTitle, styles.paymentTitleGreen]}>
                  Cash Payment Confirmed (₹{order.total})
                </Text>
                <Text style={styles.paymentDesc}>Cash was collected by the counter operator</Text>
              </View>
            </View>
          ) : (
            <View style={styles.paymentRow}>
              <Banknote size={22} color="#D97706" />
              <View style={styles.flexCol}>
                <Text style={[styles.paymentTitle, styles.paymentTitleAmber]}>
                  Cash Due at Counter: ₹{order.total}
                </Text>
                <Text style={styles.paymentDesc}>
                  Please pay exact cash to the operator before food handover.
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Scheduled Preorder Notice */}
        {order.order_status === 'scheduled' && (
          <View style={styles.slaNoticeCard}>
            <Clock size={20} color="#1D4ED8" />
            <View style={styles.flexCol}>
              <Text style={styles.slaNoticeTitle}>
                Scheduled for {order.pickup_time}
              </Text>
              <Text style={styles.slaNoticeSub}>
                Your order will automatically enter the kitchen queue 20 mins before pickup (35 mins during peak hours).
              </Text>
            </View>
          </View>
        )}

        {/* 3-Minute Acceptance SLA Notice */}
        {slaDiffMs !== null && slaDiffMs > 0 && (
          <View style={styles.slaNoticeCard}>
            <Clock size={20} color="#1D4ED8" />
            <View style={styles.flexCol}>
              <Text style={styles.slaNoticeTitle}>
                Canteen Response Timer: {formatCountdown(slaDiffMs)}
              </Text>
              <Text style={styles.slaNoticeSub}>
                If the canteen is at peak rush and cannot accept within 3 mins, your order auto-cancels with a full refund.
              </Text>
            </View>
          </View>
        )}

        {/* Ready Early Notice: No timer or late fee before scheduled pickup time */}
        {isReadyBeforePickupTime && (
          <View style={styles.slaNoticeCard}>
            <CheckCircle size={20} color="#1D4ED8" />
            <View style={styles.flexCol}>
              <Text style={styles.slaNoticeTitle}>
                Ready Early! Pickup at {order.pickup_time}
              </Text>
              <Text style={styles.slaNoticeSub}>
                Your meal is ready at the counter. No timer or late fee applies until after {order.pickup_time}.
              </Text>
            </View>
          </View>
        )}

        {/* 12-Minute Pickup Countdown + Progressive ₹5/15m Late Fee */}
        {order.order_status === 'ready_for_pickup' && !isReadyBeforePickupTime && pickupDiffMs !== null && (
          <View style={[styles.timerBanner, isOverdue && styles.timerExpiredBanner]}>
            <View style={styles.timerTopRow}>
              <Timer size={22} color={isOverdue ? colors.accentRed : '#B45309'} />
              <View style={styles.flexCol}>
                <Text style={[styles.timerTitle, isOverdue && styles.timerExpiredText]}>
                  {isOverdue
                    ? `Overdue by ${overdueMinutes}m • Late Fee: ₹${lateFee}`
                    : `Pickup Countdown: ${formatCountdown(pickupDiffMs)} min`}
                </Text>
                <Text style={styles.timerSub}>
                  {isOverdue
                    ? 'Grace period active. Late fee increases by ₹5 every 15 minutes.'
                    : 'Your food is hot & ready! Arrive within 12 mins to avoid ₹5/15m late fee.'}
                </Text>
              </View>
            </View>

            {isOverdue && lateFee > 0 && !order.late_fee_paid && (
              <TouchableOpacity
                style={styles.lateFeePayBtn}
                onPress={() => handlePayLateFeeOnline(lateFee)}
                activeOpacity={0.8}
              >
                <Text style={styles.lateFeePayBtnText}>Pay ₹{lateFee} Late Fee Online</Text>
              </TouchableOpacity>
            )}

            {isOverdue && order.late_fee_paid && (
              <View style={styles.lateFeePaidPill}>
                <Text style={styles.lateFeePaidText}>
                  Late Fee (₹{order.late_fee_amount || lateFee}) Paid ✓ — Ready for Handover
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.canteenCard}>
          <View style={styles.canteenIconCircle}>
            <Store size={22} color={colors.primary} />
          </View>
          <View style={styles.canteenDetailsCol}>
            <Text style={styles.canteenName}>{order.canteen_name_snapshot}</Text>
            <View style={styles.canteenMetaRow}>
              <Clock size={14} color={colors.textSecondary} />
              <Text style={styles.canteenMetaText}>
                {order.order_type === 'preorder'
                  ? `Preorder for ${order.pickup_time}`
                  : 'Instant Order'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.timelineCard}>
          <Text style={styles.timelineTitle}>Live Order Progress</Text>

          {order.order_status === 'declined' ? (
            <View style={styles.specialStatusBox}>
              <AlertCircle size={26} color={colors.accentRed} />
              <Text style={styles.declinedText}>Order was declined by the canteen.</Text>
            </View>
          ) : order.order_status === 'cancelled' ? (
            <View style={styles.specialStatusBox}>
              <AlertCircle size={26} color={colors.textMuted} />
              <Text style={styles.cancelledText}>
                {order.cancellation_reason || 'Order was cancelled.'}
              </Text>
            </View>
          ) : order.order_status === 'not_collected' ? (
            <View style={styles.specialStatusBox}>
              <AlertCircle size={26} color={colors.accentRed} />
              <Text style={styles.declinedText}>
                Order expired (not collected within the pickup and grace window).
              </Text>
            </View>
          ) : (
            <View style={styles.stepsList}>
              {steps.map((step, idx) => {
                const isPassed = currentStep > idx;
                const isCurrent = currentStep === idx;

                return (
                  <View key={step.status} style={styles.stepRow}>
                    <View style={styles.stepIndicatorCol}>
                      <View
                        style={[
                          styles.stepDot,
                          isPassed && styles.stepDotPassed,
                          isCurrent && styles.stepDotCurrent,
                        ]}
                      >
                        {isPassed ? (
                          <CheckCircle size={16} color="#FFFFFF" />
                        ) : (
                          <View
                            style={[styles.innerMiniDot, isCurrent && styles.innerMiniDotActive]}
                          />
                        )}
                      </View>
                      {idx < steps.length - 1 && (
                        <View style={[styles.stepLine, isPassed && styles.stepLinePassed]} />
                      )}
                    </View>

                    <View style={styles.stepContent}>
                      <Text style={[styles.stepLabel, isCurrent && styles.stepLabelActive]}>
                        {step.label}
                      </Text>
                      <Text style={styles.stepDesc}>{step.desc}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.itemsCard}>
          <Text style={styles.itemsTitle}>Items Ordered</Text>
          {(order.items_snapshot || []).map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <Text style={styles.itemQty}>{item.quantity}x</Text>
              <Text style={styles.itemName}>{item.item_name}</Text>
              <Text style={styles.itemPrice}>₹{(item.price || 0) * (item.quantity || 1)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Paid / Due</Text>
            <Text style={styles.totalValue}>₹{order.total}</Text>
          </View>
        </View>

        {['awaiting_acceptance', 'scheduled'].includes(order.order_status) && (
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleCancelOrder}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelBtnText}>Cancel Order</Text>
          </TouchableOpacity>
        )}

        {order.order_status === 'preparing' && (
          <View style={styles.lockedNotice}>
            <Text style={styles.lockedNoticeText}>
              Food is currently being prepared in the kitchen. Per university canteen policy,
              cancellations are no longer permitted.
            </Text>
          </View>
        )}
      </ScrollView>

      <RazorpayCheckoutModal
        visible={pendingLateFee !== null}
        amountInRupees={pendingLateFee || 5}
        description={`Late Pickup Fee for Order #${tokenDisplay}`}
        prefillName={user?.name || ''}
        prefillEmail={user?.email || ''}
        prefillContact={user?.phone || ''}
        onSuccess={(paymentId) => {
          setPendingLateFee(null);
          finalizeLateFeePayment(paymentId);
        }}
        onCancel={() => {
          setPendingLateFee(null);
          showToast('Late fee payment cancelled.', 'info');
        }}
        onError={(message) => {
          setPendingLateFee(null);
          showToast(message, 'error', 'Payment Failed');
        }}
      />
    </SafeAreaView>
  );
};