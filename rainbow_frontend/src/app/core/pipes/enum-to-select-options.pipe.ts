import { Pipe, PipeTransform } from "@angular/core";
import { SelectOption } from "../models/general-models/general-models";

@Pipe({
  name: 'enumToSelectOptions',
  pure: true,
  standalone: true
})
export class EnumToSelectOptionsPipe implements PipeTransform {
  transform<T extends Record<string, string>>(
    enumObj: T,
    useStandardTitle: boolean = true,
    filterAll: boolean = true,
    filteredValues: string[] = []
  ): SelectOption<T[keyof T]>[] {
    if (!enumObj) return [];

    return Object.values(enumObj)
    .filter(value => !filterAll || value !== 'ALL')
    .filter(value => !filteredValues.includes(value))
    .map(value => ({
      label: useStandardTitle ? this.standardTitle(value) : value === 'ZWL' ? 'ZWG' : value,
      value: value as T[keyof T]
    }));
  }
    private standardTitle(value: string): string {
    if (!value) return '';

    if (value === 'ZWL') return 'ZWG';

    return value
      .toLowerCase()
      .split(/[_\s-]+/)
      .filter(part => part.length > 0)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

}
