import { Prize, SpinResult } from './types';

// LocalStorage keys
const PRIZES_KEY = 'wheel_prizes';
const SPIN_HISTORY_KEY = 'wheel_spin_history';

/**
 * Load prizes from LocalStorage or return defaults
 */
export function loadPrizes(): Prize[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(PRIZES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Save prizes to LocalStorage
 */
export function savePrizes(prizes: Prize[]): void {
  if (typeof window === 'undefined') return;
  
  localStorage.setItem(PRIZES_KEY, JSON.stringify(prizes));
}

/**
 * Load spin history from LocalStorage
 */
export function loadSpinHistory(): SpinResult[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(SPIN_HISTORY_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Add spin result to history
 */
export function addSpinResult(result: SpinResult): void {
  if (typeof window === 'undefined') return;
  
  const history = loadSpinHistory();
  history.push(result);
  // Keep only last 50 spins
  if (history.length > 50) {
    history.shift();
  }
  localStorage.setItem(SPIN_HISTORY_KEY, JSON.stringify(history));
}

/**
 * Calculate winner based on random spin and probabilities.
 * Uses floating-point cumulative probability for accurate results,
 * even for very small percentages like 0.05%.
 */
export function calculateWinner(prizes: Prize[]): Prize | null {
  if (prizes.length === 0) return null;
  
  const total = prizes.reduce((sum, p) => sum + p.percentage, 0);
  if (total === 0) return prizes[0];
  
  const random = Math.random() * total;
  let cumulative = 0;
  
  for (const prize of prizes) {
    cumulative += prize.percentage;
    if (random <= cumulative) {
      return prize;
    }
  }
  
  // Fallback (shouldn't reach here due to floating-point)
  return prizes[prizes.length - 1];
}

/**
 * Validate prizes (total percentage should be ~100)
 */
export function validatePrizes(prizes: Prize[]): { valid: boolean; message: string } {
  if (prizes.length === 0) {
    return { valid: false, message: 'Phải có ít nhất 1 giải thưởng' };
  }
  
  const total = prizes.reduce((sum, p) => sum + p.percentage, 0);
  const tolerance = 0.1; // Allow 0.1% difference
  
  if (Math.abs(total - 100) > tolerance) {
    return { 
      valid: false, 
      message: `Tổng tỷ lệ phải bằng 100% (hiện tại: ${total.toFixed(2)}%)` 
    };
  }
  
  return { valid: true, message: '' };
}

/**
 * Export prizes as CSV
 */
export function exportToCSV(prizes: Prize[]): string {
  const headers = ['ID', 'Giải thưởng', 'Số lượng', 'Tỷ lệ (%)'];
  const rows = prizes.map(p => [p.id, p.name, p.quantity, p.percentage]);
  
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  return csvContent;
}

/**
 * Import prizes from CSV
 */
export function importFromCSV(csvContent: string): { prizes: Prize[]; error?: string } {
  try {
    const lines = csvContent.trim().split('\n');
    
    if (lines.length < 2) {
      return { prizes: [], error: 'CSV không hợp lệ' };
    }
    
    // Skip header row
    const prizes = lines.slice(1).map((line, index) => {
      const parts = line.split(',').map(p => p.replace(/"/g, '').trim());
      
      return {
        id: parts[0] || String(index + 1),
        name: parts[1] || '',
        quantity: parseInt(parts[2]) || 0,
        percentage: parseFloat(parts[3]) || 0,
      };
    }).filter(p => p.name);
    
    if (prizes.length === 0) {
      return { prizes: [], error: 'Không tìm thấy dữ liệu hợp lệ' };
    }
    
    return { prizes };
  } catch (error) {
    return { prizes: [], error: 'Lỗi khi đọc CSV' };
  }
}

/**
 * Download file
 */
export function downloadFile(content: string, filename: string): void {
  const element = document.createElement('a');
  element.setAttribute('href', `data:text/csv;charset=utf-8,${encodeURIComponent(content)}`);
  element.setAttribute('download', filename);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}
