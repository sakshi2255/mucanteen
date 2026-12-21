import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, ArrowRight, Store, Heart, Zap } from 'lucide-react-native';
import { colors } from '../../config/theme';
import { Header } from '../../components/common/Header';
import { PromotionalBanner } from '../../components/common/PromotionalBanner';
import { CanteenCard } from '../../components/common/CanteenCard';
import { LiveOrderBanner } from '../../components/common/LiveOrderBanner';
import { RazorpayCheckoutModal } from '../../components/common/RazorpayCheckoutModal';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import {
  listenCanteens,
  listenPromotions,
  listenActiveFlashSales,
  claimFlashSaleItem,
  initializeFirestoreIfNeeded,
} from '../../services/firestoreService';
import type { Canteen, Promotion, FlashSaleItem } from '../../models/types';
import { styles } from '../../styles/student/StudentHomeStyles';

interface StudentHomeScreenProps {
  navigation: any;
}

export const StudentHomeScreen: React.FC<StudentHomeScreenProps> = ({ navigation }) => {
  const { user, role } = useAuth();
  const { items: cartItems, subtotal, itemCount } = useCart();
  const { showToast } = useToast();

  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [flashSales, setFlashSales] = useState<FlashSaleItem[]>([]);
  const [pendingFlashSale, setPendingFlashSale] = useState<FlashSaleItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState<string>('all');
  const [favouriteIds, setFavouriteIds] = useState<string[]>(user?.favourite_canteen_ids || []);

  useEffect(() => {
    setFavouriteIds(user?.favourite_canteen_ids || []);
  }, [user]);

  useEffect(() => {
    initializeFirestoreIfNeeded();
    const unsubCanteens = listenCanteens((data) => setCanteens(data));
    const unsubPromos = listenPromotions((data) => setPromotions(data));
    const unsubFlash = listenActiveFlashSales((data) => setFlashSales(data));
    return () => {
      unsubCanteens();
      unsubPromos();
      unsubFlash();
    };
  }, []);

  const handleCanteenPress = (canteen: Canteen) => {
    const isFacultyOnly = canteen.canteen_type === 'faculty_only';
    const isEligible = !isFacultyOnly || role === 'faculty' || role === 'admin';
    if (!isEligible) {
      showToast(
        'This dining facility is strictly restricted to Faculty and Staff members.',
        'info',
        'Faculty-Only Dining'
      );
      return;
    }
    navigation.navigate('CanteenMenu', { canteen });
  };

  const handleClaimFlashSale = (sale: FlashSaleItem) => {
    if (!user) return;
    Alert.alert(
      'Claim Flash Sale Meal',
      `Claim this ready meal from ${sale.canteen_name_snapshot} for ₹${sale.discounted_price} (Original ₹${sale.original_price})? Collect immediately at the counter.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: `Pay ₹${sale.discounted_price} & Claim`,
          onPress: () => setPendingFlashSale(sale),
        },
      ]
    );
  };

  const finalizeFlashSaleClaim = async (sale: FlashSaleItem, paymentId: string) => {
    if (!user) return;
    try {
      await claimFlashSaleItem(sale.flash_sale_id, user);
      showToast(
        `Paid (${paymentId}). Show token #${sale.original_token_display} at ${sale.canteen_name_snapshot}.`,
        'success',
        'Flash Sale Claimed'
      );
    } catch (err: any) {
      showToast(err.message || 'Could not claim Flash Sale.', 'error');
    }
  };

  const filteredCanteens = useMemo(() => {
    return canteens.filter((canteen) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = canteen.name.toLowerCase().includes(q);
        const matchesSummary = canteen.summary?.toLowerCase().includes(q) || false;
        if (!matchesName && !matchesSummary) return false;
      }
      if (selectedBuilding === 'main') return canteen.building_id.includes('main');
      if (selectedBuilding === 'law') return canteen.building_id.includes('law');
      if (selectedBuilding === 'hostel') return canteen.building_id.includes('hostel');
      if (selectedBuilding === 'favourites') return favouriteIds.includes(canteen.canteen_id);
      return true;
    });
  }, [canteens, searchQuery, selectedBuilding, favouriteIds]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <Header
        title="MU CANTEEN"
        subtitle="Marwadi University Campus"
        role={role === 'faculty' ? 'Faculty' : 'Student'}
        cartItemCount={itemCount}
        favouritesCount={favouriteIds.length}
        onPressCart={() => navigation.navigate('Cart')}
        onPressProfile={() => navigation.navigate('Profile')}
        onPressFavourites={() =>
          setSelectedBuilding(selectedBuilding === 'favourites' ? 'all' : 'favourites')
        }
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[2]}
      >
        <PromotionalBanner
          promotions={promotions}
          onSelectPromotion={(promo) => {
            showToast(
              `${promo.subtitle} · Use code ${promo.discount_code} (${promo.discount_percent}% OFF)`,
              'info',
              promo.title
            );
          }}
        />
        <View style={styles.searchContainer}>
          <Search size={22} color={colors.primary} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search canteens or campus dishes..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
        </View>
        <View style={styles.filterSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {['all', 'main', 'law', 'hostel'].map((bldg) => (
              <TouchableOpacity
                key={bldg}
                style={[styles.filterChip, selectedBuilding === bldg && styles.filterChipActive]}
                onPress={() => setSelectedBuilding(bldg)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedBuilding === bldg && styles.filterChipTextActive,
                  ]}
                >
                  {bldg === 'all'
                    ? 'All Canteens'
                    : bldg === 'main'
                      ? 'Main Bldg'
                      : bldg === 'law'
                        ? 'Law Bldg'
                        : 'Hostel'}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedBuilding === 'favourites' && styles.filterChipActive,
              ]}
              onPress={() => setSelectedBuilding('favourites')}
              activeOpacity={0.8}
            >
              <Heart
                size={14}
                color={selectedBuilding === 'favourites' ? '#FFFFFF' : colors.accentOrange}
              />
              <Text
                style={[
                  styles.filterChipText,
                  selectedBuilding === 'favourites' && styles.filterChipTextActive,
                ]}
              >
                Saved
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Live Flash Sale Section (Uncollected Food-Safe Deals) */}
        {flashSales.length > 0 && (
          <View style={styles.flashSection}>
            <View style={styles.flashSectionHeader}>
              <View style={styles.flashTitleRow}>
                <Zap size={16} color="#6D28D9" />
                <Text style={styles.flashSectionTitle}>LIVE FLASH SALES</Text>
              </View>
              <View style={styles.flashLiveBadge}>
                <Text style={styles.flashLiveBadgeText}>{flashSales.length} Available</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.flashScrollContent}
            >
              {flashSales.map((sale) => {
                const minsLeft = Math.max(
                  1,
                  Math.ceil((new Date(sale.expires_at).getTime() - Date.now()) / 60000)
                );
                const itemsSummary = (sale.items_snapshot || [])
                  .map((i) => `${i.quantity}x ${i.item_name}`)
                  .join(', ');

                return (
                  <View key={sale.flash_sale_id} style={styles.flashCard}>
                    <View style={styles.flashCardTopRow}>
                      <View style={styles.flashTag}>
                        <Text style={styles.flashTagText}>READY NOW</Text>
                      </View>
                      <Text style={styles.flashExpiryText}>{minsLeft}m left</Text>
                    </View>
                    <Text style={styles.flashCanteenName} numberOfLines={1}>
                      {sale.canteen_name_snapshot}
                    </Text>
                    <Text style={styles.flashItemsText} numberOfLines={2}>
                      {itemsSummary || 'Assorted Meal'}
                    </Text>
                    <View style={styles.flashBottomRow}>
                      <View style={styles.flashPriceRow}>
                        <Text style={styles.flashDiscountPrice}>₹{sale.discounted_price}</Text>
                        <Text style={styles.flashOriginalPrice}>₹{sale.original_price}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.flashClaimBtn}
                        onPress={() => handleClaimFlashSale(sale)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.flashClaimBtnText}>Claim</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>CAMPUS DINING OPTIONS</Text>
          <Text style={styles.canteenCountText}>{filteredCanteens.length} Canteens</Text>
        </View>

        <View style={styles.gridContainer}>
          {filteredCanteens.map((canteen) => (
            <View key={canteen.canteen_id} style={styles.gridColumn}>
              <CanteenCard
                canteen={canteen}
                onPress={handleCanteenPress}
                userRole={role}
                isFavourite={favouriteIds.includes(canteen.canteen_id)}
                compactGrid={true}
              />
            </View>
          ))}
          {filteredCanteens.length === 0 && (
            <View style={styles.emptyContainer}>
              <Store size={48} color={colors.textMuted} />
              <Text style={styles.emptyTitle}>No Canteens Found</Text>
              <Text style={styles.emptySubtitle}>Try adjusting your search or building filter</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomDock}>
        {cartItems.length > 0 && (
          <View style={styles.stickyCartBar}>
            <View style={styles.cartBarInfo}>
              <View style={styles.cartCountBadge}>
                <Text style={styles.cartCountText}>{itemCount}</Text>
              </View>
              <View>
                <Text style={styles.cartBarTotal}>₹{subtotal}</Text>
                <Text style={styles.cartBarSubtitle}>Ready to checkout</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.cartBarButton}
              onPress={() => navigation.navigate('Cart')}
              activeOpacity={0.8}
            >
              <Text style={styles.cartBarButtonText}>VIEW CART</Text>
              <ArrowRight size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        )}

        <LiveOrderBanner />
      </View>

      <RazorpayCheckoutModal
        visible={pendingFlashSale !== null}
        amountInRupees={pendingFlashSale?.discounted_price || 10}
        description={`Flash Sale at ${pendingFlashSale?.canteen_name_snapshot || 'MU Canteen'}`}
        prefillName={user?.name || ''}
        prefillEmail={user?.email || ''}
        prefillContact={user?.phone || ''}
        onSuccess={(paymentId) => {
          const sale = pendingFlashSale;
          setPendingFlashSale(null);
          if (sale) {
            finalizeFlashSaleClaim(sale, paymentId);
          }
        }}
        onCancel={() => {
          setPendingFlashSale(null);
          showToast('Flash Sale payment cancelled.', 'info');
        }}
        onError={(message) => {
          setPendingFlashSale(null);
          showToast(message, 'error', 'Payment Failed');
        }}
      />
    </SafeAreaView>
  );
};