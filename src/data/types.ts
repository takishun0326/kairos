export interface OHLCData {
  time: string;  // 'YYYY-MM-DD'
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface SeriesPoint {
  time: string;
  value: number;
}

export type Timeframe = '1d' | '1wk' | '1mo';

export const TIMEFRAME_RANGE: Record<Timeframe, string> = {
  '1d': '1y',
  '1wk': '5y',
  '1mo': '10y',
};
