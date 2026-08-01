import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSidebar } from '../context/SidebarContext';
import { navigationRef } from '../navigation/navigationRef';
import { Colors, Typography, Spacing, BorderRadius } from '../utils/theme';

export const SIDEBAR_WIDTH = 300;

interface NavItem {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: '',
    items: [
      { label: 'Dashboard', icon: 'home', route: 'Dashboard' },
    ],
  },
  {
    title: 'REGISTRATION',
    items: [
      { label: 'Clients', icon: 'people', route: 'ClientList' },
      { label: 'Equipment', icon: 'construct', route: 'EquipmentList' },
    ],
  },
  {
    title: 'MATERIALS DATABASE',
    items: [
      { label: 'Steel Materials', icon: 'cube', route: 'SteelMaterialList' },
      { label: 'Electrode Materials', icon: 'flash', route: 'ElectrodeMaterialList' },
    ],
  },
  {
    title: 'WELDING DOCUMENTS — ASME SECTION IX',
    items: [
      { label: 'WPS Records', icon: 'flame', route: 'WeldingProcedureSpecList' },
      { label: 'PQR Records', icon: 'document-text', route: 'PQRList' },
      { label: 'WQT Records', icon: 'person', route: 'WQTList' },
    ],
  },
  {
    title: 'WELDING DOCUMENTS — BS EN ISO',
    items: [
      { label: 'EN WPS Records', icon: 'flame', route: 'ENWPSList' },
      { label: 'EN PQR Records', icon: 'document-text', route: 'ENPQRList' },
      { label: 'EN WQT Records', icon: 'person', route: 'ENWQTList' },
    ],
  },
  {
    title: 'WELDING JOINT DESIGNS',
    items: [
      { label: 'Joint Design Library', icon: 'images', route: 'WeldingJointDesignList' },
    ],
  },
  {
    title: 'INSPECTION & REPORTS',
    items: [
      { label: 'Inspection Form', icon: 'pulse', route: 'ThicknessMeasurement' },
      { label: 'Hydrostatic Test Rpt', icon: 'water', route: 'HydrostaticTestReport' },
    ],
  },
  {
    title: '',
    items: [
      { label: 'Procedures', icon: 'document-text', route: 'ProcedureList' },
    ],
  },
];

export default function Sidebar() {
  const { isOpen } = useSidebar();
  const widthAnim = useRef(new Animated.Value(isOpen ? SIDEBAR_WIDTH : 0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: isOpen ? SIDEBAR_WIDTH : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();
  }, [isOpen]);

  const handleNavigate = (route: string) => {
    if (navigationRef.isReady()) {
      navigationRef.navigate(route as any);
    }
  };

  return (
    <Animated.View style={[styles.panel, { width: widthAnim, overflow: 'hidden' }]}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>Q</Text>
            </View>
            <View style={styles.headerTextWrap}>
              <Text style={styles.appName}>Quality</Text>
              <Text style={styles.appSub}>Management Center</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        <ScrollView style={styles.navList} contentContainerStyle={styles.navListContent}>
          {navSections.map((section, sectionIdx) => (
            <View key={sectionIdx}>
              {section.title ? (
                <Text style={styles.sectionHeader}>{section.title}</Text>
              ) : null}
              {section.items.map((item) => (
                <TouchableOpacity
                  key={item.route}
                  style={styles.navItem}
                  onPress={() => handleNavigate(item.route)}
                  activeOpacity={0.7}
                >
                  <View style={styles.navIconWrap}>
                    <Ionicons name={item.icon} size={18} color={Colors.primaryLight} />
                  </View>
                  <Text style={styles.navLabel} numberOfLines={1}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.versionWrap}>
            <Text style={styles.version}>v1.0.0</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  );
}


const styles = StyleSheet.create({
  panel: {
    backgroundColor: Colors.surface,
    elevation: 4,
  },
  inner: {
    width: SIDEBAR_WIDTH,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  logoCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.white,
  },
  headerTextWrap: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    lineHeight: 24,
  },
  appSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  navList: {
    flex: 1,
  },
  navListContent: {
    paddingHorizontal: Spacing.sm,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xs,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: 2,
  },
  navIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(59,130,246,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  navLabel: {
    fontSize: 15,
    color: Colors.text,
  },
  footer: {
    padding: Spacing.md,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  versionWrap: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingBottom: 2,
  },
  version: {
    ...Typography.caption,
    color: Colors.textLight,
  },
});
