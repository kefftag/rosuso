import { Receipt } from './Receipt';

export type RootStackParamList = {
  Home: undefined;
  Camera: undefined;
  ReceiptForm: { imageUri: string; extractedData?: Partial<Receipt> };
  ReceiptList: undefined;
  ReceiptDetail: { receipt: Receipt };
};
