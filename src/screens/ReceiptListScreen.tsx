import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import { Receipt } from '../types/Receipt';
import { getAllReceipts } from '../services/database';
import { exportToExcel } from '../services/excelExport';

type ReceiptListScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ReceiptList'
>;

interface Props {
  navigation: ReceiptListScreenNavigationProp;
}

export default function ReceiptListScreen({ navigation }: Props) {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const loadReceipts = async () => {
    try {
      setLoading(true);
      const data = await getAllReceipts();
      setReceipts(data);
    } catch (error) {
      console.error('Error loading receipts:', error);
      Alert.alert('Error', 'Failed to load receipts');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadReceipts();
    }, [])
  );

  const handleExport = async () => {
    if (receipts.length === 0) {
      Alert.alert('No Receipts', 'There are no receipts to export');
      return;
    }

    try {
      setExporting(true);
      await exportToExcel(receipts);
      Alert.alert('Success', 'Receipts exported successfully');
    } catch (error) {
      console.error('Error exporting receipts:', error);
      Alert.alert('Error', 'Failed to export receipts');
    } finally {
      setExporting(false);
    }
  };

  const renderReceiptItem = ({ item }: { item: Receipt }) => (
    <TouchableOpacity
      style={styles.receiptItem}
      onPress={() => navigation.navigate('ReceiptDetail', { receipt: item })}
    >
      <View style={styles.receiptHeader}>
        <Text style={styles.receiptName}>{item.name}</Text>
        <Text style={styles.receiptAmount}>¥{item.totalPaid.toLocaleString()}</Text>
      </View>
      <View style={styles.receiptDetails}>
        <Text style={styles.receiptDate}>
          {item.date} {item.time.substring(0, 2)}:{item.time.substring(2)}
        </Text>
        <Text style={styles.receiptPurpose}>{item.businessPurpose}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No receipts yet</Text>
      <Text style={styles.emptySubtext}>
        Tap "Scan New Receipt" to get started
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>All Receipts</Text>
        <TouchableOpacity
          style={[styles.exportButton, exporting && styles.exportButtonDisabled]}
          onPress={handleExport}
          disabled={exporting || receipts.length === 0}
        >
          {exporting ? (
            <ActivityIndicator color="#007AFF" size="small" />
          ) : (
            <Text
              style={[
                styles.exportButtonText,
                receipts.length === 0 && styles.exportButtonTextDisabled,
              ]}
            >
              Export
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={receipts}
          renderItem={renderReceiptItem}
          keyExtractor={item => item.id}
          contentContainerStyle={
            receipts.length === 0 ? styles.emptyListContainer : styles.listContainer
          }
          ListEmptyComponent={renderEmptyList}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    paddingVertical: 4,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  exportButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  exportButtonDisabled: {
    opacity: 0.5,
  },
  exportButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  exportButtonTextDisabled: {
    color: '#999',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 16,
  },
  emptyListContainer: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#999',
  },
  receiptItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  receiptName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 12,
  },
  receiptAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#007AFF',
  },
  receiptDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  receiptDate: {
    fontSize: 14,
    color: '#666',
  },
  receiptPurpose: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
});
