import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Modal,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import {
  ListOrdered,
  UtensilsCrossed,
  CheckCircle2,
  BarChart3,
  Zap,
  ShieldAlert,
  Clock,
  Plus,
  X,
} from 'lucide-react-native';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../../config/firebaseConfig';
import { colors } from '../../config/theme';
import { DashboardNavCard } from '../../components/common/DashboardNavCard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  listenCanteens,
  toggleCanteenStatus,
  toggleRushModeOnlineOnly,
  updateCanteenPeakHours,
} from '../../services/firestoreService';
import type { Canteen, Order, PeakHourWindow } from '../../models/types';
import { styles } from '../../styles/operator/OperatorDashboardStyles';

interface OperatorDashboardScreenProps {
  navigation: any;
}

const toHHMM = (date: Date): string =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const formatHHMMTo12Hour = (hhmm: string): string => {
  const [hStr, mStr] = (hhmm || '00:00').split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (isNaN(h) || isNaN(m)) return hhmm;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
};

export const OperatorDashboardScreen: React.FC<OperatorDashboardScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const assignedCanteenId = user?.assigned_canteen_ids?.[0] || 'canteen_main_1';

  const [canteen, setCanteen] = useState<Canteen | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);

  // Peak Hours Modal state
  const [peakModalVisible, setPeakModalVisible] = useState(false);
  const [peakStartDate, setPeakStartDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(12, 30, 0, 0);
    return d;
  });
  const [peakEndDate, setPeakEndDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(13, 30, 0, 0);
    return d;
  });
  const [activePickerField, setActivePickerField] = useState<'start' | 'end' | null>(null);

  useEffect(() => {
    const unsubCanteens = listenCanteens((list) => {
      const match = list.find((c) => c.canteen_id === assignedCanteenId);
      if (match) setCanteen(match);
    });

    const ordersQuery = query(
      collection(db, 'orders'),
      where('canteen_id', '==', assignedCanteenId)
    );
    const unsubOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const list = snapshot.docs
          .map((d) => d.data() as Order)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        setOrders(list);
      },
      (error) => {
        console.warn('Operator dashboard orders error:', error.message);
        showToast('Could not sync canteen orders.', 'error');
      }
    );

    return () => {
      unsubCanteens();
      unsubOrders();
    };
  }, [assignedCanteenId, showToast]);

  const actor = {
    id: user?.user_id || 'op',
    name: user?.name || 'Operator',
    role: 'operator',
  };

  const handleToggleOpen = async (val: boolean) => {
    if (!canteen) return;
    try {
      await toggleCanteenStatus(canteen.canteen_id, val, actor);
      showToast(
        val ? 'Canteen is now OPEN for orders.' : 'Canteen is now CLOSED.',
        val ? 'success' : 'info',
        'Status Updated'
      );
    } catch {
      showToast('Failed to update canteen status.', 'error');
    }
  };

  const handleToggleRushMode = async (val: boolean) => {
    if (!canteen) return;
    try {
      await toggleRushModeOnlineOnly(canteen.canteen_id, val, actor);
      showToast(
        val
          ? 'Rush Mode ON — Only prepaid online orders allowed.'
          : 'Rush Mode OFF — Both Online and Cash orders allowed.',
        val ? 'info' : 'success',
        'Rush Mode Updated'
      );
    } catch {
      showToast('Failed to update Rush Mode.', 'error');
    }
  };

  const handlePeakTimeChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setActivePickerField(null);
    }
    if (event.type === 'set' && selected) {
      if (activePickerField === 'start') setPeakStartDate(selected);
      if (activePickerField === 'end') setPeakEndDate(selected);
    }
  };

  const handleAddPeakHour = async () => {
    if (!canteen) return;
    const startMins = peakStartDate.getHours() * 60 + peakStartDate.getMinutes();
    const endMins = peakEndDate.getHours() * 60 + peakEndDate.getMinutes();

    if (endMins <= startMins) {
      showToast('End time must be after start time.', 'error', 'Invalid Window');
      return;
    }

    const newWindow: PeakHourWindow = {
      start: toHHMM(peakStartDate),
      end: toHHMM(peakEndDate),
    };
    const existing = canteen.peak_hours || [];
    const updated = [...existing, newWindow];

    try {
      await updateCanteenPeakHours(canteen.canteen_id, updated, actor);
      setPeakModalVisible(false);
      setActivePickerField(null);
      showToast(
        `Peak hour ${formatHHMMTo12Hour(newWindow.start)} – ${formatHHMMTo12Hour(newWindow.end)} added.`,
        'success',
        'Peak Hours Updated'
      );
    } catch {
      showToast('Could not save peak hours.', 'error');
    }
  };

  const handleRemovePeakHour = async (indexToRemove: number) => {
    if (!canteen) return;
    const updated = (canteen.peak_hours || []).filter((_, idx) => idx !== indexToRemove);
    try {
      await updateCanteenPeakHours(canteen.canteen_id, updated, actor);
      showToast('Peak hour window removed.', 'info');
    } catch {
      showToast('Could not remove peak hour.', 'error');
    }
  };

  const isBusyShieldPaused = !canteen?.is_open && !!canteen?.auto_paused_until;

  const pendingCount = useMemo(
    () => orders.filter((o) => o.order_status === 'awaiting_acceptance').length,
    [orders]
  );
  const preparingCount = useMemo(
    () => orders.filter((o) => o.order_status === 'preparing').length,
    [orders]
  );
  const readyCount = useMemo(
    () => orders.filter((o) => o.order_status === 'ready_for_pickup').length,
    [orders]
  );

  const validRevenueOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.order_status !== 'declined' &&
          o.order_status !== 'cancelled' &&
          o.payment_status !== 'REFUNDED'
      ),
    [orders]
  );

  const overallRevenue = useMemo(
    () => validRevenueOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [validRevenueOrders]
  );

  const peakHoursList = canteen?.peak_hours || [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerTextCol}>
          <Text style={styles.headerRole}>OPERATOR CONSOLE</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {canteen?.name || 'Canteen Console'}
          </Text>
        </View>
        <TouchableOpacity style={styles.profileBtn} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.profileBtnText}>{user?.name?.slice(0, 2).toUpperCase() || 'OP'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {isBusyShieldPaused && (
          <View style={styles.busyShieldBanner}>
            <ShieldAlert size={20} color="#B91C1C" />
            <View style={styles.busyShieldTextCol}>
              <Text style={styles.busyShieldTitle}>Busy Shield Auto-Paused</Text>
              <Text style={styles.busyShieldSub}>
                New orders were paused after 2 missed SLAs to prevent counter overload.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.resumeBtn}
              onPress={() => handleToggleOpen(true)}
              activeOpacity={0.8}
            >
              <Text style={styles.resumeBtnText}>Resume</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.canteenStatusCard}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleTextCol}>
              <Text style={styles.toggleTitle}>Canteen Serving Status</Text>
              <Text style={styles.toggleSubtitle}>
                {canteen?.is_open
                  ? 'Open — Accepting instant and preorders'
                  : 'Closed — Students cannot place new orders'}
              </Text>
            </View>
            <Switch
              value={canteen?.is_open ?? true}
              onValueChange={handleToggleOpen}
              trackColor={{ false: '#FECACA', true: '#A7F3D0' }}
              thumbColor={canteen?.is_open ? colors.accentGreen : '#EF4444'}
            />
          </View>

          <View style={styles.toggleDivider} />

          <View style={styles.toggleRow}>
            <View style={styles.toggleTextCol}>
              <View style={styles.toggleTitleRow}>
                <Zap size={14} color="#D97706" />
                <Text style={styles.toggleTitle}>Prepaid-Only Rush Mode</Text>
              </View>
              <Text style={styles.toggleSubtitle}>
                {canteen?.rush_mode_online_only
                  ? 'Active — Cash disabled during break for faster handover'
                  : 'Off — Accepting both Online and Cash at counter'}
              </Text>
            </View>
            <Switch
              value={canteen?.rush_mode_online_only ?? false}
              onValueChange={handleToggleRushMode}
              trackColor={{ false: '#E2E8F0', true: '#FDE68A' }}
              thumbColor={canteen?.rush_mode_online_only ? '#D97706' : '#94A3B8'}
            />
          </View>

          <View style={styles.toggleDivider} />

          {/* Peak Hours Manager */}
          <View style={styles.peakHeaderRow}>
            <View style={styles.toggleTextCol}>
              <View style={styles.toggleTitleRow}>
                <Clock size={14} color={colors.primaryDark} />
                <Text style={styles.toggleTitle}>Peak Hours (35m Preorder Lead)</Text>
              </View>
              <Text style={styles.toggleSubtitle}>
                Preorders in these windows release 35 mins early (20 mins otherwise)
              </Text>
            </View>
            <TouchableOpacity
              style={styles.addPeakBtn}
              onPress={() => setPeakModalVisible(true)}
              activeOpacity={0.8}
            >
              <Plus size={13} color={colors.primaryDark} />
              <Text style={styles.addPeakBtnText}>Add</Text>
            </TouchableOpacity>
          </View>

          {peakHoursList.length === 0 ? (
            <Text style={styles.peakEmptyText}>
              No peak hours set. Tap Add to define your break-time rush windows.
            </Text>
          ) : (
            <View style={styles.peakChipsWrap}>
              {peakHoursList.map((win, idx) => (
                <View key={`${win.start}-${win.end}-${idx}`} style={styles.peakChip}>
                  <Text style={styles.peakChipText}>
                    {formatHHMMTo12Hour(win.start)} – {formatHHMMTo12Hour(win.end)}
                  </Text>
                  <TouchableOpacity onPress={() => handleRemovePeakHour(idx)}>
                    <X size={13} color="#9A3412" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.metricsGrid}>
          <TouchableOpacity
            style={[styles.metricCard, styles.metricQueue]}
            onPress={() => navigation.navigate('OperatorQueue', { initialTab: 'active' })}
            activeOpacity={0.8}
          >
            <Text style={styles.metricLabel}>IN QUEUE</Text>
            <Text style={[styles.metricValue, styles.valueQueue]}>{pendingCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.metricCard, styles.metricPreparing]}
            onPress={() => navigation.navigate('OperatorQueue', { initialTab: 'active' })}
            activeOpacity={0.8}
          >
            <Text style={styles.metricLabel}>PREPARING</Text>
            <Text style={[styles.metricValue, styles.valuePreparing]}>{preparingCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.metricCard, styles.metricReady]}
            onPress={() => navigation.navigate('OperatorQueue', { initialTab: 'ready' })}
            activeOpacity={0.8}
          >
            <Text style={styles.metricLabel}>READY</Text>
            <Text style={[styles.metricValue, styles.valueReady]}>{readyCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.metricCard, styles.metricRevenue]}
            onPress={() => navigation.navigate('OperatorReports')}
            activeOpacity={0.8}
          >
            <Text style={styles.metricLabel}>OVERALL REVENUE</Text>
            <Text style={[styles.metricValue, styles.valueRevenue]}>₹{overallRevenue}</Text>
            <Text style={styles.metricSubtext}>{validRevenueOrders.length} total orders</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionHeading}>Management Actions</Text>

        <DashboardNavCard
          title="Live Order Queue"
          subtitle="Real-time multi-device orders & state machine"
          icon={<ListOrdered size={20} color={colors.primary} />}
          badge={pendingCount + preparingCount + readyCount}
          onPress={() => navigation.navigate('OperatorQueue')}
        />

        <DashboardNavCard
          title="Menu Availability"
          subtitle="Toggle Sold Out, edit dishes & manage categories"
          icon={<UtensilsCrossed size={20} color={colors.primary} />}
          onPress={() => navigation.navigate('MenuManagement')}
        />

        <DashboardNavCard
          title="Pickup Verification"
          subtitle="Verify student daily numeric token at counter"
          icon={<CheckCircle2 size={20} color={colors.primary} />}
          onPress={() => navigation.navigate('PickupVerification')}
        />

        <DashboardNavCard
          title="Reports, Orders & Payments"
          subtitle="Overall revenue, online/cash splits & order history"
          icon={<BarChart3 size={20} color={colors.primary} />}
          onPress={() => navigation.navigate('OperatorReports')}
        />
      </ScrollView>

      {/* Add Peak Hour Modal */}
      <Modal
        visible={peakModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setPeakModalVisible(false);
          setActivePickerField(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Peak Hour Window</Text>
              <TouchableOpacity
                onPress={() => {
                  setPeakModalVisible(false);
                  setActivePickerField(null);
                }}
              >
                <X size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSub}>
              Scheduled preorders inside this window will be released to your queue 35 mins before
              pickup time.
            </Text>

            <Text style={styles.timePickerLabel}>Start Time</Text>
            <TouchableOpacity
              style={styles.timePickerRowBtn}
              onPress={() => setActivePickerField('start')}
              activeOpacity={0.8}
            >
              <Text style={styles.timePickerRowValue}>
                {formatHHMMTo12Hour(toHHMM(peakStartDate))}
              </Text>
              <Text style={styles.timePickerRowAction}>CHANGE</Text>
            </TouchableOpacity>

            <Text style={styles.timePickerLabel}>End Time</Text>
            <TouchableOpacity
              style={styles.timePickerRowBtn}
              onPress={() => setActivePickerField('end')}
              activeOpacity={0.8}
            >
              <Text style={styles.timePickerRowValue}>
                {formatHHMMTo12Hour(toHHMM(peakEndDate))}
              </Text>
              <Text style={styles.timePickerRowAction}>CHANGE</Text>
            </TouchableOpacity>

            {activePickerField !== null && (
              <DateTimePicker
                value={activePickerField === 'start' ? peakStartDate : peakEndDate}
                mode="time"
                is24Hour={false}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handlePeakTimeChange}
              />
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  setPeakModalVisible(false);
                  setActivePickerField(null);
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleAddPeakHour}>
                <Text style={styles.modalSaveText}>Save Window</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};