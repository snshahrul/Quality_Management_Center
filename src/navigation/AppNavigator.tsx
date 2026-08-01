import React from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '../utils/theme';
import { SidebarProvider } from '../context/SidebarContext';
import Sidebar from '../components/Sidebar';
import HeaderMenuButton from '../components/HeaderMenuButton';
import { navigationRef } from './navigationRef';
import type { RootStackParamList } from './types';

import DashboardScreen from '../screens/DashboardScreen';
import ClientListScreen from '../screens/ClientListScreen';
import ClientFormScreen from '../screens/ClientFormScreen';
import EquipmentListScreen from '../screens/EquipmentListScreen';
import EquipmentFormScreen from '../screens/EquipmentFormScreen';
import WorkOrderScreen from '../screens/WorkOrderScreen';
import RepairAlterationChoiceScreen from '../screens/RepairAlterationChoiceScreen';
import AssessmentFormScreen from '../screens/AssessmentFormScreen';
import AssessmentFormReportScreen from '../screens/AssessmentFormReportScreen';
import MethodStatementScreen from '../screens/MethodStatementScreen';
import WeldingProcedureSpecScreen from '../screens/WeldingProcedureSpecScreen';
import WeldingProcedureSpecListScreen from '../screens/WeldingProcedureSpecListScreen';
import PQRFormScreen from '../screens/PQRFormScreen';
import PQRListScreen from '../screens/PQRListScreen';
import WQTFormScreen from '../screens/WQTFormScreen';
import WQTListScreen from '../screens/WQTListScreen';
import ENWPSFormScreen from '../screens/ENWPSFormScreen';
import ENWPSListScreen from '../screens/ENWPSListScreen';
import ENPQRFormScreen from '../screens/ENWPQRFormScreen';
import ENPQRListScreen from '../screens/ENPQRListScreen';
import ENWQTFormScreen from '../screens/ENWQTFormScreen';
import ENWQTListScreen from '../screens/ENWQTListScreen';
import InspectionTestPlanScreen from '../screens/InspectionTestPlanScreen';
import JobSafetyAnalysisScreen from '../screens/JobSafetyAnalysisScreen';
import JobCompletionReportScreen from '../screens/JobCompletionReportScreen';
import SteelMaterialListScreen from '../screens/SteelMaterialListScreen';
import SteelMaterialFormScreen from '../screens/SteelMaterialFormScreen';
import SteelMaterialDetailScreen from '../screens/SteelMaterialDetailScreen';
import ThicknessMeasurementScreen from '../screens/ThicknessMeasurementScreen';
import HydrostaticTestReportScreen from '../screens/HydrostaticTestReportScreen';
import ProcedureListScreen from '../screens/ProcedureListScreen';
import ProcedureDetailScreen from '../screens/ProcedureDetailScreen';
import ElectrodeMaterialListScreen from '../screens/ElectrodeMaterialListScreen';
import ElectrodeMaterialFormScreen from '../screens/ElectrodeMaterialFormScreen';
import WeldingJointDesignListScreen from '../screens/WeldingJointDesignListScreen';
import WeldingJointDesignFormScreen from '../screens/WeldingJointDesignFormScreen';

export type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const sharedScreenOptions = {
  headerStyle: { backgroundColor: Colors.headerBg },
  headerTintColor: Colors.white,
  headerTitleStyle: { fontWeight: 'bold' as const },
  headerLeft: () => <HeaderMenuButton />,
};

export default function AppNavigator() {
  return (
    <SidebarProvider>
      <View style={styles.root}>
        <Sidebar />
        <View style={styles.content}>
          <NavigationContainer ref={navigationRef}>
            <Stack.Navigator screenOptions={sharedScreenOptions}>
              <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
              <Stack.Screen name="ClientList" component={ClientListScreen} options={{ title: 'Client Registration' }} />
              <Stack.Screen name="ClientForm" component={ClientFormScreen} options={{ title: 'Client Registration' }} />
              <Stack.Screen name="EquipmentList" component={EquipmentListScreen} options={{ title: 'Equipment List' }} />
              <Stack.Screen name="EquipmentForm" component={EquipmentFormScreen} options={{ title: 'Equipment Registration' }} />
              <Stack.Screen name="RepairAlterationChoice" component={RepairAlterationChoiceScreen} options={{ title: 'Select Work Type' }} />
              <Stack.Screen name="WorkOrder" component={WorkOrderScreen} options={{ title: 'Work Order' }} />
              <Stack.Screen name="AssessmentForm" component={AssessmentFormScreen} options={{ title: 'Assessment Form' }} />
              <Stack.Screen name="AssessmentFormReport" component={AssessmentFormReportScreen} options={{ title: 'Inspection Report' }} />
              <Stack.Screen name="MethodStatement" component={MethodStatementScreen} options={{ title: 'Method Statement' }} />
              <Stack.Screen name="WeldingProcedureSpec" component={WeldingProcedureSpecScreen} options={{ title: 'Welding Procedure Spec' }} />
              <Stack.Screen name="WeldingProcedureSpecList" component={WeldingProcedureSpecListScreen} options={{ title: 'WPS Records' }} />
              <Stack.Screen name="PQR" component={PQRFormScreen} options={{ title: 'Procedure Qualification Record' }} />
              <Stack.Screen name="PQRList" component={PQRListScreen} options={{ title: 'PQR Records' }} />
              <Stack.Screen name="WQT" component={WQTFormScreen} options={{ title: 'Welder Qualification Test' }} />
              <Stack.Screen name="WQTList" component={WQTListScreen} options={{ title: 'WQT Records' }} />
              <Stack.Screen name="ENWPS" component={ENWPSFormScreen} options={{ title: 'EN Welding Procedure Spec' }} />
              <Stack.Screen name="ENWPSList" component={ENWPSListScreen} options={{ title: 'EN WPS Records' }} />
              <Stack.Screen name="ENPQR" component={ENPQRFormScreen} options={{ title: 'EN Procedure Qualification Record' }} />
              <Stack.Screen name="ENPQRList" component={ENPQRListScreen} options={{ title: 'EN PQR Records' }} />
              <Stack.Screen name="ENWQT" component={ENWQTFormScreen} options={{ title: 'EN Welder Qualification Test' }} />
              <Stack.Screen name="ENWQTList" component={ENWQTListScreen} options={{ title: 'EN WQT Records' }} />
              <Stack.Screen name="InspectionTestPlan" component={InspectionTestPlanScreen} options={{ title: 'Inspection Test Plan' }} />
              <Stack.Screen name="JobSafetyAnalysis" component={JobSafetyAnalysisScreen} options={{ title: 'Job & Safety Analysis' }} />
              <Stack.Screen name="JobCompletionReport" component={JobCompletionReportScreen} options={{ title: 'Job Completion Report' }} />
              <Stack.Screen name="SteelMaterialList" component={SteelMaterialListScreen} options={{ title: 'Steel Materials DB' }} />
              <Stack.Screen name="SteelMaterialForm" component={SteelMaterialFormScreen} options={{ title: 'Steel Material Form' }} />
              <Stack.Screen name="SteelMaterialDetail" component={SteelMaterialDetailScreen} options={{ title: 'Material Details' }} />
            <Stack.Screen name="ThicknessMeasurement" component={ThicknessMeasurementScreen} options={{ title: 'Thickness Measurement' }} />
            <Stack.Screen name="HydrostaticTestReport" component={HydrostaticTestReportScreen} options={{ title: 'Hydrostatic Test Report' }} />
            <Stack.Screen name="ProcedureList" component={ProcedureListScreen} options={{ title: 'Procedures' }} />
            <Stack.Screen name="ProcedureDetail" component={ProcedureDetailScreen} options={{ title: 'Procedure Details' }} />
            <Stack.Screen name="ElectrodeMaterialList" component={ElectrodeMaterialListScreen} options={{ title: 'Electrode Materials' }} />
            <Stack.Screen name="ElectrodeMaterialForm" component={ElectrodeMaterialFormScreen} options={{ title: 'Electrode Material Form' }} />
            <Stack.Screen name="WeldingJointDesignList" component={WeldingJointDesignListScreen} options={{ title: 'Welding Joint Designs' }} />
            <Stack.Screen name="WeldingJointDesignForm" component={WeldingJointDesignFormScreen} options={{ title: 'Welding Joint Design Form' }} />
            </Stack.Navigator>
          </NavigationContainer>
        </View>
      </View>
    </SidebarProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
});
