import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ChefHat, Clock, X } from 'lucide-react-native';
import { colors } from '../../config/theme';
import { styles } from '../../styles/operator/OperatorQueueStyles';
import { OrderCardCompact } from '../../components/common/OrderCardCompact';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  listenOperatorOrders,
  updateOrderStatusInFirestore,
  markCashReceivedInFirestore,
  markLateFeePaidInFirestore,
  approveOrderForFlashSale,
  discardUncollectedOrder,
  calculateProgressiveLateFee,
  checkAndExpireOrders,
} from '../../services/firestoreService';
import type { Order, PaymentMethod } from '../../models/types';

interface OperatorQueueScreenProps {
  navigation: any;
  route?: { params?: { initialTab?: 'active' | 'ready' | 'completed' | 'declined' } };
}

const formatSeconds = (totalSeconds: number): string => {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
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

export const OperatorQueueScreen: React.FC<OperatorQueueScreenProps> = ({ navigation, route }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const assignedCanteenId = user?.assigned_canteen_ids?.[0] || 'canteen_main_1';

  const [orders, setOrders] = useState<Order[]>([]);
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const [activeTab, setActiveTab] = useState<'active' | 'ready' | 'completed' | 'declined'>(
    route?.params?.initialTab || 'active'
  );

  // Flash Sale Approval Modal state
  const [flashModalOrder, setFlashModalOrder] = useState<Order | null>(null);
  const [discountPrice, setDiscountPrice] = useState('');
  const [validMinutes, setValidMinutes] = useState('20');

  useEffect(() => {
    if (route?.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
  }, [route?.params?.initialTab]);

  // 1-second live tick for SLA & late-fee timers
  useEffect(() => {
    const tick = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const unsub = listenOperatorOrders(assignedCanteenId, (data) => {
      setOrders(data);
    });

    const interval = setInterval(() => {
      checkAndExpireOrders(assignedCanteenId).catch(() => {});
    }, 10000);

    return () => {
      unsub();
      clearInterval(interval);
    };
  }, [assignedCanteenId]);

  // Automatically release scheduled pre-orders when their scheduled timestamp is reached
  useEffect(() => {
    const releaseDuePreorders = async () => {
      const now = Date.now();
      const dueOrders = orders.filter(
        (o) =>
          o.order_status === 'scheduled' &&
          o.scheduled_release_at &&
          new Date(o.scheduled_release_at).getTime() <= now
      );
      for (const ord of dueOrders) {
        await updateOrderStatusInFirestore(ord.order_id, 'awaiting_acceptance', {
          id: 'system',
          name: 'Preorder Scheduler',
          role: 'system',
        }).catch(() => {});
      }
    };

    releaseDuePreorders();
    const timer = setInterval(releaseDuePreorders, 15000);
    return () => clearInterval(timer);
  }, [orders]);

  const actor = {
    id: user?.user_id || 'operator',
    name: user?.name || 'Canteen Operator',
    role: 'operator',
  };

  // Kitchen Batch Summary: groups all active 'preparing' items across orders
  const kitchenBatch = useMemo(() => {
    const preparingOrders = orders.filter((o) => o.order_status === 'preparing');
    const counts = new Map<string, number>();
    preparingOrders.forEach((order) => {
      (order.items_snapshot || []).forEach((item) => {
        counts.set(item.item_name, (counts.get(item.item_name) || 0) + (Number(item.quantity) || 1));
      });
    });
    return Array.from(counts.entries())
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty);
  }, [orders]);

  // Read-only Upcoming Scheduled Preorders (inventory awareness only — cannot start cooking early)
  const upcomingScheduled = useMemo(
    () => orders.filter((o) => o.order_status === 'scheduled'),
    [orders]
  );

  const handleAcceptOrder = async (order: Order) => {
    try {
      await updateOrderStatusInFirestore(order.order_id, 'preparing', actor);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not accept order.');
    }
  };

  const handleDeclineOrder = async (order: Order) => {
    Alert.alert('Decline Order', `Decline Order ${order.token_display || `#${order.daily_token_number}`}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Decline',
        style: 'destructive',
        onPress: async () => {
          try {
            await updateOrderStatusInFirestore(order.order_id, 'declined', actor);
          } catch (e: any) {
            Alert.alert('Error', e.message || 'Could not decline order.');
          }
        },
      },
    ]);
  };

  const handleMarkCashReceived = async (order: Order) => {
    Alert.alert(
      'Confirm Cash Payment',
      `Confirm cash receipt of ₹${order.total} for token ${order.token_display || `#${order.daily_token_number}`}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Cash Received',
          onPress: async () => {
            try {
              await markCashReceivedInFirestore(order.order_id, actor);
              showToast(`Cash ₹${order.total} recorded.`, 'success');
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Could not record cash payment.');
            }
          },
        },
      ]
    );
  };

  const handleMarkReady = async (order: Order) => {
    if (order.payment_status === 'CASH_PENDING') {
      Alert.alert(
        'Cash Payment Required',
        'Please collect cash and click "Mark Cash Received" before marking the food ready.'
      );
      return;
    }
    try {
      await updateOrderStatusInFirestore(order.order_id, 'ready_for_pickup', actor);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not mark order ready.');
    }
  };

  const handleCollectLateFee = async (order: Order, method: PaymentMethod) => {
    try {
      const fee = await markLateFeePaidInFirestore(order.order_id, method, actor);
      showToast(`Late fee ₹${fee} collected (${method === 'cash' ? 'Cash' : 'Online'}).`, 'success');
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not record late fee.');
    }
  };

  const handleMarkCollected = async (order: Order) => {
    const scheduledPickupMs = getScheduledPickupMs(order);
    const isBeforePickup = scheduledPickupMs !== null && nowMs < scheduledPickupMs;
    const { lateFee } = isBeforePickup
      ? { lateFee: 0 }
      : calculateProgressiveLateFee(order.collection_deadline, nowMs);

    if (lateFee > 0 && !order.late_fee_paid) {
      Alert.alert(
        'Late Fee Pending',
        `This order is overdue. Please collect the ₹${lateFee} late fee first using the orange bar below the card.`
      );
      return;
    }

    Alert.alert(
      'Confirm Handover',
      `Verify customer token ${order.token_display || `#${order.daily_token_number}`} and handover food?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Handover & Complete',
          onPress: async () => {
            try {
              await updateOrderStatusInFirestore(order.order_id, 'picked_up', actor);
              showToast(`Order #${order.token_display} handed over.`, 'success');
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Could not mark order picked up.');
            }
          },
        },
      ]
    );
  };

  const openFlashSaleModal = (order: Order) => {
    const suggestedPrice = Math.max(10, Math.round((Number(order.total) || 20) * 0.5));
    setDiscountPrice(String(suggestedPrice));
    setValidMinutes('20');
    setFlashModalOrder(order);
  };

  const handleConfirmFlashSale = async () => {
    if (!flashModalOrder) return;
    const priceNum = Number(discountPrice);
    const minsNum = Number(validMinutes) || 20;
    if (isNaN(priceNum) || priceNum <= 0) {
      showToast('Enter a valid discounted price.', 'error');
      return;
    }
    try {
      await approveOrderForFlashSale(flashModalOrder, priceNum, minsNum, actor);
      showToast(`Order #${flashModalOrder.token_display} is now live on Flash Sale!`, 'success');
      setFlashModalOrder(null);
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Could not publish Flash Sale.');
    }
  };

  const handleDiscardUncollected = (order: Order) => {
    Alert.alert(
      'Discard Food',
      `Mark uncollected order #${order.token_display} as discarded (not safe for Flash Sale)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: async () => {
            try {
              await discardUncollectedOrder(order.order_id, order.canteen_id, actor);
              showToast('Order marked as discarded.', 'info');
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Could not discard order.');
            }
          },
        },
      ]
    );
  };

  const filteredOrders = useMemo(() => {
    if (activeTab === 'active') {
      return orders.filter((o) => o.order_status === 'awaiting_acceptance' || o.order_status === 'preparing');
    } else if (activeTab === 'ready') {
      return orders.filter((o) => o.order_status === 'ready_for_pickup');
    } else if (activeTab === 'completed') {
      return orders.filter((o) => o.order_status === 'picked_up');
    } else {
      return orders.filter(
        (o) => o.order_status === 'declined' || o.order_status === 'cancelled' || o.order_status === 'not_collected'
      );
    }
  }, [orders, activeTab]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Canteen Order Queue</Text>
          <Text style={styles.headerSub}>Canteen: {assignedCanteenId}</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.tabsRow}>
        <TouchableOpacity style={[styles.tab, activeTab === 'active' && styles.activeTab]} onPress={() => setActiveTab('active')}>
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>
            Prep ({orders.filter((o) => ['awaiting_acceptance', 'preparing'].includes(o.order_status)).length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.tab, activeTab === 'ready' && styles.activeTab]} onPress={() => setActiveTab('ready')}>
          <Text style={[styles.tabText, activeTab === 'ready' && styles.activeTabText]}>
            Ready ({orders.filter((o) => o.order_status === 'ready_for_pickup').length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.tab, activeTab === 'completed' && styles.activeTab]} onPress={() => setActiveTab('completed')}>
          <Text style={[styles.tabText, activeTab === 'completed' && styles.activeTabText]}>
            Done ({orders.filter((o) => o.order_status === 'picked_up').length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.tab, activeTab === 'declined' && styles.activeTab]} onPress={() => setActiveTab('declined')}>
          <Text style={[styles.tabText, activeTab === 'declined' && styles.activeTabText]}>Inactive</Text>
        </TouchableOpacity>
      </View>

      {/* Kitchen Batch Summary Bar */}
      {activeTab === 'active' && kitchenBatch.length > 0 && (
        <View style={styles.batchBar}>
          <View style={styles.batchHeaderRow}>
            <View style={styles.batchTitleRow}>
              <ChefHat size={14} color={colors.primaryDark} />
              <Text style={styles.batchTitle}>KITCHEN BATCH SUMMARY (TO MAKE NOW)</Text>
            </View>
            <Text style={styles.batchCountText}>{kitchenBatch.length} dishes</Text>
          </View>
          <View style={styles.batchChipsRow}>
            {kitchenBatch.map((b) => (
              <View key={b.name} style={styles.batchChip}>
                <Text style={styles.batchChipText}>
                  {b.qty}x {b.name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Read-Only Upcoming Scheduled Preorders Strip */}
      {activeTab === 'active' && upcomingScheduled.length > 0 && (
        <View style={styles.batchBar}>
          <View style={styles.batchHeaderRow}>
            <View style={styles.batchTitleRow}>
              <Clock size={14} color={colors.primaryDark} />
              <Text style={styles.batchTitle}>UPCOMING SCHEDULED (AUTO-RELEASES LATER)</Text>
            </View>
            <Text style={styles.batchCountText}>{upcomingScheduled.length} orders</Text>
          </View>
          <View style={styles.batchChipsRow}>
            {upcomingScheduled.map((ord) => (
              <View key={ord.order_id} style={styles.batchChip}>
                <Text style={styles.batchChipText}>
                  #{ord.token_display} • {ord.pickup_time} ({(ord.items_snapshot || []).length} items)
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.container}>
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No orders in this tab</Text>
            <Text style={styles.emptySubtitle}>
              New student and faculty orders will appear here automatically in real time.
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredOrders}
            keyExtractor={(item) => item.order_id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              // 3-Minute Acceptance SLA Countdown
              const slaRemainingSec =
                item.order_status === 'awaiting_acceptance' && item.acceptance_deadline
                  ? Math.ceil((new Date(item.acceptance_deadline).getTime() - nowMs) / 1000)
                  : null;
              const isSlaUrgent = slaRemainingSec !== null && slaRemainingSec <= 60;

              // Progressive ₹5/15m Late Fee Check (suppressed if ready before scheduled pickup_time)
              const scheduledPickupMs = getScheduledPickupMs(item);
              const isReadyBeforePickup =
                item.order_status === 'ready_for_pickup' &&
                scheduledPickupMs !== null &&
                nowMs < scheduledPickupMs;

              const { lateFee, overdueMinutes } =
                item.order_status === 'ready_for_pickup' && !isReadyBeforePickup
                  ? calculateProgressiveLateFee(item.collection_deadline, nowMs)
                  : { lateFee: 0, overdueMinutes: 0 };

              const isUncollected = item.order_status === 'not_collected';

              return (
                <View style={styles.orderWrapper}>
                  {slaRemainingSec !== null && (
                    <View style={[styles.slaBanner, isSlaUrgent && styles.slaBannerUrgent]}>
                      <View style={styles.slaTextRow}>
                        <Clock size={12} color={isSlaUrgent ? '#B91C1C' : '#92400E'} />
                        <Text style={[styles.slaText, isSlaUrgent && styles.slaTextUrgent]}>
                          Accept within {formatSeconds(slaRemainingSec)} (Auto-cancels after SLA)
                        </Text>
                      </View>
                    </View>
                  )}

                  <OrderCardCompact
                    order={item}
                    isOperatorView={true}
                    onAccept={handleAcceptOrder}
                    onDecline={handleDeclineOrder}
                    onMarkCashReceived={handleMarkCashReceived}
                    onMarkReady={handleMarkReady}
                    onMarkCollected={handleMarkCollected}
                  />

                  {/* Progressive ₹5/15m Late Fee Bar */}
                  {item.order_status === 'ready_for_pickup' && lateFee > 0 && (
                    <View style={styles.lateFeeBar}>
                      <View style={styles.lateFeeHeaderRow}>
                        <View>
                          <Text style={styles.lateFeeTitle}>
                            Late Pickup Fee: ₹{lateFee}
                          </Text>
                          <Text style={styles.lateFeeSub}>
                            Overdue by {overdueMinutes} min (₹5 per 15 min)
                          </Text>
                        </View>
                        {item.late_fee_paid && (
                          <View style={styles.lateFeePaidBadge}>
                            <Text style={styles.lateFeePaidText}>PAID</Text>
                          </View>
                        )}
                      </View>

                      {!item.late_fee_paid && (
                        <View style={styles.lateFeeActionsRow}>
                          <TouchableOpacity
                            style={styles.lateFeeCashBtn}
                            onPress={() => handleCollectLateFee(item, 'cash')}
                          >
                            <Text style={styles.lateFeeBtnText}>Collect ₹{lateFee} Cash</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.lateFeeOnlineBtn}
                            onPress={() => handleCollectLateFee(item, 'online_demo')}
                          >
                            <Text style={styles.lateFeeBtnText}>Mark ₹{lateFee} Online</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  )}

                  {/* Uncollected Order -> Flash Sale Review Bar */}
                  {isUncollected && (
                    <View style={styles.flashReviewBar}>
                      <Text style={styles.flashReviewTitle}>Uncollected Order Review</Text>
                      {item.flash_sale_status === 'approved' ? (
                        <View style={styles.flashStatusPill}>
                          <Text style={styles.flashStatusText}>Approved for Flash Sale</Text>
                        </View>
                      ) : item.flash_sale_status === 'discarded' ? (
                        <View style={styles.flashStatusPill}>
                          <Text style={styles.flashStatusText}>Discarded (Food Safety)</Text>
                        </View>
                      ) : (
                        <>
                          <Text style={styles.flashReviewSub}>
                            Check food freshness before approving for discounted Flash Sale.
                          </Text>
                          <View style={styles.flashActionsRow}>
                            <TouchableOpacity
                              style={styles.flashApproveBtn}
                              onPress={() => openFlashSaleModal(item)}
                            >
                              <Text style={styles.flashApproveText}>Approve Flash Sale</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.flashDiscardBtn}
                              onPress={() => handleDiscardUncollected(item)}
                            >
                              <Text style={styles.flashDiscardText}>Discard</Text>
                            </TouchableOpacity>
                          </View>
                        </>
                      )}
                    </View>
                  )}
                </View>
              );
            }}
          />
        )}
      </View>

      {/* Flash Sale Approval Modal */}
      <Modal
        visible={flashModalOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setFlashModalOrder(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Approve Flash Sale</Text>
              <TouchableOpacity onPress={() => setFlashModalOrder(null)}>
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSub}>
              Token #{flashModalOrder?.token_display} • Original Total: ₹{flashModalOrder?.total}
            </Text>

            <Text style={styles.inputLabel}>Discounted Flash Sale Price (₹)</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              value={discountPrice}
              onChangeText={setDiscountPrice}
              placeholder="e.g. 30"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.inputLabel}>Offer Validity (Minutes)</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="numeric"
              value={validMinutes}
              onChangeText={setValidMinutes}
              placeholder="e.g. 20"
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setFlashModalOrder(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={handleConfirmFlashSale}
              >
                <Text style={styles.modalConfirmText}>Publish Flash Sale</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};