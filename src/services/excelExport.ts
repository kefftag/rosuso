import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Receipt } from '../types/Receipt';

export interface MonthlySummary {
  month: string; // YYYY-MM
  total: number;
  count: number;
}

export interface YearlySummary {
  year: string; // YYYY
  total: number;
  count: number;
}

export async function exportToExcel(receipts: Receipt[]): Promise<void> {
  try {
    // Create workbook
    const workbook = XLSX.utils.book_new();

    // Sheet 1: All Receipts
    const receiptData = receipts.map(receipt => ({
      Date: receipt.date,
      Time: receipt.time,
      Address: receipt.address,
      'Name of Restaurant/Shop/Transportation': receipt.name,
      Pax: receipt.pax,
      'Total Paid': receipt.totalPaid,
      'Tax Rate': `${receipt.taxRate}%`,
      'Business Purpose': receipt.businessPurpose,
      Notes: receipt.notes,
    }));

    const receiptSheet = XLSX.utils.json_to_sheet(receiptData);
    XLSX.utils.book_append_sheet(workbook, receiptSheet, 'Receipts');

    // Sheet 2: Monthly Summary
    const monthlySummaries = calculateMonthlySummaries(receipts);
    const monthlyData = monthlySummaries.map(summary => ({
      Month: summary.month,
      'Total Amount': summary.total,
      'Number of Receipts': summary.count,
    }));

    const monthlySheet = XLSX.utils.json_to_sheet(monthlyData);
    XLSX.utils.book_append_sheet(workbook, monthlySheet, 'Monthly Summary');

    // Sheet 3: Yearly Summary
    const yearlySummaries = calculateYearlySummaries(receipts);
    const yearlyData = yearlySummaries.map(summary => ({
      Year: summary.year,
      'Total Amount': summary.total,
      'Number of Receipts': summary.count,
    }));

    const yearlySheet = XLSX.utils.json_to_sheet(yearlyData);
    XLSX.utils.book_append_sheet(workbook, yearlySheet, 'Yearly Summary');

    // Generate Excel file
    const wbout = XLSX.write(workbook, {
      type: 'base64',
      bookType: 'xlsx',
    });

    // Save to file system
    const fileName = `RoSuSo_Receipts_${new Date().toISOString().split('T')[0]}.xlsx`;
    const fileUri = FileSystem.documentDirectory + fileName;

    await FileSystem.writeAsStringAsync(fileUri, wbout, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Share the file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        dialogTitle: 'Export RoSuSo Receipts',
        UTI: 'com.microsoft.excel.xlsx',
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Export Error:', error);
    throw new Error('Failed to export receipts');
  }
}

function calculateMonthlySummaries(receipts: Receipt[]): MonthlySummary[] {
  const summaryMap = new Map<string, { total: number; count: number }>();

  receipts.forEach(receipt => {
    const month = receipt.date.substring(0, 7); // YYYY-MM

    if (!summaryMap.has(month)) {
      summaryMap.set(month, { total: 0, count: 0 });
    }

    const summary = summaryMap.get(month)!;
    summary.total += receipt.totalPaid;
    summary.count += 1;
  });

  return Array.from(summaryMap.entries())
    .map(([month, data]) => ({
      month,
      total: Math.round(data.total * 100) / 100,
      count: data.count,
    }))
    .sort((a, b) => b.month.localeCompare(a.month));
}

function calculateYearlySummaries(receipts: Receipt[]): YearlySummary[] {
  const summaryMap = new Map<string, { total: number; count: number }>();

  receipts.forEach(receipt => {
    const year = receipt.date.substring(0, 4); // YYYY

    if (!summaryMap.has(year)) {
      summaryMap.set(year, { total: 0, count: 0 });
    }

    const summary = summaryMap.get(year)!;
    summary.total += receipt.totalPaid;
    summary.count += 1;
  });

  return Array.from(summaryMap.entries())
    .map(([year, data]) => ({
      year,
      total: Math.round(data.total * 100) / 100,
      count: data.count,
    }))
    .sort((a, b) => b.year.localeCompare(a.year));
}
