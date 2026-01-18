import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  SafeAreaView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import {
  Receipt,
  BUSINESS_PURPOSE_OPTIONS,
  TAX_RATE_OPTIONS,
  BusinessPurpose,
} from '../types/Receipt';
import { saveReceipt } from '../services/database';
import { Picker } from '@react-native-picker/picker';

type ReceiptFormScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'ReceiptForm'
>;
type ReceiptFormScreenRouteProp = RouteProp<RootStackParamList, 'ReceiptForm'>;

interface Props {
  navigation: ReceiptFormScreenNavigationProp;
  route: ReceiptFormScreenRouteProp;
}

export default function ReceiptFormScreen({ navigation, route }: Props) {
  const { imageUri, extractedData } = route.params;

  const [date, setDate] = useState(extractedData?.date || '');
  const [time, setTime] = useState(extractedData?.time || '');
  const [address, setAddress] = useState(extractedData?.address || '');
  const [name, setName] = useState(extractedData?.name || '');
  const [pax, setPax] = useState(extractedData?.pax?.toString() || '1');
  const [totalPaid, setTotalPaid] = useState(
    extractedData?.totalPaid?.toString() || ''
  );
  const [taxRate, setTaxRate] = useState<8 | 10>(extractedData?.taxRate || 10);
  const [businessPurpose, setBusinessPurpose] = useState<BusinessPurpose>(
    extractedData?.businessPurpose || 'Networking Meals & Entertainment'
  );
  const [notes, setNotes] = useState(extractedData?.notes || '');

  const handleSave = async () => {
    // Validation
    if (!date || !time || !name || !totalPaid) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    // Validate date format (YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      Alert.alert('Error', 'Date must be in format YYYY-MM-DD');
      return;
    }

    // Validate time format (HHMM)
    if (!/^\d{4}$/.test(time)) {
      Alert.alert('Error', 'Time must be in format HHMM (24-hour)');
      return;
    }

    try {
      const receipt: Receipt = {
        id: Date.now().toString(),
        date,
        time,
        address,
        name,
        pax: parseInt(pax) || 1,
        totalPaid: parseFloat(totalPaid),
        taxRate,
        businessPurpose,
        photoUri: imageUri,
        notes,
        createdAt: new Date().toISOString(),
      };

      await saveReceipt(receipt);
      Alert.alert('Success', 'Receipt saved successfully', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Home'),
        },
      ]);
    } catch (error) {
      console.error('Error saving receipt:', error);
      Alert.alert('Error', 'Failed to save receipt. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: imageUri }} style={styles.image} />
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>
            Date <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>
            Time (HHMM, 24-hour) <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={time}
            onChangeText={setTime}
            placeholder="1430"
            keyboardType="number-pad"
            maxLength={4}
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Address</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="Enter address"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>
            Name of Restaurant/Shop/Transportation{' '}
            <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter name"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Pax</Text>
          <TextInput
            style={styles.input}
            value={pax}
            onChangeText={setPax}
            placeholder="1"
            keyboardType="number-pad"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>
            Total Paid <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            value={totalPaid}
            onChangeText={setTotalPaid}
            placeholder="0.00"
            keyboardType="decimal-pad"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Tax Rate</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={taxRate}
              onValueChange={itemValue => setTaxRate(itemValue as 8 | 10)}
              style={styles.picker}
            >
              {TAX_RATE_OPTIONS.map(rate => (
                <Picker.Item key={rate} label={`${rate}%`} value={rate} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Business Purpose</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={businessPurpose}
              onValueChange={itemValue =>
                setBusinessPurpose(itemValue as BusinessPurpose)
              }
              style={styles.picker}
            >
              {BUSINESS_PURPOSE_OPTIONS.map(option => (
                <Picker.Item key={option} label={option} value={option} />
              ))}
            </Picker>
          </View>

          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Enter notes"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            placeholderTextColor="#999"
          />

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleSave}
            >
              <Text style={styles.saveButtonText}>Save Receipt</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    backgroundColor: '#000',
    padding: 10,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'contain',
  },
  form: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 12,
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    minHeight: 100,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 40,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
