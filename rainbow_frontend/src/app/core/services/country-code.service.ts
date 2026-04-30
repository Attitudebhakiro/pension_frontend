import { Injectable } from '@angular/core';
import { CountryCode } from '../data-sources/CountryCode';

@Injectable({
  providedIn: 'root',
})
export class CountryCodeService {
   private readonly countryCodes: CountryCode[] = [
    { name: 'Afghanistan', code: '+93', flag: '🇦🇫' },
    { name: 'Albania', code: '+355', flag: '🇦🇱' },
    { name: 'Algeria', code: '+213', flag: '🇩🇿' },
    { name: 'Angola', code: '+244', flag: '🇦🇴' },
    { name: 'Argentina', code: '+54', flag: '🇦🇷' },
    { name: 'Australia', code: '+61', flag: '🇦🇺' },
    { name: 'Austria', code: '+43', flag: '🇦🇹' },
    { name: 'Belgium', code: '+32', flag: '🇧🇪' },
    { name: 'Botswana', code: '+267', flag: '🇧🇼' },
    { name: 'Brazil', code: '+55', flag: '🇧🇷' },
    { name: 'Canada', code: '+1', flag: '🇨🇦' },
    { name: 'China', code: '+86', flag: '🇨🇳' },
    { name: 'Egypt', code: '+20', flag: '🇪🇬' },
    { name: 'France', code: '+33', flag: '🇫🇷' },
    { name: 'Germany', code: '+49', flag: '🇩🇪' },
    { name: 'Ghana', code: '+233', flag: '🇬🇭' },
    { name: 'India', code: '+91', flag: '🇮🇳' },
    { name: 'Italy', code: '+39', flag: '🇮🇹' },
    { name: 'Kenya', code: '+254', flag: '🇰🇪' },
    { name: 'Nigeria', code: '+234', flag: '🇳🇬' },
    { name: 'South Africa', code: '+27', flag: '🇿🇦' },
    { name: 'United Kingdom', code: '+44', flag: '🇬🇧' },
    { name: 'United States', code: '+1', flag: '🇺🇸' },
    { name: 'Zimbabwe', code: '+263', flag: '🇿🇼' }
  ];

  getAll(): CountryCode[] {
    return this.countryCodes;
  }

  findByCode(code: string): CountryCode | undefined {
    return this.countryCodes.find(c => c.code === code);
  }
  
}
