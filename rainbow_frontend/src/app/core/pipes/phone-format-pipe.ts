import { Pipe, PipeTransform } from '@angular/core';
import { parsePhoneNumberFromString, CountryCode } from 'libphonenumber-js';

@Pipe({
  name: 'phoneFormat',
  standalone: true
})
export class PhoneFormatPipe implements PipeTransform {

  transform(phone: string | null | undefined): string {

    if (!phone) return '';

    try {
      let normalized = phone.trim();

      // If already formatted correctly
      if (normalized.startsWith('+')) {
        const parsed = parsePhoneNumberFromString(normalized);
        return parsed ? parsed.formatInternational() : normalized;
      }

      // If no "+" but looks like international number → add "+"
      if (/^\d{10,15}$/.test(normalized)) {
        normalized = '+' + normalized;
        const parsed = parsePhoneNumberFromString(normalized);
        return parsed ? parsed.formatInternational() : normalized;
      }

      return phone;

    } catch {
      return phone;
    }
  }

}
